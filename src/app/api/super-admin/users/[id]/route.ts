import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

import { connectDB } from "@/lib/db";
import { requireSuperAdmin } from "@/lib/authorization";
import Branch from "@/models/branch";
import User from "@/models/user";

export const instant = false;

type RouteContext = {
  params: Promise<{ id: string }>;
};

type UserRole = "admin" | "karyawan";

function errorResponse(message: string, status = 400) {
  return NextResponse.json({ message }, { status });
}

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Terjadi kesalahan pada server.";
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  try {
    const auth = await requireSuperAdmin();

    if (auth instanceof NextResponse) {
      return auth;
    }

    await connectDB();

    const { id } = await context.params;

    if (!mongoose.isValidObjectId(id)) {
      return errorResponse("ID akun tidak valid.", 400);
    }

    const input = await request.json();

    const account = await User.findById(id);

    if (!account) {
      return errorResponse("Akun tidak ditemukan.", 404);
    }

    if (account.role === "super_admin") {
      return errorResponse("Akun Super Admin tidak dapat diubah dari halaman ini.", 403);
    }

    /*
     * Perubahan status harus menggunakan field `active`,
     * sesuai dengan schema User dan payload frontend.
     */
    if (typeof input.active === "boolean") {
      account.active = input.active;

      await account.save();

      return NextResponse.json({
        message: input.active ? "Akun berhasil diaktifkan." : "Akun berhasil dinonaktifkan.",
        data: {
          _id: account._id.toString(),
          name: account.name,
          email: account.email,
          role: account.role,
          active: account.active,
          employeeId: account.employeeId,
          employmentStartYear: account.employmentStartYear,
          branchId: account.branchId?.toString() ?? null,
        },
      });
    }

    const updates: Record<string, unknown> = {};

    if ("name" in input) {
      if (
        typeof input.name !== "string" ||
        input.name.trim().length < 2 ||
        input.name.trim().length > 100
      ) {
        return errorResponse("Nama lengkap harus terdiri dari 2–100 karakter.");
      }

      updates.name = input.name.trim();
    }

    if ("email" in input) {
      if (
        typeof input.email !== "string" ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email.trim())
      ) {
        return errorResponse("Format email tidak valid.");
      }

      const email = input.email.trim().toLowerCase();

      const existingUser = await User.findOne({
        email,
        _id: { $ne: account._id },
      }).select("_id");

      if (existingUser) {
        return errorResponse("Email sudah digunakan akun lain.", 409);
      }

      updates.email = email;
    }

    if ("role" in input) {
      if (input.role !== "admin" && input.role !== "karyawan") {
        return errorResponse("Role akun tidak valid.");
      }

      updates.role = input.role as UserRole;
    }

    if ("branchId" in input) {
      if (typeof input.branchId !== "string" || !mongoose.isValidObjectId(input.branchId)) {
        return errorResponse("Cabang yang dipilih tidak valid.");
      }

      const branch = await Branch.findById(input.branchId).lean();

      if (!branch) {
        return errorResponse("Cabang tidak ditemukan.", 404);
      }

      if (!branch.aktif) {
        return errorResponse("Cabang yang dipilih sedang nonaktif.", 400);
      }

      updates.branchId = branch._id;
    }

    /*
     * Password tidak diubah melalui formulir edit akun.
     * Jika nanti dibutuhkan, buat alur pengaturan password terpisah.
     */
    if ("password" in input) {
      return errorResponse("Password tidak dapat diubah melalui formulir ini.", 400);
    }

    if (Object.keys(updates).length === 0) {
      return errorResponse("Tidak ada perubahan yang dikirim.");
    }

    /*
     * Validasi relasi role dan cabang sebelum menyimpan.
     */
    const nextRole = (updates.role ?? account.role) as UserRole;
    const nextBranchId = updates.branchId ?? account.branchId;

    if ((nextRole === "admin" || nextRole === "karyawan") && !nextBranchId) {
      return errorResponse("Admin dan karyawan wajib memiliki cabang.");
    }

    account.set(updates);

    await account.save();

    const savedAccount = await User.findById(account._id)
      .select("-password")
      .populate("branchId", "nama slug")
      .lean();

    return NextResponse.json({
      message: "Informasi akun berhasil diperbarui.",
      data: savedAccount,
    });
  } catch (error) {
    console.error("[PATCH /api/super-admin/users/:id]", error);

    const message = getErrorMessage(error);

    if (message.toLowerCase().includes("duplicate key")) {
      return errorResponse("Email sudah digunakan akun lain.", 409);
    }

    return errorResponse("Gagal memperbarui akun.", 500);
  }
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
  try {
    const auth = await requireSuperAdmin();

    if (auth instanceof NextResponse) {
      return auth;
    }

    await connectDB();

    const { id } = await context.params;

    if (!mongoose.isValidObjectId(id)) {
      return errorResponse("ID akun tidak valid.", 400);
    }

    const account = await User.findById(id).select("_id name email role");

    if (!account) {
      return errorResponse("Akun tidak ditemukan.", 404);
    }

    if (account.role === "super_admin") {
      return errorResponse("Akun Super Admin tidak dapat dihapus dari halaman ini.", 403);
    }

    /*
     * Gunakan deleteOne agar hasil penghapusan bisa diverifikasi.
     */
    const result = await User.deleteOne({ _id: account._id });

    if (result.deletedCount !== 1) {
      return errorResponse("Akun gagal dihapus.", 500);
    }

    return NextResponse.json({
      message: `Akun ${account.name} berhasil dihapus.`,
      data: {
        _id: account._id.toString(),
      },
    });
  } catch (error) {
    console.error("[DELETE /api/super-admin/users/:id]", error);

    return errorResponse("Gagal menghapus akun.", 500);
  }
}
