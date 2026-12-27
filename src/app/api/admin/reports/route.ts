import { NextRequest, NextResponse } from "next/server";

import { connection } from "next/server";
import { connectDB } from "@/lib/db";
import { requireApiBranchAdmin } from "@/lib/api-authorization";
import Booking from "@/models/booking";

export const instant = false;

const allowedStatuses = ["pending", "confirmed", "completed", "cancelled"] as const;

type BookingStatus = (typeof allowedStatuses)[number];

function isValidDateInput(value: string | null): value is string {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const date = new Date(`${value}T00:00:00.000Z`);

  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function escapeCsv(value: unknown): string {
  const text = String(value ?? "");
  return `"${text.replace(/"/g, '""')}"`;
}

function formatDate(value: Date | string): string {
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  }).format(new Date(value));
}

export async function GET(request: NextRequest) {
  await connection();

  try {
    const authorization = await requireApiBranchAdmin();

    if (!authorization.ok) {
      return authorization.response;
    }

    const params = request.nextUrl.searchParams;
    const startDate = params.get("startDate");
    const endDate = params.get("endDate");
    const statusParam = params.get("status") ?? "all";

    if (!isValidDateInput(startDate) || !isValidDateInput(endDate) || startDate > endDate) {
      return NextResponse.json(
        { message: "Rentang tanggal laporan tidak valid." },
        { status: 400 },
      );
    }

    if (statusParam !== "all" && !allowedStatuses.includes(statusParam as BookingStatus)) {
      return NextResponse.json({ message: "Status booking tidak valid." }, { status: 400 });
    }

    const start = new Date(`${startDate}T00:00:00.000Z`);
    const endExclusive = new Date(`${endDate}T00:00:00.000Z`);
    endExclusive.setUTCDate(endExclusive.getUTCDate() + 1);

    const query: Record<string, unknown> = {
      branchId: authorization.user.branchId,
      tanggal: {
        $gte: start,
        $lt: endExclusive,
      },
    };

    if (statusParam !== "all") {
      query.status = statusParam;
    }

    await connectDB();

    const bookings = await Booking.find(query)
      .select(
        "kodeBooking namaPelanggan whatsappPelanggan namaBarber layanan harga tanggal jam status",
      )
      .sort({ tanggal: -1, jam: -1 })
      .lean();

    const headers = [
      "Kode Booking",
      "Nama Pelanggan",
      "WhatsApp",
      "Layanan",
      "Barber",
      "Tanggal",
      "Jam",
      "Harga",
      "Status",
      "Estimasi Pendapatan",
    ];

    const rows = bookings.map((booking) => {
      const completed = booking.status === "completed";

      return [
        booking.kodeBooking,
        booking.namaPelanggan,
        booking.whatsappPelanggan,
        booking.layanan,
        booking.namaBarber,
        formatDate(booking.tanggal),
        booking.jam,
        booking.harga,
        booking.status,
        completed ? booking.harga : 0,
      ];
    });

    const csv = [headers, ...rows].map((row) => row.map(escapeCsv).join(",")).join("\r\n");

    const filename = `laporan-booking-${startDate}-${endDate}.csv`;
    const content = `\uFEFF${csv}`;

    return new NextResponse(content, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("[GET /api/admin/reports]", error);

    return NextResponse.json({ message: "Gagal mengekspor laporan." }, { status: 500 });
  }
}
