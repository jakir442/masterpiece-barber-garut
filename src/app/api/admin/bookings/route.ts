import { randomUUID } from "node:crypto";
import mongoose from "mongoose";
import { NextRequest, NextResponse } from "next/server";

import { connectDB } from "@/lib/db";
import { requireApiBranchAdmin } from "@/lib/api-authorization";
import Booking from "@/models/booking";
import Branch from "@/models/branch";
import User from "@/models/user";

export const instant = false;

const allowedStatuses = ["pending", "confirmed", "completed", "cancelled"] as const;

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

function generateBookingCode(date: string) {
  const datePart = date.replaceAll("-", "");
  const randomPart = randomUUID().replaceAll("-", "").slice(0, 8);

  return `MB-${datePart}-${randomPart}`.toUpperCase();
}

export async function GET(request: NextRequest) {
  const authorization = await requireApiBranchAdmin();

  if (!authorization.ok) return authorization.response;

  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status") ?? "";
    const tanggal = searchParams.get("tanggal") ?? "";
    const search = (searchParams.get("search") ?? "").trim();

    if (status && !allowedStatuses.includes(status as (typeof allowedStatuses)[number])) {
      return jsonError("Status booking tidak valid.", 400);
    }

    if (tanggal && !isValidDate(tanggal)) {
      return jsonError("Format tanggal harus YYYY-MM-DD.", 400);
    }

    const branchId = authorization.user.branchId;

    if (!branchId) {
      return jsonError("Akun tidak memiliki cabang.", 403);
    }

    const filter: Record<string, unknown> = { branchId };

    if (status) filter.status = status;

    if (tanggal) {
      const start = new Date(`${tanggal}T00:00:00.000Z`);
      const end = new Date(start);
      end.setUTCDate(end.getUTCDate() + 1);

      filter.tanggal = { $gte: start, $lt: end };
    }

    if (search) {
      const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const regex = new RegExp(escaped, "i");

      filter.$or = [
        { kodeBooking: regex },
        { namaPelanggan: regex },
        { whatsappPelanggan: regex },
        { namaBarber: regex },
        { employeeId: regex },
        { layanan: regex },
      ];
    }

    const bookings = await Booking.find(filter)
      .sort({ tanggal: -1, jam: -1, createdAt: -1 })
      .limit(200)
      .lean();

    return NextResponse.json({
      data: bookings.map((booking) => ({
        ...booking,
        _id: booking._id.toString(),
        branchId: booking.branchId.toString(),
        barberId: booking.barberId?.toString() ?? "",
        employeeId: booking.employeeId ?? "",
        namaBarber: booking.namaBarber ?? "",
        catatan: booking.catatan ?? "",
      })),
      meta: { total: bookings.length, limit: 200 },
    });
  } catch (error) {
    console.error("Gagal mengambil booking admin:", error);
    return jsonError("Gagal mengambil data booking.", 500);
  }
}

export async function POST(request: NextRequest) {
  const authorization = await requireApiBranchAdmin();

  if (!authorization.ok) return authorization.response;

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

    const input = body as Record<string, unknown>;

    const namaPelanggan = normalizeText(input.namaPelanggan);
    const whatsappPelanggan = normalizeText(input.whatsappPelanggan);
    const layanan = normalizeText(input.layanan);
    const tanggal = normalizeText(input.tanggal);
    const jam = normalizeText(input.jam);
    const catatan = normalizeText(input.catatan);
    const barberId = normalizeText(input.barberId);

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

    const harga = input.harga;

    if (typeof harga !== "number" || !Number.isSafeInteger(harga) || harga < 0) {
      return jsonError("Harga harus berupa bilangan bulat nol atau lebih.", 400);
    }

    const branchId = authorization.user.branchId;

    if (!branchId) {
      return jsonError("Akun admin tidak memiliki cabang.", 403);
    }

    const branch = await Branch.findOne({
      _id: branchId,
      aktif: true,
    }).select("_id");

    if (!branch) {
      return jsonError("Cabang tidak ditemukan atau tidak aktif.", 404);
    }

    if (!mongoose.isValidObjectId(barberId)) {
      return jsonError("ID barber tidak valid.", 400);
    }

    const employee = await User.findOne({
      _id: barberId,
      branchId: branch._id,
      role: "karyawan",
      active: true,
      employeeId: { $regex: /^\d{6}$/ },
    }).select("_id employeeId name");

    if (!employee || !employee.employeeId) {
      return jsonError("Barber tidak aktif atau bukan karyawan di cabang Anda.", 400);
    }

    const booking = await Booking.create({
      kodeBooking: generateBookingCode(tanggal),
      namaPelanggan,
      whatsappPelanggan,
      branchId: branch._id,
      barberId: employee._id,
      employeeId: employee.employeeId,
      namaBarber: employee.name,
      layanan,
      harga,
      tanggal: new Date(`${tanggal}T00:00:00.000Z`),
      jam,
      catatan,
      status: "pending",
    });

    return NextResponse.json(
      {
        message: "Booking berhasil ditambahkan.",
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
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Gagal membuat booking admin:", error);
    return jsonError("Gagal membuat booking.", 500);
  }
}
