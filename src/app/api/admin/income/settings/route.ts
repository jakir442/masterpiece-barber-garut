import { NextRequest, NextResponse } from "next/server";

import { requireApiBranchAdmin } from "@/lib/api-authorization";
import { connectDB } from "@/lib/db";
import IncomeSetting, { type IncomePeriod } from "@/models/income-setting";

export const instant = false;

const allowedPeriods: IncomePeriod[] = ["harian", "mingguan", "bulanan"];

export async function GET() {
  const authorization = await requireApiBranchAdmin();

  if (!authorization.ok) {
    return authorization.response;
  }

  try {
    await connectDB();

    const setting = await IncomeSetting.findOne({
      branchId: authorization.user.branchId,
    }).lean();

    return NextResponse.json({
      data: {
        commissionRate: setting?.commissionRate ?? 40,
        period: setting?.period ?? "bulanan",
      },
    });
  } catch (error) {
    console.error("Gagal mengambil pengaturan pendapatan:", error);

    return NextResponse.json(
      { message: "Gagal mengambil pengaturan pendapatan." },
      { status: 500 },
    );
  }
}

export async function PATCH(request: NextRequest) {
  const authorization = await requireApiBranchAdmin();

  if (!authorization.ok) {
    return authorization.response;
  }

  try {
    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ message: "Format JSON tidak valid." }, { status: 400 });
    }

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json({ message: "Data pengaturan tidak valid." }, { status: 400 });
    }

    const input = body as Record<string, unknown>;
    const commissionRate = input.commissionRate;
    const period = input.period;

    if (
      typeof commissionRate !== "number" ||
      !Number.isFinite(commissionRate) ||
      commissionRate < 0 ||
      commissionRate > 100
    ) {
      return NextResponse.json(
        { message: "Komisi harus berupa angka antara 0 dan 100." },
        { status: 400 },
      );
    }

    if (typeof period !== "string" || !allowedPeriods.includes(period as IncomePeriod)) {
      return NextResponse.json({ message: "Periode pendapatan tidak valid." }, { status: 400 });
    }

    await connectDB();

    const setting = await IncomeSetting.findOneAndUpdate(
      { branchId: authorization.user.branchId },
      {
        $set: {
          commissionRate,
          period: period as IncomePeriod,
        },
        $setOnInsert: {
          branchId: authorization.user.branchId,
        },
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      },
    ).lean();

    return NextResponse.json({
      message: "Pengaturan pendapatan berhasil disimpan.",
      data: {
        commissionRate: setting.commissionRate,
        period: setting.period,
      },
    });
  } catch (error) {
    console.error("Gagal menyimpan pengaturan pendapatan:", error);

    return NextResponse.json(
      { message: "Gagal menyimpan pengaturan pendapatan." },
      { status: 500 },
    );
  }
}
