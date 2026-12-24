import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";

import { connectDB } from "@/lib/db";
import { requireApiSuperAdmin } from "@/lib/api-authorization";
import User from "@/models/user";
import Branch from "@/models/branch";

export const instant = false;

function jsonError(message: string, status: number) {
  return NextResponse.json({ message }, { status });
}

export async function GET(request: NextRequest) {
  try {
    const auth = await requireApiSuperAdmin();

    if (!auth.ok) {
      return auth.response;
    }

    await connectDB();

    const { searchParams } = new URL(request.url);
    const role = searchParams.get("role");
    const branchId = searchParams.get("branchId");
    const search = searchParams.get("search")?.trim();

    const filter: Record<string, unknown> = {
      role: { $in: ["admin", "karyawan"] },
    };

    if (role === "admin" || role === "karyawan") {
      filter.role = role;
    }

    if (branchId) {
      if (!mongoose.isValidObjectId(branchId)) {
        return jsonError("ID cabang tidak valid.", 400);
      }

      filter.branchId = new mongoose.Types.ObjectId(branchId);
    }

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
      ];
    }

    const users = await User.find(filter)
      .select("-password")
      .populate("branchId", "nama slug")
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({ data: users });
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

    if (typeof name !== "string" || name.trim().length < 2 || name.trim().length > 100) {
      return jsonError("Nama harus terdiri dari 2–100 karakter.", 400);
    }

    if (typeof email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return jsonError("Format email tidak valid.", 400);
    }

    if (
      typeof password !== "string" ||
      password.length < 8 ||
      Buffer.byteLength(password, "utf8") > 72
    ) {
      return jsonError("Password minimal 8 karakter dan maksimal 72 byte.", 400);
    }

    if (role !== "admin" && role !== "karyawan") {
      return jsonError("Role akun tidak valid.", 400);
    }

    if (typeof branchId !== "string" || !mongoose.isValidObjectId(branchId)) {
      return jsonError("Cabang wajib dipilih.", 400);
    }

    const branch = await Branch.findById(branchId).select("_id nama slug aktif");

    if (!branch || branch.aktif === false) {
      return jsonError("Cabang tidak ditemukan atau tidak aktif.", 400);
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await User.findOne({
      email: normalizedEmail,
    }).select("_id");

    if (existingUser) {
      return jsonError("Email sudah digunakan.", 409);
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const createdUser = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      role,
      branchId: branch._id,
      active: true,
    });

    const result = await User.findById(createdUser._id)
      .select("-password")
      .populate("branchId", "nama slug")
      .lean();

    return NextResponse.json(
      {
        message: "Akun berhasil dibuat.",
        data: result,
      },
      { status: 201 },
    );
  } catch (error) {
    if (error instanceof mongoose.Error.ValidationError) {
      return jsonError("Data akun tidak memenuhi validasi.", 400);
    }

    if (error instanceof mongoose.mongo.MongoServerError && error.code === 11000) {
      return jsonError("Email sudah digunakan.", 409);
    }

    console.error("[POST /api/super-admin/users]", error);

    return jsonError("Gagal membuat akun.", 500);
  }
}
