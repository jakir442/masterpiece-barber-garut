import { NextRequest, NextResponse } from "next/server";

import { connection } from "next/server";
import { connectDB } from "@/lib/db";
import Branch from "@/models/branch";
import User from "@/models/user";
import { requireApiBranchAdmin } from "@/lib/api-authorization";

export const instant = false;

export async function GET(request: NextRequest) {
  await connection();

  try {
    const authorization = await requireApiBranchAdmin();

    if (!authorization.ok) {
      return authorization.response;
    }

    const branchId = authorization.user.branchId;

    if (!branchId) {
      return NextResponse.json({ message: "Cabang akun tidak valid." }, { status: 403 });
    }

    const employeeId = request.nextUrl.searchParams.get("employeeId")?.trim();

    if (!employeeId || !/^\d{6}$/.test(employeeId)) {
      return NextResponse.json(
        { message: "Masukkan ID karyawan yang terdiri dari 6 digit." },
        { status: 400 },
      );
    }

    await connectDB();

    const employee = await User.findOne({
      employeeId,
      role: "karyawan",
      active: true,
      branchId,
    })
      .select("_id name employeeId branchId active profileImage employmentStartYear")
      .lean();

    if (!employee) {
      return NextResponse.json(
        {
          message: "Karyawan tidak ditemukan, tidak aktif, atau tidak terdaftar di cabang ini.",
        },
        { status: 404 },
      );
    }

    const branch = await Branch.findById(branchId).select("nama slug").lean();

    const branchMatch = branch?.slug.match(/cabang-(\d+)/i);
    const branchNumber = branchMatch
      ? `Cabang ${branchMatch[1]}`
      : (branch?.nama ?? "Cabang tidak diketahui");

    return NextResponse.json({
      data: {
        _id: String(employee._id),
        name: employee.name,
        employeeId: employee.employeeId,
        profileImage: employee.profileImage ?? "",
        branchId: String(employee.branchId),
        branchName: branch?.nama ?? "Cabang tidak diketahui",
        branchNumber,
        employmentStartYear: employee.employmentStartYear ?? null,
        active: employee.active,
      },
    });

    return NextResponse.json({
      data: {
        _id: String(employee._id),
        name: employee.name,
        employeeId: employee.employeeId,
        profileImage: employee.profileImage ?? "",
        branchId: String(employee.branchId),
        branchName: branch?.nama ?? "Cabang tidak diketahui",
        active: employee.active,
      },
    });
  } catch (error) {
    console.error("[GET /api/admin/employees/lookup]", error);

    return NextResponse.json(
      { message: "Terjadi kesalahan saat mencari karyawan." },
      { status: 500 },
    );
  }
}
