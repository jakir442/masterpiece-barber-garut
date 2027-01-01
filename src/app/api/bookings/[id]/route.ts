import mongoose from "mongoose";
import { NextRequest, NextResponse } from "next/server";

import { requireApiBranchAdmin } from "@/lib/api-authorization";
import { connectDB } from "@/lib/db";
import Booking from "@/models/booking";
import Branch from "@/models/branch";
import Service from "@/models/service";

export const instant = false;

const allowedStatuses = ["pending", "confirmed", "completed", "cancelled"] as const;

type BookingStatusValue = (typeof allowedStatuses)[number];

type BookingData = {
  namaPelanggan: string;
  whatsappPelanggan: string;
  namaBarber: string;
  layanan: string;
  tanggal: string;
  jam: string;
  catatan: string;
};

type ServicePriceResult =
  | {
      service: {
        nama: string;
        harga: number;
      };
    }
  | {
      error: string;
      status: number;
    };

type RouteContext = {
  params: Promise<{ id: string }>;
};

function jsonError(message: string, status: number) {
  return NextResponse.json({ message }, { status });
}

function normalizeText(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function isValidDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const date = new Date(`${value}T00:00:00.000Z`);

  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function parseBookingData(data: Record<string, unknown>): { value?: BookingData; error?: string } {
  const value: BookingData = {
    namaPelanggan: normalizeText(data.namaPelanggan),
    whatsappPelanggan: normalizeText(data.whatsappPelanggan),
    namaBarber: normalizeText(data.namaBarber),
    layanan: normalizeText(data.layanan),
    tanggal: normalizeText(data.tanggal),
    jam: normalizeText(data.jam),
    catatan: normalizeText(data.catatan),
  };

  if (
    !value.namaPelanggan ||
    !value.whatsappPelanggan ||
    !value.layanan ||
    !value.tanggal ||
    !value.jam
  ) {
    return {
      error: "Nama pelanggan, WhatsApp, layanan, tanggal, dan jam wajib diisi.",
    };
  }

  if (value.namaPelanggan.length > 100) {
    return { error: "Nama pelanggan maksimal 100 karakter." };
  }

  if (
    value.whatsappPelanggan.length > 20 ||
    !/^[+]?[0-9\s()-]{8,20}$/.test(value.whatsappPelanggan)
  ) {
    return { error: "Nomor WhatsApp tidak valid." };
  }

  if (value.namaBarber.length > 100) {
    return { error: "Nama barber maksimal 100 karakter." };
  }

  if (value.layanan.length > 150) {
    return { error: "Nama layanan maksimal 150 karakter." };
  }

  if (!isValidDate(value.tanggal)) {
    return {
      error: "Tanggal harus valid dengan format YYYY-MM-DD.",
    };
  }

  if (!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value.jam)) {
    return { error: "Jam harus menggunakan format HH:mm." };
  }

  if (value.catatan.length > 1000) {
    return { error: "Catatan maksimal 1000 karakter." };
  }

  return { value };
}

async function getServicePrice(serviceName: string): Promise<ServicePriceResult> {
  const service = await Service.findOne({
    nama: serviceName,
    aktif: true,
  })
    .select("nama harga")
    .lean();

  if (!service) {
    return {
      error: "Layanan tidak ditemukan atau tidak aktif.",
      status: 400,
    };
  }

  if (typeof service.nama !== "string" || !service.nama.trim()) {
    return {
      error: "Nama layanan di database tidak valid.",
      status: 500,
    };
  }

  if (
    typeof service.harga !== "number" ||
    !Number.isSafeInteger(service.harga) ||
    service.harga < 0
  ) {
    return {
      error: "Harga layanan di database tidak valid.",
      status: 500,
    };
  }

  return {
    service: {
      nama: service.nama,
      harga: service.harga,
    },
  };
}

