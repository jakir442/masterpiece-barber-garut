import { randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";

import { connectDB } from "@/lib/db";
import Barber from "@/models/barber";
import Booking from "@/models/booking";
import Branch from "@/models/branch";
import Service from "@/models/service";
import User from "@/models/user";

export const instant = false;

type PublicBookingBody = {
  branchSlug?: unknown;
  serviceSlug?: unknown;
  barberSlug?: unknown;
  namaPelanggan?: unknown;
  whatsappPelanggan?: unknown;
  tanggal?: unknown;
  jam?: unknown;
  catatan?: unknown;
};

function normalizeText(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function normalizeWhatsApp(value: string): string {
  let number = value.replace(/\D/g, "");

  if (number.startsWith("0")) {
    number = `62${number.slice(1)}`;
  } else if (number.startsWith("8")) {
    number = `62${number}`;
  }

  return number;
}

function getJakartaDate(): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));

  return `${values.year}-${values.month}-${values.day}`;
}

function isValidDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;

  const date = new Date(`${value}T00:00:00.000Z`);

  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function createBookingCode(): string {
  const date = getJakartaDate().replaceAll("-", "");

  return `MB-${date}-${randomUUID().slice(0, 8).toUpperCase()}`;
}

function createWhatsAppUrl(
  phone: string,
  booking: {
    kodeBooking: string;
    namaPelanggan: string;
    namaBarber: string;
    layanan: string;
    harga: number;
    tanggal: string;
    jam: string;
    catatan: string;
  },
): string {
  const formattedDate = new Intl.DateTimeFormat("id-ID", {
    timeZone: "Asia/Jakarta",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(`${booking.tanggal}T00:00:00.000Z`));

  const formattedPrice = new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(booking.harga);

  const message = [
    "Halo Masterpiece Barber, saya ingin mengonfirmasi booking.",
    "",
    `Kode booking: ${booking.kodeBooking}`,
    `Nama: ${booking.namaPelanggan}`,
    `Layanan: ${booking.layanan}`,
    `Barber: ${booking.namaBarber}`,
    `Tanggal: ${formattedDate}`,
    `Jam: ${booking.jam}`,
    `Harga: ${formattedPrice}`,
    booking.catatan ? `Catatan: ${booking.catatan}` : "",
    "",
    "Mohon konfirmasi ketersediaan jadwal saya. Terima kasih.",
  ]
    .filter(Boolean)
    .join("\n");

  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}

export async function POST(request: NextRequest) {
  try {
    let body: PublicBookingBody;

    try {
      body = (await request.json()) as PublicBookingBody;
    } catch {
      return NextResponse.json({ message: "Format permintaan tidak valid." }, { status: 400 });
    }

    const branchSlug = normalizeText(body.branchSlug).toLowerCase();
    const serviceSlug = normalizeText(body.serviceSlug).toLowerCase();
    const barberSlug = normalizeText(body.barberSlug).toLowerCase();
    const namaPelanggan = normalizeText(body.namaPelanggan);
    const whatsappInput = normalizeText(body.whatsappPelanggan);
    const tanggal = normalizeText(body.tanggal);
    const jam = normalizeText(body.jam);
    const catatan = normalizeText(body.catatan);
    const whatsappPelanggan = normalizeWhatsApp(whatsappInput);

    if (!branchSlug || !serviceSlug) {
      return NextResponse.json({ message: "Cabang dan layanan wajib dipilih." }, { status: 400 });
    }

    if (namaPelanggan.length < 2 || namaPelanggan.length > 100) {
      return NextResponse.json(
        { message: "Nama harus terdiri dari 2–100 karakter." },
        { status: 400 },
      );
    }

    if (!/^\d{10,15}$/.test(whatsappPelanggan)) {
      return NextResponse.json({ message: "Nomor WhatsApp tidak valid." }, { status: 400 });
    }

    if (!isValidDate(tanggal) || tanggal < getJakartaDate()) {
      return NextResponse.json(
        { message: "Tanggal booking tidak valid atau sudah berlalu." },
        { status: 400 },
      );
    }

    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(jam)) {
      return NextResponse.json({ message: "Format jam harus HH:mm." }, { status: 400 });
    }

    if (catatan.length > 1000) {
      return NextResponse.json({ message: "Catatan maksimal 1.000 karakter." }, { status: 400 });
    }

    await connectDB();

    const branch = await Branch.findOne({
      slug: branchSlug,
      aktif: true,
    }).lean();

    if (!branch) {
      return NextResponse.json(
        { message: "Cabang tidak ditemukan atau sedang tidak aktif." },
        { status: 404 },
      );
    }

    const service = await Service.findOne({
      slug: serviceSlug,
      aktif: true,
      cabang: branch._id,
    }).lean();

    if (!service) {
      return NextResponse.json(
        { message: "Layanan tidak tersedia di cabang yang dipilih." },
        { status: 400 },
      );
    }

    let barberName = "Belum ditentukan";
    let barberUserId = null as typeof branch._id | null;
    let employeeId: string | undefined;

    if (barberSlug) {
      const barber = await Barber.findOne({
        slug: barberSlug,
        aktif: true,
        cabang: branch._id,
      }).lean();

      if (!barber || !barber.userId) {
        return NextResponse.json(
          { message: "Barber tidak tersedia di cabang tersebut." },
          { status: 400 },
        );
      }

      const employee = await User.findOne({
        _id: barber.userId,
        role: "karyawan",
        active: true,
        branchId: branch._id,
      }).lean();

      if (!employee) {
        return NextResponse.json(
          { message: "Akun barber tidak aktif atau tidak sesuai cabang." },
          { status: 400 },
        );
      }

      barberName = barber.nama;
      barberUserId = employee._id;
      employeeId = employee.employeeId;

      const bookingDate = new Date(`${tanggal}T00:00:00.000Z`);

      const conflictingBooking = await Booking.exists({
        barberId: employee._id,
        tanggal: bookingDate,
        jam,
        status: { $in: ["pending", "confirmed"] },
      });

      if (conflictingBooking) {
        return NextResponse.json(
          {
            message:
              "Jadwal barber pada jam tersebut sudah memiliki booking. Silakan pilih jam atau barber lain.",
          },
          { status: 409 },
        );
      }
    }

    const kodeBooking = createBookingCode();
    const bookingDate = new Date(`${tanggal}T00:00:00.000Z`);

    const booking = await Booking.create({
      kodeBooking,
      namaPelanggan,
      whatsappPelanggan,
      branchId: branch._id,
      barberId: barberUserId,
      employeeId,
      namaBarber: barberName,
      layanan: service.nama,
      harga: service.harga,
      tanggal: bookingDate,
      jam,
      catatan,
      status: "pending",
    });

    const whatsappPhone = normalizeWhatsApp(branch.whatsapp);

    if (!/^\d{10,15}$/.test(whatsappPhone)) {
      await Booking.deleteOne({ _id: booking._id });

      return NextResponse.json(
        { message: "Nomor WhatsApp cabang belum dikonfigurasi dengan benar." },
        { status: 500 },
      );
    }

    const whatsappUrl = createWhatsAppUrl(whatsappPhone, {
      kodeBooking,
      namaPelanggan,
      namaBarber: barberName,
      layanan: service.nama,
      harga: service.harga,
      tanggal,
      jam,
      catatan,
    });

    return NextResponse.json(
      {
        message: "Booking berhasil disimpan. Silakan lanjutkan konfirmasi melalui WhatsApp.",
        data: {
          id: booking._id.toString(),
          kodeBooking,
          status: booking.status,
          namaBarber: barberName,
          layanan: service.nama,
          harga: service.harga,
          tanggal,
          jam,
          whatsappUrl,
        },
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("[PUBLIC_BOOKING_POST]", error);

    return NextResponse.json(
      { message: "Terjadi kesalahan saat membuat booking." },
      { status: 500 },
    );
  }
}
