import { NextResponse } from "next/server";

import { connectDB } from "@/lib/db";
import { requireApiSuperAdmin } from "@/lib/api-authorization";
import SiteSettings from "@/models/site-settings";

const DEFAULT_SETTINGS = {
  namaBisnis: "Masterpiece Barber",
  deskripsi: "Premium Barbershop",
  whatsapp: "",
  email: "",
  alamat: "",
  jamOperasional: "Setiap hari, 09.00–21.00 WIB",
  bookingAktif: true,
  minimalBookingMenit: 60,
  maksimalBookingHari: 30,
  instagram: "",
  facebook: "",
  tiktok: "",
  youtube: "",
};

function validatePayload(body: Record<string, unknown>) {
  // YouTube opsional. Jika tidak dikirim, gunakan string kosong.
  if (body.youtube === undefined) {
    body.youtube = "";
  }

  const stringFields = [
    "namaBisnis",
    "deskripsi",
    "whatsapp",
    "email",
    "alamat",
    "jamOperasional",
    "instagram",
    "facebook",
    "tiktok",
    "youtube",
  ] as const;

  for (const field of stringFields) {
    if (typeof body[field] !== "string") {
      return `Kolom ${field} harus berupa teks.`;
    }
  }

  if (body.bookingAktif !== true && body.bookingAktif !== false) {
    return "Status booking tidak valid.";
  }

  for (const field of ["minimalBookingMenit", "maksimalBookingHari"] as const) {
    if (typeof body[field] !== "number" || !Number.isInteger(body[field])) {
      return `Kolom ${field} harus berupa bilangan bulat.`;
    }
  }

  if ((body.minimalBookingMenit as number) < 0 || (body.minimalBookingMenit as number) > 10080) {
    return "Minimal waktu booking harus antara 0 sampai 10080 menit.";
  }

  if ((body.maksimalBookingHari as number) < 1 || (body.maksimalBookingHari as number) > 365) {
    return "Rentang booking harus antara 1 sampai 365 hari.";
  }

  const limits: Record<string, number> = {
    namaBisnis: 100,
    deskripsi: 1000,
    whatsapp: 30,
    email: 254,
    alamat: 500,
    jamOperasional: 200,
    instagram: 300,
    facebook: 300,
    tiktok: 300,
    youtube: 300,
  };

  for (const [field, maxLength] of Object.entries(limits)) {
    const value = body[field];

    if (typeof value !== "string") {
      return `Kolom ${field} harus berupa teks.`;
    }

    if (value.length > maxLength) {
      return `Kolom ${field} maksimal ${maxLength} karakter.`;
    }
  }

  if (!(body.namaBisnis as string).trim()) {
    return "Nama bisnis wajib diisi.";
  }

  const email = (body.email as string).trim();

  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return "Format email tidak valid.";
  }

  return null;
}

export async function GET() {
  try {
    const auth = await requireApiSuperAdmin();

    if (!auth.ok) {
      return auth.response;
    }

    await connectDB();

    let settings = await SiteSettings.findOne().lean();

    if (!settings) {
      settings = await SiteSettings.create(DEFAULT_SETTINGS).then((doc) => doc.toObject());
    }

    return NextResponse.json({ data: settings });
  } catch (error) {
    console.error("[GET /api/super-admin/settings]", error);

    return NextResponse.json({ message: "Gagal mengambil pengaturan sistem." }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const auth = await requireApiSuperAdmin();

    if (!auth.ok) {
      return auth.response;
    }

    const body: unknown = await request.json();

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json({ message: "Format data pengaturan tidak valid." }, { status: 400 });
    }

    const payload = body as Record<string, unknown>;
    const validationError = validatePayload(payload);

    if (validationError) {
      return NextResponse.json({ message: validationError }, { status: 400 });
    }

    await connectDB();

    const values = {
      namaBisnis: (payload.namaBisnis as string).trim(),
      deskripsi: (payload.deskripsi as string).trim(),
      whatsapp: (payload.whatsapp as string).trim(),
      email: (payload.email as string).trim().toLowerCase(),
      alamat: (payload.alamat as string).trim(),
      jamOperasional: (payload.jamOperasional as string).trim(),
      bookingAktif: payload.bookingAktif as boolean,
      minimalBookingMenit: payload.minimalBookingMenit as number,
      maksimalBookingHari: payload.maksimalBookingHari as number,
      instagram: (payload.instagram as string).trim(),
      facebook: (payload.facebook as string).trim(),
      tiktok: (payload.tiktok as string).trim(),
      youtube: typeof payload.youtube === "string" ? payload.youtube.trim() : "",
    };

    const settings = await SiteSettings.findOneAndUpdate(
      {},
      { $set: values },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      },
    ).lean();

    return NextResponse.json({
      message: "Pengaturan berhasil disimpan.",
      data: settings,
    });
  } catch (error) {
    console.error("[PUT /api/super-admin/settings]", error);

    return NextResponse.json({ message: "Gagal menyimpan pengaturan sistem." }, { status: 500 });
  }
}
