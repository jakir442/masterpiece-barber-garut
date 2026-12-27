import { NextRequest, NextResponse } from "next/server";

import { requireApiBranchAdmin } from "@/lib/api-authorization";
import { connectDB } from "@/lib/db";
import Booking from "@/models/booking";
import IncomePayment from "@/models/income-payment";
import IncomeSetting from "@/models/income-setting";

export const instant = false;

function isValidPeriodKey(value: string) {
  return /^\d{4}-(0[1-9]|1[0-2])$/.test(value);
}

function getCurrentPeriodKey() {
  const now = new Date();

  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");

  return `${year}-${month}`;
}

function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function GET(request: NextRequest) {
  const authorization = await requireApiBranchAdmin();

  if (!authorization.ok) {
    return authorization.response;
  }

  try {
    await connectDB();

    const branchId = authorization.user.branchId;

    if (!branchId) {
      return NextResponse.json({ message: "Cabang akun tidak valid." }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);

    const requestedPeriod = searchParams.get("month") ?? "";
    const search = (searchParams.get("search") ?? "").trim();
    const paymentStatus = searchParams.get("status") ?? "all";

    const periodKey = requestedPeriod || getCurrentPeriodKey();

    if (!isValidPeriodKey(periodKey)) {
      return NextResponse.json({ message: "Format bulan harus YYYY-MM." }, { status: 400 });
    }

    if (!["all", "paid", "unpaid"].includes(paymentStatus)) {
      return NextResponse.json({ message: "Filter pembayaran tidak valid." }, { status: 400 });
    }

    if (search.length > 100) {
      return NextResponse.json({ message: "Pencarian maksimal 100 karakter." }, { status: 400 });
    }

    const [year, month] = periodKey.split("-").map(Number);

    const start = new Date(Date.UTC(year, month - 1, 1));
    const end = new Date(Date.UTC(year, month, 1));

    const [setting, bookings, payments] = await Promise.all([
      IncomeSetting.findOne({ branchId }).lean(),

      Booking.find({
        branchId,
        status: "completed",
        tanggal: {
          $gte: start,
          $lt: end,
        },
      })
        .select("namaBarber harga tanggal")
        .sort({ tanggal: 1 })
        .lean(),

      IncomePayment.find({
        branchId,
        periodKey,
      })
        .select("_id barberName periodKey amount method note paidAt")
        .sort({ paidAt: -1, createdAt: -1 })
        .lean(),
    ]);

    const commissionRate = setting?.commissionRate ?? 40;
    const period = setting?.period ?? "bulanan";

    type BarberIncome = {
      barberId: string;
      barberName: string;
      serviceCount: number;
      revenue: number;
      commissionRate: number;
      earnings: number;
      paid: number;
      unpaid: number;
    };

    const incomeMap = new Map<string, BarberIncome>();

    for (const booking of bookings) {
      const barberName = booking.namaBarber.trim() || "Belum ditentukan";

      const existing = incomeMap.get(barberName) ?? {
        barberId: barberName,
        barberName,
        serviceCount: 0,
        revenue: 0,
        commissionRate,
        earnings: 0,
        paid: 0,
        unpaid: 0,
      };

      existing.serviceCount += 1;
      existing.revenue += booking.harga;

      incomeMap.set(barberName, existing);
    }

    for (const payment of payments) {
      const barberName = payment.barberName;

      const existing = incomeMap.get(barberName) ?? {
        barberId: barberName,
        barberName,
        serviceCount: 0,
        revenue: 0,
        commissionRate,
        earnings: 0,
        paid: 0,
        unpaid: 0,
      };

      existing.paid += payment.amount;

      incomeMap.set(barberName, existing);
    }

    const allIncome = Array.from(incomeMap.values()).map((item) => {
      const earnings = Math.round((item.revenue * item.commissionRate) / 100);

      return {
        ...item,
        earnings,
        unpaid: Math.max(0, earnings - item.paid),
      };
    });

    const normalizedSearch = search.toLowerCase();

    const filteredIncome = allIncome
      .filter((item) => {
        if (normalizedSearch && !item.barberName.toLowerCase().includes(normalizedSearch)) {
          return false;
        }

        if (paymentStatus === "paid" && item.paid <= 0) {
          return false;
        }

        if (paymentStatus === "unpaid" && item.unpaid <= 0) {
          return false;
        }

        return true;
      })
      .sort((a, b) => a.barberName.localeCompare(b.barberName));

    const summary = allIncome.reduce(
      (result, item) => {
        result.totalRevenue += item.revenue;
        result.totalEarnings += item.earnings;
        result.totalPaid += item.paid;
        result.totalUnpaid += item.unpaid;
        result.totalServices += item.serviceCount;

        return result;
      },
      {
        totalRevenue: 0,
        totalEarnings: 0,
        totalPaid: 0,
        totalUnpaid: 0,
        totalServices: 0,
      },
    );

    const paymentSearch = normalizedSearch ? new RegExp(escapeRegex(search), "i") : null;

    const filteredPayments = paymentSearch
      ? payments.filter((payment) => paymentSearch.test(payment.barberName))
      : payments;

    return NextResponse.json({
      data: filteredIncome,
      payments: filteredPayments.map((payment) => ({
        _id: payment._id.toString(),
        barberName: payment.barberName,
        amount: payment.amount,
        method: payment.method,
        note: payment.note,
        paidAt: payment.paidAt,
        periodKey: payment.periodKey,
      })),
      summary,
      settings: {
        commissionRate,
        period,
      },
      filters: {
        month: periodKey,
        search,
        status: paymentStatus,
      },
    });
  } catch (error) {
    console.error("Gagal mengambil data pendapatan:", error);

    return NextResponse.json({ message: "Gagal mengambil data pendapatan." }, { status: 500 });
  }
}
