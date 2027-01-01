import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";

import { connectDB } from "@/lib/db";
import { requireApiSuperAdmin } from "@/lib/api-authorization";
import User from "@/models/user";
import Branch from "@/models/branch";
import { generateEmployeeId } from "@/models/employee-id";

export const instant = false;

type AccountRole = "admin" | "karyawan";

function jsonError(message: string, status: number) {
  return NextResponse.json({ message }, { status });
}

function isDuplicateKeyError(error: unknown): boolean {
  return error instanceof mongoose.mongo.MongoServerError && error.code === 11000;
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function GET(request: NextRequest) {
  try {
    const auth = await requireApiSuperAdmin();

    if (!auth.ok) {
      return auth.response;
    }

    await connectDB();

    const { searchParams } = new URL(request.url);

    const requestedRole = searchParams.get("role");
    const branchId = searchParams.get("branchId");
    const search = searchParams.get("search")?.trim();

    const filter: Record<string, unknown> = {
      role: { $in: ["admin", "karyawan"] },
    };

    if (requestedRole === "admin" || requestedRole === "karyawan") {
      filter.role = requestedRole;
    }

    if (branchId) {
      if (!mongoose.isValidObjectId(branchId)) {
        return jsonError("ID cabang tidak valid.", 400);
      }

      filter.branchId = new mongoose.Types.ObjectId(branchId);
    }

    if (search) {
      const escapedSearch = escapeRegex(search);

      filter.$or = [
        {
          name: {
            $regex: escapedSearch,
            $options: "i",
          },
        },
        {
          email: {
            $regex: escapedSearch,
            $options: "i",
          },
        },
        {
          employeeId: {
            $regex: escapedSearch,
            $options: "i",
          },
        },
      ];
    }

    const users = await User.find(filter)
      .select("-password")
      .populate("branchId", "nama slug")
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({
      data: users,
    });
  } catch (error) {
    console.error("[GET /api/super-admin/users]", error);

    return jsonError("Gagal mengambil data akun.", 500);
  }
}

export async function POST(request: NextRequest) {
  try {
    const auth = await requireApiSuperAdmin();

    if (!auth.ok) {
      return auth.response;
    }

    await connectDB();

    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return jsonError("Format JSON tidak valid.", 400);
    }

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return jsonError("Format data tidak valid.", 400);
    }

    const input = body as Record<string, unknown>;

    const name = input.name;
    const email = input.email;
    const password = input.password;
    const role = input.role;
    const branchId = input.branchId;
    const employmentStartYear = input.employmentStartYear;

    // Validasi nama.
    if (typeof name !== "string" || name.trim().length < 2 || name.trim().length > 100) {
      return jsonError("Nama harus terdiri dari 2-100 karakter.", 400);
    }

    // Validasi email.
    if (typeof email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return jsonError("Format email tidak valid.", 400);
    }

    const normalizedEmail = email.trim().toLowerCase();

    // Validasi password.
    if (
      typeof password !== "string" ||
      password.length < 8 ||
      Buffer.byteLength(password, "utf8") > 72
    ) {
      return jsonError("Password minimal 8 karakter dan maksimal 72 byte.", 400);
    }

    // Super Admin tidak dibuat melalui endpoint ini.
    if (role !== "admin" && role !== "karyawan") {
      return jsonError("Role akun tidak valid.", 400);
    }

    const accountRole: AccountRole = role;

    // Validasi cabang.
    if (typeof branchId !== "string" || !mongoose.isValidObjectId(branchId)) {
      return jsonError("Cabang wajib dipilih.", 400);
    }

    // Tahun masuk hanya diwajibkan untuk karyawan.
    if (
      accountRole === "karyawan" &&
      (typeof employmentStartYear !== "number" ||
        !Number.isInteger(employmentStartYear) ||
        employmentStartYear < 2000 ||
        employmentStartYear > 2099)
    ) {
      return jsonError("Tahun pertama bekerja wajib dipilih antara 2000 dan 2099.", 400);
    }

    // Pastikan cabang tersedia dan aktif.
    const branch = await Branch.findById(branchId).select("_id nama slug aktif").lean();

    if (!branch || branch.aktif === false) {
      return jsonError("Cabang tidak ditemukan atau tidak aktif.", 400);
    }

    if (accountRole === "karyawan" && !branch.slug) {
      return jsonError("Slug cabang belum dikonfigurasi.", 400);
    }

    // Periksa email sebelum membuat akun.
    const existingUser = await User.findOne({
      email: normalizedEmail,
    })
      .select("_id")
      .lean();

    if (existingUser) {
      return jsonError("Email sudah digunakan.", 409);
    }

    // Hash password sebelum disimpan.
    const hashedPassword = await bcrypt.hash(password, 12);

    let employeeId: string | undefined;

    // Buat ID otomatis khusus role karyawan.
    if (accountRole === "karyawan") {
      try {
        employeeId = await generateEmployeeId(employmentStartYear as number, branch.slug);
      } catch (error) {
        if (error instanceof Error) {
          return jsonError(error.message, 400);
        }

        throw error;
      }
    }

    console.log("[EMPLOYEE ID DEBUG] sebelum create:", {
      role: accountRole,
      employmentStartYear,
      employeeId,
      branchSlug: branch.slug,
      schemaHasEmployeeId: Boolean(User.schema.path("employeeId")),
      schemaHasEmploymentStartYear: Boolean(User.schema.path("employmentStartYear")),
    });

    // Simpan akun ke MongoDB.
    const createdUser = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      role: accountRole,
      branchId: branch._id,
      ...(accountRole === "karyawan"
        ? {
            employeeId,
            employmentStartYear,
          }
        : {}),
      active: true,
    });

    // Ambil ulang dokumen tanpa password agar respons
    // menggunakan data yang benar-benar tersimpan.
    const result = await User.findById(createdUser._id)
      .select("-password")
      .populate("branchId", "nama slug")
      .lean();

    if (!result) {
      return jsonError("Akun berhasil dibuat, tetapi data akun gagal dimuat.", 500);
    }

    return NextResponse.json(
      {
        message:
          accountRole === "karyawan"
            ? "Akun karyawan berhasil dibuat."
            : "Akun admin berhasil dibuat.",
        data: result,
      },
      {
        status: 201,
      },
    );
  } catch (error) {
    if (error instanceof mongoose.Error.ValidationError) {
      const messages = Object.values(error.errors).map(
        (validationError) => validationError.message,
      );

      return NextResponse.json(
        {
          message: "Data akun tidak memenuhi validasi.",
          errors: messages,
        },
        {
          status: 400,
        },
      );
    }

    if (isDuplicateKeyError(error)) {
      return jsonError("Email atau ID karyawan sudah digunakan. Silakan periksa data akun.", 409);
    }

    console.error("[POST /api/super-admin/users]", error);

    return jsonError("Gagal membuat akun.", 500);
  }
}
