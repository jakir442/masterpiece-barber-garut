import { NextResponse } from "next/server";

import { connection } from "next/server";
import { connectDB } from "@/lib/db";
import { requireApiBranchAdmin } from "@/lib/api-authorization";
import Branch from "@/models/branch";

export const instant = false;

export async function GET() {
  await connection();

  try {
    const authorization = await requireApiBranchAdmin();

    if (!authorization.ok) {
      return authorization.response;
    }

    await connectDB();

    const branches = await Branch.find({
      aktif: true,
    })
      .select("_id slug nama")
      .sort({ urutan: 1, nama: 1 })
      .lean();

    return NextResponse.json({
      data: branches.map((branch) => ({
        _id: String(branch._id),
        slug: branch.slug,
        nama: branch.nama,
      })),
    });
  } catch (error) {
    console.error("[GET /api/admin/bookings/branches]", error);

    return NextResponse.json(
      { message: "Gagal mengambil daftar cabang booking." },
      { status: 500 },
    );
  }
}