async function getAuthorizedBranchId(
  branchId: string | null | undefined,
): Promise<mongoose.Types.ObjectId | null> {
  if (!branchId || !mongoose.isValidObjectId(branchId)) {
    return null;
  }

  return new mongoose.Types.ObjectId(branchId);
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  const authorization = await requireApiBranchAdmin();

  if (!authorization.ok) {
    return authorization.response;
  }

  try {
    const { id } = await context.params;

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
      return jsonError("Data permintaan tidak valid.", 400);
    }

    const data = body as Record<string, unknown>;
    const keys = Object.keys(data);

    if (keys.length === 0) {
      return jsonError("Tidak ada data perubahan.", 400);
    }

    const hasOnlyStatus = keys.length === 1 && Object.hasOwn(data, "status");

    if (
      hasOnlyStatus &&
      (typeof data.status !== "string" ||
        !allowedStatuses.includes(data.status as BookingStatusValue))
    ) {
      return jsonError("Status booking tidak valid.", 400);
    }

    await connectDB();

    const branchId = await getAuthorizedBranchId(authorization.user.branchId);

    if (!branchId) {
      return jsonError("Akun admin tidak memiliki cabang yang valid.", 403);
    }

    const booking = await Booking.findOne({
      _id: id,
      branchId,
    });

    if (!booking) {
      return jsonError("Booking tidak ditemukan pada cabang Anda.", 404);
    }

    if (hasOnlyStatus) {
      const nextStatus = data.status as BookingStatusValue;

      if (booking.status === "completed" || booking.status === "cancelled") {
        return jsonError(
          "Booking yang sudah selesai atau dibatalkan tidak dapat diubah lagi.",
          409,
        );
      }

      const currentStatus = booking.status as BookingStatusValue;

      const validTransition =
        (currentStatus === "pending" &&
          (nextStatus === "confirmed" || nextStatus === "cancelled")) ||
        (currentStatus === "confirmed" &&
          (nextStatus === "completed" || nextStatus === "cancelled"));

      if (!validTransition) {
        return jsonError("Perubahan status booking tidak diizinkan.", 400);
      }

      booking.status = nextStatus;
      await booking.save();

      return NextResponse.json({
        message: "Status booking berhasil diperbarui.",
        data: booking,
      });
    }

    if (booking.status === "completed" || booking.status === "cancelled") {
      return jsonError("Booking yang sudah selesai atau dibatalkan tidak dapat diedit.", 409);
    }

    const parsed = parseBookingData(data);

    if (!parsed.value) {
      return jsonError(parsed.error ?? "Data booking tidak valid.", 400);
    }

    const bookingData = parsed.value;

    const branch = await Branch.findOne({
      _id: branchId,
      aktif: true,
    })
      .select("_id")
      .lean();

    if (!branch) {
      return jsonError("Cabang akun tidak ditemukan atau tidak aktif.", 403);
    }

    const serviceResult = await getServicePrice(bookingData.layanan);

    if ("error" in serviceResult) {
      return jsonError(serviceResult.error, serviceResult.status);
    }

    booking.namaPelanggan = bookingData.namaPelanggan;
    booking.whatsappPelanggan = bookingData.whatsappPelanggan;
    booking.namaBarber = bookingData.namaBarber;
    booking.layanan = serviceResult.service.nama;
    booking.harga = serviceResult.service.harga;
    booking.tanggal = new Date(`${bookingData.tanggal}T00:00:00.000Z`);
    booking.jam = bookingData.jam;
    booking.catatan = bookingData.catatan;

    await booking.save();

    return NextResponse.json({
      message: "Booking berhasil diperbarui.",
      data: booking,
    });
  } catch (error) {
    if (
      error instanceof mongoose.Error.ValidationError ||
      error instanceof mongoose.Error.CastError
    ) {
      return jsonError("Data booking tidak valid.", 400);
    }

    console.error("Gagal memperbarui booking admin:", error);

    return jsonError("Terjadi kesalahan saat memperbarui booking.", 500);
  }
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
  const authorization = await requireApiBranchAdmin();

  if (!authorization.ok) {
    return authorization.response;
  }

  try {
    const { id } = await context.params;

    if (!mongoose.isValidObjectId(id)) {
      return jsonError("ID booking tidak valid.", 400);
    }

    await connectDB();

    const branchId = await getAuthorizedBranchId(authorization.user.branchId);

    if (!branchId) {
      return jsonError("Akun admin tidak memiliki cabang yang valid.", 403);
    }

    const booking = await Booking.findOne({
      _id: id,
      branchId,
    });

    if (!booking) {
      return jsonError("Booking tidak ditemukan pada cabang Anda.", 404);
    }

    if (booking.status === "completed" || booking.status === "cancelled") {
      return jsonError("Booking yang sudah selesai atau dibatalkan tidak dapat dihapus.", 409);
    }

    await booking.deleteOne();

    return NextResponse.json({
      message: "Booking berhasil dihapus.",
      data: { _id: id },
    });
  } catch (error) {
    console.error("Gagal menghapus booking admin:", error);

    return jsonError("Terjadi kesalahan saat menghapus booking.", 500);
  }
}
