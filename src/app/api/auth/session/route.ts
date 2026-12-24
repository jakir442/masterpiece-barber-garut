import { connection, NextResponse } from "next/server";

import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import User from "@/models/user";

export async function GET() {
  await connection();

  try {
    const session = await getSession();

    if (!session) {
      return NextResponse.json({ authenticated: false }, { status: 401 });
    }

    await connectDB();

    const user = await User.findById(session.userId).select("_id name email role branchId active");

    if (!user || !user.active) {
      return NextResponse.json({ authenticated: false }, { status: 401 });
    }

    const branchId = user.branchId?.toString() ?? null;

    // Pastikan role dan cabang pada session sesuai dengan database.
    if (user.role !== session.role || branchId !== session.branchId) {
      return NextResponse.json({ authenticated: false }, { status: 401 });
    }

    // Super Admin tidak boleh terikat ke satu cabang.
    if (user.role === "super_admin" && branchId !== null) {
      return NextResponse.json({ authenticated: false }, { status: 401 });
    }

    // Admin dan Karyawan wajib memiliki cabang.
    if ((user.role === "admin" || user.role === "karyawan") && branchId === null) {
      return NextResponse.json({ authenticated: false }, { status: 401 });
    }

    // Tolak role yang tidak dikenali.
    if (user.role !== "super_admin" && user.role !== "admin" && user.role !== "karyawan") {
      return NextResponse.json({ authenticated: false }, { status: 401 });
    }

    return NextResponse.json({
      authenticated: true,
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role,
        branchId,
      },
    });
  } catch (error: unknown) {
    console.error("Session error:", error);

    return NextResponse.json({ message: "Terjadi kesalahan pada server." }, { status: 500 });
  }
}
