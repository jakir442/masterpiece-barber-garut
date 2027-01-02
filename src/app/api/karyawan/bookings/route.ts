import { NextResponse } from "next/server";

import { requireApiEmployee } from "@/lib/api-authorization";
import { connectDB } from "@/lib/db";
import Booking from "@/models/booking";

interface BookingWithTimestamps {
  _id: {
    toString(): string;
  };
  kodeBooking: string;
  namaPelanggan: string;
  whatsappPelanggan: string;
  branchId: {
    toString(): string;
  };
  barberId?: {
    toString(): string;
  } | null;
  employeeId?: string | null;
  namaBarber?: string | null;
  layanan: string;
  harga: number;
  tanggal: Date;
  jam: string;
  catatan?: string | null;
  status: "pending" | "confirmed" | "completed" | "cancelled";
  createdAt?: Date | null;
}

function isValidDate(value: unknown): value is Date {
  return value instanceof Date && !Number.isNaN(value.getTime());
}

export async function GET() {
  const authorization = await requireApiEmployee();

  if (!authorization.ok) {
    return authorization.response;
  }

  try {
    await connectDB();

    const { id, branchId, employeeId } = authorization.user;

    // Booking baru menggunakan barberId.
    // employeeId digunakan sebagai fallback untuk booking lama
    // yang belum mempunyai barberId.
    const assignmentConditions: Record<string, unknown>[] = [{ barberId: id }];

    if (employeeId) {
      assignmentConditions.push({
        employeeId,
        $or: [{ barberId: null }, { barberId: { $exists: false } }],
      });
    }

    const bookings = await Booking.find({
      branchId,
      $or: assignmentConditions,
    })
      .select(
        "_id kodeBooking namaPelanggan whatsappPelanggan branchId barberId employeeId namaBarber layanan harga tanggal jam catatan status createdAt",
      )
      .sort({ tanggal: 1, jam: 1, createdAt: -1 })
      .lean()
      .exec();

    const data = (bookings as unknown as BookingWithTimestamps[]).map((booking) => ({
      _id: booking._id.toString(),
      kodeBooking: booking.kodeBooking,
      namaPelanggan: booking.namaPelanggan,
      whatsappPelanggan: booking.whatsappPelanggan,
      branchId: booking.branchId.toString(),
      barberId: booking.barberId?.toString() ?? "",
      employeeId: booking.employeeId ?? "",
      namaBarber: booking.namaBarber ?? "",
      layanan: booking.layanan,
      harga: booking.harga,
      tanggal: booking.tanggal.toISOString(),
      jam: booking.jam,
      catatan: booking.catatan ?? "",
      status: booking.status,
      createdAt: isValidDate(booking.createdAt) ? booking.createdAt.toISOString() : null,
    }));

    return NextResponse.json({
      message: "Daftar booking berhasil diambil.",
      data,
    });
  } catch (error: unknown) {
    console.error("Gagal mengambil booking karyawan:", error);

    return NextResponse.json({ message: "Gagal mengambil daftar booking." }, { status: 500 });
  }
}
