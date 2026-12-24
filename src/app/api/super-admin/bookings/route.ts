import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";

import { connectDB } from "@/lib/db";
import { requireApiSuperAdmin } from "@/lib/api-authorization";
import Booking from "@/models/booking";
import Branch from "@/models/branch";

export const instant = false;

function jsonError(message: string, status: number) {
  return NextResponse.json({ message }, { status });
}

function generateBookingCode() {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const random = crypto.randomUUID().replace(/-/g, "").slice(0, 8).toUpperCase();

  return `MB-${year}${month}${day}-${random}`;
}

function isValidDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const date = new Date(`${value}T00:00:00.000Z`);

  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function normalizeText(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

export async function GET(request: NextRequest) {
  const authorization = await requireApiSuperAdmin();

  if (!authorization.ok) {
    return authorization.response;
  }

  try {
    await connectDB();

    const { searchParams } = new URL(request.url);

    const status = searchParams.get("status");
    const branchId = searchParams.get("branchId");
    const tanggal = searchParams.get("tanggal");
    const search = searchParams.get("search")?.trim() ?? "";

    const filter: Record<string, unknown> = {};

    if (status) {
      const allowedStatuses = ["pending", "confirmed", "completed", "cancelled"];

      if (!allowedStatuses.includes(status)) {
        return jsonError("Status booking tidak valid.", 400);
      }

      filter.status = status;
    }

    if (branchId) {
      if (!mongoose.isValidObjectId(branchId)) {
        return jsonError("ID cabang tidak valid.", 400);
      }

      filter.branchId = new mongoose.Types.ObjectId(branchId);
    }

    if (tanggal) {
      if (!isValidDate(tanggal)) {
        return jsonError("Format tanggal harus YYYY-MM-DD.", 400);
      }

      const start = new Date(`${tanggal}T00:00:00.000Z`);
      const end = new Date(start);
      end.setUTCDate(end.getUTCDate() + 1);

      filter.tanggal = { $gte: start, $lt: end };
    }

    if (search) {
      const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const regex = new RegExp(escapedSearch, "i");

      filter.$or = [
        { kodeBooking: regex },
        { namaPelanggan: regex },
        { whatsappPelanggan: regex },
        { namaBarber: regex },
        { layanan: regex },
      ];
    }

    const bookings = await Booking.find(filter)
      .populate("branchId", "nama slug")
      .sort({ tanggal: -1, jam: -1, createdAt: -1 })
      .lean();

    return NextResponse.json({ data: bookings });
  } catch (error) {
    console.error("Gagal mengambil data booking:", error);

    return jsonError("Terjadi kesalahan saat mengambil data booking.", 500);
  }
}

export async function POST(request: NextRequest) {
  const authorization = await requireApiSuperAdmin();

  if (!authorization.ok) {
    return authorization.response;
  }

  try {
    await connectDB();

    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return jsonError("Format JSON tidak valid.", 400);
    }

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return jsonError("Data booking tidak valid.", 400);
    }

    const data = body as Record<string, unknown>;

    const namaPelanggan = normalizeText(data.namaPelanggan);
    const whatsappPelanggan = normalizeText(data.whatsappPelanggan);
    const branchId = normalizeText(data.branchId);
    const namaBarber = normalizeText(data.namaBarber);
    const layanan = normalizeText(data.layanan);
    const tanggal = normalizeText(data.tanggal);
    const jam = normalizeText(data.jam);
    const catatan = normalizeText(data.catatan);

    if (!namaPelanggan || !whatsappPelanggan || !branchId || !layanan || !tanggal || !jam) {
      return jsonError("Data wajib booking belum lengkap.", 400);
    }

    if (namaPelanggan.length > 100) {
      return jsonError("Nama pelanggan maksimal 100 karakter.", 400);
    }

    if (whatsappPelanggan.length > 20 || !/^[+]?[\d\s()-]{8,20}$/.test(whatsappPelanggan)) {
      return jsonError("Nomor WhatsApp tidak valid.", 400);
    }

    if (!mongoose.isValidObjectId(branchId)) {
      return jsonError("ID cabang tidak valid.", 400);
    }

    if (namaBarber.length > 100) {
      return jsonError("Nama barber maksimal 100 karakter.", 400);
    }

    if (layanan.length > 150) {
      return jsonError("Nama layanan maksimal 150 karakter.", 400);
    }

    if (!isValidDate(tanggal)) {
      return jsonError("Tanggal harus valid dengan format YYYY-MM-DD.", 400);
    }

    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(jam)) {
      return jsonError("Jam harus menggunakan format HH:mm.", 400);
    }

    if (catatan.length > 1000) {
      return jsonError("Catatan maksimal 1000 karakter.", 400);
    }

    const harga = data.harga;

    if (typeof harga !== "number" || !Number.isSafeInteger(harga) || harga < 0) {
      return jsonError("Harga harus berupa bilangan bulat minimal 0.", 400);
    }

    if (data.status !== undefined && data.status !== "pending") {
      return jsonError("Booking baru harus menggunakan status pending.", 400);
    }

    const branch = await Branch.findById(branchId).select("_id aktif").lean();

    if (!branch) {
      return jsonError("Cabang tidak ditemukan.", 404);
    }

    if (!branch.aktif) {
      return jsonError("Cabang sedang tidak aktif.", 400);
    }

    const bookingDate = new Date(`${tanggal}T00:00:00.000Z`);
    const kodeBooking = generateBookingCode();

    const booking = await Booking.create({
      kodeBooking,
      namaPelanggan,
      whatsappPelanggan,
      branchId: branch._id,
      namaBarber,
      layanan,
      harga,
      tanggal: bookingDate,
      jam,
      catatan,
      status: "pending",
    });

    const result = await Booking.findById(booking._id).populate("branchId", "nama slug").lean();

    return NextResponse.json(
      {
        message: "Booking berhasil dibuat.",
        data: result,
      },
      { status: 201 },
    );
  } catch (error) {
    if (
      error instanceof mongoose.Error.ValidationError ||
      error instanceof mongoose.Error.CastError
    ) {
      return jsonError("Data booking tidak valid.", 400);
    }

    if (typeof error === "object" && error !== null && "code" in error && error.code === 11000) {
      return jsonError("Terjadi duplikasi kode booking. Silakan coba kembali.", 409);
    }

    console.error("Gagal membuat booking:", error);

    return jsonError("Terjadi kesalahan saat membuat booking.", 500);
  }
}
