import "server-only";

import { NextResponse } from "next/server";

import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import User from "@/models/user";

export async function requireApiSuperAdmin() {
  const session = await getSession();

  if (!session) {
    return {
      ok: false as const,
      response: NextResponse.json({ message: "Silakan login terlebih dahulu." }, { status: 401 }),
    };
  }

  await connectDB();

  const user = await User.findById(session.userId)
    .select("_id name email role branchId active")
    .lean();

  if (!user || !user.active) {
    return {
      ok: false as const,
      response: NextResponse.json(
        { message: "Akun tidak aktif atau tidak ditemukan." },
        { status: 401 },
      ),
    };
  }

  const branchId = user.branchId?.toString() ?? null;

  if (user.role !== session.role || branchId !== session.branchId) {
    return {
      ok: false as const,
      response: NextResponse.json(
        { message: "Sesi tidak valid. Silakan login kembali." },
        { status: 401 },
      ),
    };
  }

  if (user.role !== "super_admin" || branchId !== null) {
    return {
      ok: false as const,
      response: NextResponse.json({ message: "Anda tidak memiliki akses." }, { status: 403 }),
    };
  }

  return {
    ok: true as const,
    user: {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role,
      branchId,
    },
  };
}

export async function requireApiBranchAdmin() {
  const session = await getSession();

  if (!session) {
    return {
      ok: false as const,
      response: NextResponse.json({ message: "Silakan login terlebih dahulu." }, { status: 401 }),
    };
  }

  await connectDB();

  const user = await User.findById(session.userId)
    .select("_id name email role branchId active")
    .lean();

  if (!user || !user.active) {
    return {
      ok: false as const,
      response: NextResponse.json(
        { message: "Akun tidak aktif atau tidak ditemukan." },
        { status: 401 },
      ),
    };
  }

  const branchId = user.branchId?.toString() ?? null;

  if (user.role !== session.role || branchId !== session.branchId) {
    return {
      ok: false as const,
      response: NextResponse.json(
        { message: "Sesi tidak valid. Silakan login kembali." },
        { status: 401 },
      ),
    };
  }

  if (user.role !== "admin" || !branchId) {
    return {
      ok: false as const,
      response: NextResponse.json({ message: "Akses khusus admin cabang." }, { status: 403 }),
    };
  }

  return {
    ok: true as const,
    user: {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role,
      branchId,
    },
  };
}

export async function requireApiEmployee() {
  const session = await getSession();

  if (!session) {
    return {
      ok: false as const,
      response: NextResponse.json({ message: "Silakan login terlebih dahulu." }, { status: 401 }),
    };
  }

  await connectDB();

  const user = await User.findById(session.userId)
    .select("_id name email role branchId employeeId active")
    .lean();

  if (!user || !user.active) {
    return {
      ok: false as const,
      response: NextResponse.json(
        { message: "Akun tidak aktif atau tidak ditemukan." },
        { status: 401 },
      ),
    };
  }

  const branchId = user.branchId?.toString() ?? null;

  if (user.role !== session.role || branchId !== session.branchId) {
    return {
      ok: false as const,
      response: NextResponse.json(
        { message: "Sesi tidak valid. Silakan login kembali." },
        { status: 401 },
      ),
    };
  }

  if (user.role !== "karyawan" || !branchId) {
    return {
      ok: false as const,
      response: NextResponse.json({ message: "Akses khusus karyawan." }, { status: 403 }),
    };
  }

  return {
    ok: true as const,
    user: {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role,
      branchId,
      employeeId: user.employeeId ?? "",
    },
  };
}
