import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";

import { connectDB } from "@/lib/db";
import { requireSuperAdmin } from "@/lib/authorization";
import User from "@/models/user";
import Branch from "@/models/branch";

export const instant = false;

type Context = {
  params: Promise<{ id: string }>;
};

function errorResponse(message: string, status: number) {
  return NextResponse.json({ message }, { status });
}

function handleAuthError(error: unknown) {
  const message = error instanceof Error ? error.message : "";

  if (message.includes("UNAUTHORIZED")) {
    return errorResponse("Silakan login terlebih dahulu.", 401);
  }

  if (message.includes("FORBIDDEN")) {
    return errorResponse("Anda tidak memiliki akses.", 403);
  }

  return null;
}

export async function PATCH(request: NextRequest, context: Context) {
  try {
    await requireSuperAdmin();
    await connectDB();

    const { id } = await context.params;

    if (!mongoose.isValidObjectId(id)) {
      return errorResponse("ID akun tidak valid.", 400);
    }

    const body: unknown = await request.json();

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return errorResponse("Format data tidak valid.", 400);
    }

    const input = body as Record<string, unknown>;

    const account = await User.findById(id).select("+password");

    if (!account || account.role === "super_admin") {
      return errorResponse("Akun tidak ditemukan.", 404);
    }

    const updates: Record<string, unknown> = {};

    if ("name" in input) {
      if (
        typeof input.name !== "string" ||
        input.name.trim().length < 2 ||
        input.name.trim().length > 100
      ) {
        return errorResponse("Nama harus terdiri dari 2–100 karakter.", 400);
      }

      updates.name = input.name.trim();
    }

    if ("email" in input) {
      if (
        typeof input.email !== "string" ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email.trim())
      ) {
        return errorResponse("Format email tidak valid.", 400);
      }

      updates.email = input.email.trim().toLowerCase();
    }

    if ("role" in input) {
      if (input.role !== "admin" && input.role !== "karyawan") {
        return errorResponse("Role akun tidak valid.", 400);
      }

      updates.role = input.role;
    }

    if ("branchId" in input) {
      if (typeof input.branchId !== "string" || !mongoose.isValidObjectId(input.branchId)) {
        return errorResponse("Cabang tidak valid.", 400);
      }

      const branch = await Branch.findById(input.branchId).select("_id aktif");

      if (!branch || branch.aktif === false) {
        return errorResponse("Cabang tidak ditemukan atau tidak aktif.", 400);
      }

      updates.branchId = branch._id;
    }

    if ("aktif" in input) {
      if (typeof input.aktif !== "boolean") {
        return errorResponse("Status akun tidak valid.", 400);
      }

      updates.aktif = input.aktif;
    }

    if ("password" in input && input.password !== "") {
      if (
        typeof input.password !== "string" ||
        input.password.length < 8 ||
        Buffer.byteLength(input.password, "utf8") > 72
      ) {
        return errorResponse("Password minimal 8 karakter dan maksimal 72 byte.", 400);
      }

      updates.password = await bcrypt.hash(input.password, 12);
    }

    const nextRole = updates.role ?? account.role;
    const nextBranchId = updates.branchId ?? account.branchId;

    if ((nextRole === "admin" || nextRole === "karyawan") && !nextBranchId) {
      return errorResponse("Akun wajib memiliki cabang.", 400);
    }

    account.set(updates);
    await account.save();

    const result = await User.findById(account._id)
      .select("-password")
      .populate("branchId", "nama slug")
      .lean();

    return NextResponse.json({
      message: "Akun berhasil diperbarui.",
      data: result,
    });
  } catch (error) {
    const authError = handleAuthError(error);
    if (authError) return authError;

    if (error instanceof mongoose.Error.ValidationError) {
      return errorResponse("Data akun tidak memenuhi validasi.", 400);
    }

    if (error instanceof mongoose.mongo.MongoServerError && error.code === 11000) {
      return errorResponse("Email sudah digunakan.", 409);
    }

    console.error("[PATCH /api/super-admin/users/:id]", error);
    return errorResponse("Gagal memperbarui akun.", 500);
  }
}

export async function DELETE(_request: NextRequest, context: Context) {
  try {
    const currentUser = await requireSuperAdmin();
    await connectDB();

    const { id } = await context.params;

    if (!mongoose.isValidObjectId(id)) {
      return errorResponse("ID akun tidak valid.", 400);
    }

    const account = await User.findById(id).select("_id role");

    if (!account || account.role === "super_admin") {
      return errorResponse("Akun tidak ditemukan.", 404);
    }

    const currentId = String(
      (currentUser as { id?: string; _id?: unknown }).id ??
        (currentUser as { _id?: unknown })._id ??
        "",
    );

    if (currentId && currentId === String(account._id)) {
      return errorResponse("Anda tidak dapat menghapus akun sendiri.", 400);
    }

    await User.deleteOne({ _id: account._id });

    return NextResponse.json({ message: "Akun berhasil dihapus." });
  } catch (error) {
    const authError = handleAuthError(error);
    if (authError) return authError;

    console.error("[DELETE /api/super-admin/users/:id]", error);
    return errorResponse("Gagal menghapus akun.", 500);
  }
}
