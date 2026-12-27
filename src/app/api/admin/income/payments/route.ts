import mongoose from "mongoose";
import { NextRequest, NextResponse } from "next/server";

import { requireApiBranchAdmin } from "@/lib/api-authorization";
import { connectDB } from "@/lib/db";
import Booking from "@/models/booking";
import IncomePayment, { type IncomePaymentMethod } from "@/models/income-payment";
import IncomeSetting from "@/models/income-setting";

export const instant = false;

const allowedMethods: IncomePaymentMethod[] = ["cash", "transfer", "other"];

function isValidPeriodKey(value: string) {
  return /^\d{4}-(0[1-9]|1[0-2])$/.test(value);
}

export async function POST(request: NextRequest) {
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
      return NextResponse.json({ message: "Data pembayaran tidak valid." }, { status: 400 });
    }

    const input = body as Record<string, unknown>;

    const barberName = typeof input.barberName === "string" ? input.barberName.trim() : "";

    const periodKey = typeof input.periodKey === "string" ? input.periodKey : "";

    const amount = input.amount;
    const method = input.method;
    const note = typeof input.note === "string" ? input.note.trim() : "";

    if (!barberName || barberName.length > 100) {
      return NextResponse.json({ message: "Nama barber tidak valid." }, { status: 400 });
    }

    if (!isValidPeriodKey(periodKey)) {
      return NextResponse.json(
        { message: "Periode harus menggunakan format YYYY-MM." },
        { status: 400 },
      );
    }

    if (
      typeof amount !== "number" ||
      !Number.isFinite(amount) ||
      amount <= 0 ||
      !Number.isSafeInteger(amount)
    ) {
      return NextResponse.json(
        { message: "Nominal pembayaran harus berupa bilangan bulat positif." },
        { status: 400 },
      );
    }

    if (typeof method !== "string" || !allowedMethods.includes(method as IncomePaymentMethod)) {
      return NextResponse.json({ message: "Metode pembayaran tidak valid." }, { status: 400 });
    }

    if (note.length > 500) {
      return NextResponse.json({ message: "Catatan maksimal 500 karakter." }, { status: 400 });
    }

    await connectDB();

    const branchId = authorization.user.branchId;

    if (!branchId || !mongoose.isValidObjectId(branchId.toString())) {
      return NextResponse.json({ message: "Cabang akun tidak valid." }, { status: 403 });
    }

    const [year, month] = periodKey.split("-").map(Number);

    const start = new Date(Date.UTC(year, month - 1, 1));
    const end = new Date(Date.UTC(year, month, 1));

    const [setting, bookings, previousPayments] = await Promise.all([
      IncomeSetting.findOne({ branchId }).lean(),

      Booking.find({
        branchId,
        status: "completed",
        namaBarber: barberName,
        tanggal: { $gte: start, $lt: end },
      })
        .select("harga")
        .lean(),

      IncomePayment.find({
        branchId,
        barberName,
        periodKey,
      })
        .select("amount")
        .lean(),
    ]);

    const commissionRate = setting?.commissionRate ?? 40;

    const revenue = bookings.reduce((total, booking) => total + booking.harga, 0);

    const earnings = Math.round((revenue * commissionRate) / 100);

    const paid = previousPayments.reduce((total, payment) => total + payment.amount, 0);

    const unpaid = Math.max(0, earnings - paid);

    if (amount > unpaid) {
      return NextResponse.json(
        {
          message: "Nominal pembayaran melebihi sisa pendapatan barber.",
          data: {
            earnings,
            paid,
            unpaid,
          },
        },
        { status: 400 },
      );
    }

    const payment = await IncomePayment.create({
      branchId,
      barberName,
      periodKey,
      amount,
      method: method as IncomePaymentMethod,
      note,
      paidAt: new Date(),
      paidBy: authorization.user.id,
    });

    return NextResponse.json(
      {
        message: "Pembayaran pendapatan berhasil dicatat.",
        data: {
          _id: payment._id.toString(),
          barberName: payment.barberName,
          periodKey: payment.periodKey,
          amount: payment.amount,
          method: payment.method,
          note: payment.note,
          paidAt: payment.paidAt,
        },
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Gagal mencatat pembayaran pendapatan:", error);

    return NextResponse.json({ message: "Gagal mencatat pembayaran pendapatan." }, { status: 500 });
  }
}
