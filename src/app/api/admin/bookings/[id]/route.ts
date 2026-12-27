import mongoose from "mongoose";
import { NextRequest, NextResponse } from "next/server";

import { connectDB } from "@/lib/db";
import { requireApiBranchAdmin } from "@/lib/api-authorization";
import Booking, { type BookingStatus } from "@/models/booking";
import User from "@/models/user";

export const instant = false;

interface RouteContext {
  params: Promise<{ id: string }>;
}

const allowedTransitions: Record<BookingStatus, BookingStatus[]> = {
  pending: ["confirmed", "cancelled"],
  confirmed: ["completed", "cancelled"],
  completed: [],
  cancelled: [],
};

const terminalStatuses: BookingStatus[] = ["completed", "cancelled"];

function jsonError(message: string, status: number) {
  return NextResponse.json({ message }, { status });
}

function normalizeText(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function isValidDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;

  const date = new Date(`${value}T00:00:00.000Z`);

  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  const authorization = await requireApiBranchAdmin();

  if (!authorization.ok) return authorization.response;

  try {
    await connectDB();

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
      return jsonError("Data perubahan tidak valid.", 400);
    }

    const input = body as Record<string, unknown>;
    const branchId = authorization.user.branchId;

    if (!branchId) {
      return jsonError("Akun tidak memiliki cabang.", 403);
    }

    const booking = await Booking.findOne({ _id: id, branchId });

    if (!booking) {
      return jsonError("Booking tidak ditemukan.", 404);
    }

    // Request status saja: mempertahankan alur konfirmasi yang sudah ada.
    if (Object.keys(input).length === 1 && typeof input.status === "string") {
      const nextStatus = input.status as BookingStatus;

      if (!["pending", "confirmed", "completed", "cancelled"].includes(nextStatus)) {
        return jsonError("Status booking tidak valid.", 400);
      }

      if (!allowedTransitions[booking.status].includes(nextStatus)) {
        return jsonError(`Status ${booking.status} tidak dapat diubah menjadi ${nextStatus}.`, 400);
      }

      booking.status = nextStatus;
      await booking.save();

      return NextResponse.json({
        message: "Status booking berhasil diperbarui.",
        data: {
          _id: booking._id.toString(),
          kodeBooking: booking.kodeBooking,
          status: booking.status,
        },
      });
    }

    if (terminalStatuses.includes(booking.status)) {
      return jsonError("Booking yang sudah selesai atau dibatalkan tidak dapat diedit.", 400);
    }

    const namaPelanggan = normalizeText(input.namaPelanggan);
    const whatsappPelanggan = normalizeText(input.whatsappPelanggan);
    const layanan = normalizeText(input.layanan);
    const tanggal = normalizeText(input.tanggal);
    const jam = normalizeText(input.jam);
    const catatan = normalizeText(input.catatan);
    const barberId = normalizeText(input.barberId);
    const harga = input.harga;

    if (!namaPelanggan || !whatsappPelanggan || !layanan || !tanggal || !jam || !barberId) {
      return jsonError(
        "Nama pelanggan, WhatsApp, barber, layanan, tanggal, dan jam wajib diisi.",
        400,
      );
    }

    if (namaPelanggan.length > 100) {
      return jsonError("Nama pelanggan maksimal 100 karakter.", 400);
    }

    if (whatsappPelanggan.length > 20 || !/^[+]?[0-9\s()-]{8,20}$/.test(whatsappPelanggan)) {
      return jsonError("Nomor WhatsApp tidak valid.", 400);
    }

    if (layanan.length > 150) {
      return jsonError("Nama layanan maksimal 150 karakter.", 400);
    }

    if (catatan.length > 1000) {
      return jsonError("Catatan maksimal 1000 karakter.", 400);
    }

    if (!isValidDate(tanggal)) {
      return jsonError("Format tanggal harus YYYY-MM-DD.", 400);
    }

    if (!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(jam)) {
      return jsonError("Format jam harus HH:mm.", 400);
    }

    if (typeof harga !== "number" || !Number.isSafeInteger(harga) || harga < 0) {
      return jsonError("Harga harus berupa bilangan bulat nol atau lebih.", 400);
    }

    if (!mongoose.isValidObjectId(barberId)) {
      return jsonError("ID barber tidak valid.", 400);
    }

    const employee = await User.findOne({
      _id: barberId,
      branchId,
      role: "karyawan",
      active: true,
      employeeId: { $regex: /^\d{6}$/ },
    }).select("_id employeeId name");

    if (!employee || !employee.employeeId) {
      return jsonError("Barber tidak aktif atau bukan karyawan di cabang Anda.", 400);
    }

    booking.namaPelanggan = namaPelanggan;
    booking.whatsappPelanggan = whatsappPelanggan;
    booking.barberId = employee._id;
    booking.employeeId = employee.employeeId;
    booking.namaBarber = employee.name;
    booking.layanan = layanan;
    booking.harga = harga;
    booking.tanggal = new Date(`${tanggal}T00:00:00.000Z`);
    booking.jam = jam;
    booking.catatan = catatan;

    await booking.save();

    return NextResponse.json({
      message: "Booking berhasil diperbarui.",
      data: {
        _id: booking._id.toString(),
        kodeBooking: booking.kodeBooking,
        namaPelanggan: booking.namaPelanggan,
        whatsappPelanggan: booking.whatsappPelanggan,
        branchId: booking.branchId.toString(),
        barberId: booking.barberId?.toString() ?? "",
        employeeId: booking.employeeId ?? "",
        namaBarber: booking.namaBarber,
        layanan: booking.layanan,
        harga: booking.harga,
        tanggal: booking.tanggal,
        jam: booking.jam,
        catatan: booking.catatan,
        status: booking.status,
      },
    });
  } catch (error) {
    console.error("Gagal memperbarui booking:", error);
    return jsonError("Gagal memperbarui booking.", 500);
  }
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
  const authorization = await requireApiBranchAdmin();

  if (!authorization.ok) return authorization.response;

  try {
    await connectDB();

    const { id } = await context.params;

    if (!mongoose.isValidObjectId(id)) {
      return jsonError("ID booking tidak valid.", 400);
    }

    const branchId = authorization.user.branchId;

    if (!branchId) {
      return jsonError("Akun tidak memiliki cabang.", 403);
    }

    const booking = await Booking.findOne({
      _id: id,
      branchId,
    });

    if (!booking) {
      return jsonError("Booking tidak ditemukan.", 404);
    }

    if (terminalStatuses.includes(booking.status)) {
      return jsonError("Booking yang sudah selesai atau dibatalkan tidak dapat dihapus.", 400);
    }

    await booking.deleteOne();

    return NextResponse.json({
      message: "Booking berhasil dihapus.",
      data: { _id: id },
    });
  } catch (error) {
    console.error("Gagal menghapus booking:", error);
    return jsonError("Gagal menghapus booking.", 500);
  }
}
