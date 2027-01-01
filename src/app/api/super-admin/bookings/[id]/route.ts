import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";

import { connectDB } from "@/lib/db";
import { requireApiSuperAdmin } from "@/lib/api-authorization";
import Booking, { type BookingStatus } from "@/models/booking";
import Branch from "@/models/branch";

export const instant = false;

type RouteContext = {
  params: Promise<{ id: string }>;
};

const ALLOWED_STATUSES: BookingStatus[] = ["pending", "confirmed", "completed", "cancelled"];

function jsonError(message: string, status: number) {
  return NextResponse.json({ message }, { status });
}

function normalizeText(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function isValidDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const date = new Date(`${value}T00:00:00.000Z`);

  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export async function PATCH(request: NextRequest, { params }: RouteContext) {
  const authorization = await requireApiSuperAdmin();

  if (!authorization.ok) {
    return authorization.response;
  }

  try {
    const { id } = await params;

    if (!mongoose.isValidObjectId(id)) {
      return jsonError("ID booking tidak valid.", 400);
    }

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

    const allowedFields = [
      "namaPelanggan",
      "whatsappPelanggan",
      "branchId",
      "namaBarber",
      "layanan",
      "harga",
      "tanggal",
      "jam",
      "catatan",
      "status",
    ];

    const providedFields = Object.keys(data);

    if (
      providedFields.length === 0 ||
      providedFields.some((field) => !allowedFields.includes(field))
    ) {
      return jsonError("Data kosong atau terdapat field yang tidak diizinkan.", 400);
    }

    await connectDB();

    const booking = await Booking.findById(id);

    if (!booking) {
      return jsonError("Booking tidak ditemukan.", 404);
    }

    const updates: Record<string, unknown> = {};

    if ("namaPelanggan" in data) {
      const value = normalizeText(data.namaPelanggan);

      if (!value || value.length > 100) {
        return jsonError("Nama pelanggan wajib diisi dan maksimal 100 karakter.", 400);
      }

      updates.namaPelanggan = value;
    }

    if ("whatsappPelanggan" in data) {
      const value = normalizeText(data.whatsappPelanggan);

      if (value.length > 20 || !/^[+]?[\d\s()-]{8,20}$/.test(value)) {
        return jsonError("Nomor WhatsApp tidak valid.", 400);
      }

      updates.whatsappPelanggan = value;
    }

    if ("branchId" in data) {
      const value = normalizeText(data.branchId);

      if (!mongoose.isValidObjectId(value)) {
        return jsonError("ID cabang tidak valid.", 400);
      }

      const branch = await Branch.findById(value).select("_id aktif").lean();

      if (!branch) {
        return jsonError("Cabang tidak ditemukan.", 404);
      }

      if (!branch.aktif) {
        return jsonError("Booking tidak dapat dipindahkan ke cabang yang tidak aktif.", 400);
      }

      updates.branchId = branch._id;
    }

    if ("namaBarber" in data) {
      const value = normalizeText(data.namaBarber);

      if (value.length > 100) {
        return jsonError("Nama barber maksimal 100 karakter.", 400);
      }

      updates.namaBarber = value;
    }

    if ("layanan" in data) {
      const value = normalizeText(data.layanan);

      if (!value || value.length > 150) {
        return jsonError("Nama layanan wajib diisi dan maksimal 150 karakter.", 400);
      }

      updates.layanan = value;
    }

    if ("harga" in data) {
      const value = data.harga;

      if (typeof value !== "number" || !Number.isSafeInteger(value) || value < 0) {
        return jsonError("Harga harus berupa bilangan bulat minimal 0.", 400);
      }

      updates.harga = value;
    }

    if ("tanggal" in data) {
      const value = normalizeText(data.tanggal);

      if (!isValidDate(value)) {
        return jsonError("Tanggal harus valid dengan format YYYY-MM-DD.", 400);
      }

      updates.tanggal = new Date(`${value}T00:00:00.000Z`);
    }

    if ("jam" in data) {
      const value = normalizeText(data.jam);

      if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(value)) {
        return jsonError("Jam harus menggunakan format HH:mm.", 400);
      }

      updates.jam = value;
    }

    if ("catatan" in data) {
      const value = normalizeText(data.catatan);

      if (value.length > 1000) {
        return jsonError("Catatan maksimal 1000 karakter.", 400);
      }

      updates.catatan = value;
    }

    if ("status" in data) {
      if (
        typeof data.status !== "string" ||
        !ALLOWED_STATUSES.includes(data.status as BookingStatus)
      ) {
        return jsonError("Status booking tidak valid.", 400);
      }

      updates.status = data.status;
    }

    Object.assign(booking, updates);

    await booking.save();

    const result = await Booking.findById(booking._id).populate("branchId", "nama slug").lean();

    return NextResponse.json({
      message: "Booking berhasil diperbarui.",
      data: result,
    });
  } catch (error) {
    if (
      error instanceof mongoose.Error.ValidationError ||
      error instanceof mongoose.Error.CastError
    ) {
      return jsonError("Data booking tidak valid.", 400);
    }

    console.error("Gagal memperbarui booking:", error);

    return jsonError("Terjadi kesalahan saat memperbarui booking.", 500);
  }
}

export async function DELETE(_request: NextRequest, { params }: RouteContext) {
  const authorization = await requireApiSuperAdmin();

  if (!authorization.ok) {
    return authorization.response;
  }

  try {
    const { id } = await params;

    if (!mongoose.isValidObjectId(id)) {
      return jsonError("ID booking tidak valid.", 400);
    }

    await connectDB();

    const booking = await Booking.findByIdAndDelete(id);

    if (!booking) {
      return jsonError("Booking tidak ditemukan.", 404);
    }

    return NextResponse.json({
      message: "Booking berhasil dihapus.",
    });
  } catch (error) {
    console.error("Gagal menghapus booking:", error);

    return jsonError("Terjadi kesalahan saat menghapus booking.", 500);
  }
}
