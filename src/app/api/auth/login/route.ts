import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";

import { connectDB } from "@/lib/db";
import { createSession } from "@/lib/auth";
import User from "@/models/user";

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json();

    if (
      typeof body !== "object" ||
      body === null ||
      !("email" in body) ||
      !("password" in body) ||
      typeof body.email !== "string" ||
      typeof body.password !== "string"
    ) {
      return NextResponse.json({ message: "Email dan password wajib diisi." }, { status: 400 });
    }

    const email = body.email.trim().toLowerCase();
    const password = body.password;

    if (
      !email ||
      email.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      !password ||
      Buffer.byteLength(password, "utf8") > 72
    ) {
      return NextResponse.json({ message: "Email atau password tidak valid." }, { status: 400 });
    }

    await connectDB();

    const user = await User.findOne({ email }).select("+password");

    if (!user || !user.active) {
      return NextResponse.json({ message: "Email atau password salah." }, { status: 401 });
    }

    const passwordMatches = await bcrypt.compare(password, user.password);

    if (!passwordMatches) {
      return NextResponse.json({ message: "Email atau password salah." }, { status: 401 });
    }

    const branchId = user.branchId?.toString() ?? null;

    // Super Admin tidak boleh terikat pada satu cabang.
    if (user.role === "super_admin" && branchId !== null) {
      return NextResponse.json(
        { message: "Konfigurasi cabang akun tidak valid." },
        { status: 403 },
      );
    }

    // Admin dan karyawan wajib memiliki cabang.
    if ((user.role === "admin" || user.role === "karyawan") && branchId === null) {
      return NextResponse.json(
        { message: "Akun belum memiliki cabang. Hubungi pemilik." },
        { status: 403 },
      );
    }

    await createSession({
      userId: user._id.toString(),
      role: user.role,
      branchId,
    });

    return NextResponse.json({
      message: "Login berhasil.",
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role,
        branchId,
      },
    });
  } catch (error: unknown) {
    console.error("Login error:", error);

    return NextResponse.json({ message: "Terjadi kesalahan pada server." }, { status: 500 });
  }
}
