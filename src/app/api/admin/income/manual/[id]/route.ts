import mongoose from "mongoose";
import { NextRequest, NextResponse } from "next/server";

import { requireApiBranchAdmin } from "@/lib/api-authorization";
import { connectDB } from "@/lib/db";
import ManualIncome from "@/models/manual-income";
import User from "@/models/user";

export const instant = false;

type RouteContext = {
  params: Promise<{ id: string }>;
};

function parseDate(value: unknown): Date | null {
  if (typeof value !== "string") return null;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;

  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));

  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null;
  }

  return date;
}

function isValidAmount(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value > 0;
}

function isValidObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  const authorization = await requireApiBranchAdmin();

  if (!authorization.ok) {
    return authorization.response;
  }

  try {
    const branchId = authorization.user.branchId;

    if (!branchId) {
      return NextResponse.json({ message: "Cabang akun tidak valid." }, { status: 403 });
    }

    const { id } = await context.params;

    if (!mongoose.isValidObjectId(id)) {
      return NextResponse.json({ message: "ID pendapatan tidak valid." }, { status: 400 });
    }

    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ message: "Format JSON tidak valid." }, { status: 400 });
    }

    if (!isValidObject(body)) {
      return NextResponse.json({ message: "Data pendapatan tidak valid." }, { status: 400 });
    }

    const barberId = typeof body.barberId === "string" ? body.barberId.trim() : "";

    const employeeId = typeof body.employeeId === "string" ? body.employeeId.trim() : "";

    const amount = body.amount;
    const date = parseDate(body.date);
    const description = typeof body.description === "string" ? body.description.trim() : "";

    if (!mongoose.isValidObjectId(barberId)) {
      return NextResponse.json({ message: "ID akun karyawan tidak valid." }, { status: 400 });
    }

    if (!/^\d{6}$/.test(employeeId)) {
      return NextResponse.json(
        { message: "ID karyawan harus terdiri dari 6 digit." },
        { status: 400 },
      );
    }

    if (!isValidAmount(amount)) {
      return NextResponse.json(
        { message: "Nominal harus berupa bilangan bulat positif." },
        { status: 400 },
      );
    }

    if (!date) {
      return NextResponse.json({ message: "Tanggal pendapatan tidak valid." }, { status: 400 });
    }

    if (typeof body.description !== "undefined" && typeof body.description !== "string") {
      return NextResponse.json({ message: "Format keterangan tidak valid." }, { status: 400 });
    }

    if (description.length > 500) {
      return NextResponse.json({ message: "Keterangan maksimal 500 karakter." }, { status: 400 });
    }

    await connectDB();

    // Pastikan pendapatan memang milik cabang akun yang sedang login.
    const existingRecord = await ManualIncome.findOne({
      _id: id,
      branchId,
    })
      .select("_id")
      .lean();

    if (!existingRecord) {
      return NextResponse.json({ message: "Pendapatan tidak ditemukan." }, { status: 404 });
    }

    // Ambil identitas karyawan langsung dari database.
    // Nama dan ID tidak dipercaya begitu saja dari request frontend.
    const employee = await User.findOne({
      _id: barberId,
      employeeId,
      branchId,
      role: "karyawan",
      active: true,
    })
      .select("_id employeeId name")
      .lean();

    if (!employee) {
      return NextResponse.json(
        {
          message: "Karyawan tidak ditemukan, tidak aktif, atau bukan bagian dari cabang ini.",
        },
        { status: 404 },
      );
    }

    const record = await ManualIncome.findOneAndUpdate(
      {
        _id: id,
        branchId,
      },
      {
        $set: {
          barberId: employee._id,
          employeeId: employee.employeeId,
          barberName: employee.name,
          amount,
          date,
          description,
        },
      },
      {
        new: true,
        runValidators: true,
      },
    ).lean();

    if (!record) {
      return NextResponse.json({ message: "Pendapatan tidak ditemukan." }, { status: 404 });
    }

    return NextResponse.json({
      message: "Pendapatan manual berhasil diperbarui.",
      data: {
        _id: String(record._id),
        barberId: record.barberId ? String(record.barberId) : "",
        employeeId: record.employeeId ?? "",
        barberName: record.barberName,
        amount: record.amount,
        date: record.date.toISOString(),
        description: record.description ?? "",
      },
    });
  } catch (error) {
    console.error("Gagal memperbarui pendapatan manual:", error);

    return NextResponse.json({ message: "Gagal memperbarui pendapatan manual." }, { status: 500 });
  }
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
  const authorization = await requireApiBranchAdmin();

  if (!authorization.ok) {
    return authorization.response;
  }

  try {
    const branchId = authorization.user.branchId;

    if (!branchId) {
      return NextResponse.json({ message: "Cabang akun tidak valid." }, { status: 403 });
    }

    const { id } = await context.params;

    if (!mongoose.isValidObjectId(id)) {
      return NextResponse.json({ message: "ID pendapatan tidak valid." }, { status: 400 });
    }

    await connectDB();

    const record = await ManualIncome.findOneAndDelete({
      _id: id,
      branchId,
    });

    if (!record) {
      return NextResponse.json({ message: "Pendapatan tidak ditemukan." }, { status: 404 });
    }

    return NextResponse.json({
      message: "Pendapatan manual berhasil dihapus.",
    });
  } catch (error) {
    console.error("Gagal menghapus pendapatan manual:", error);

    return NextResponse.json({ message: "Gagal menghapus pendapatan manual." }, { status: 500 });
  }
}
