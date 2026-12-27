import { NextResponse } from "next/server";

import { connectDB } from "@/lib/db";
import { requireApiBranchAdmin } from "@/lib/api-authorization";
import User from "@/models/user";

export const instant = false;

export async function GET() {
  const authorization = await requireApiBranchAdmin();

  if (!authorization.ok) {
    return authorization.response;
  }

  try {
    await connectDB();

    const branchId = authorization.user.branchId;

    if (!branchId) {
      return NextResponse.json({ message: "Akun admin tidak memiliki cabang." }, { status: 403 });
    }

    const employees = await User.find({
      branchId,
      role: "karyawan",
      active: true,
      employeeId: { $regex: /^\d{6}$/ },
    })
      .select("_id employeeId name")
      .sort({ employeeId: 1, name: 1 })
      .lean();

    return NextResponse.json({
      data: employees.map((employee) => ({
        _id: employee._id.toString(),
        employeeId: employee.employeeId,
        name: employee.name,
      })),
    });
  } catch (error) {
    console.error("Gagal mengambil daftar barber:", error);

    return NextResponse.json({ message: "Gagal mengambil daftar barber." }, { status: 500 });
  }
}
