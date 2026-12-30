import { NextRequest, NextResponse } from "next/server";

import { requireApiEmployee } from "@/lib/api-authorization";
import Barber from "@/models/barber";

export const instant = false;

function jsonError(message: string, status: number) {
  return NextResponse.json({ message }, { status });
}

function normalizeText(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function isValidPhoto(value: string) {
  if (!value) return true;

  if (value.startsWith("/") && !value.startsWith("//")) {
    return true;
  }

  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

async function getOrCreateProfile(user: {
  id: string;
  name: string;
  branchId: string;
  employeeId: string;
}) {
  let profile = await Barber.findOne({ userId: user.id });

  if (profile) {
    return profile;
  }

  // Profil baru dibuat otomatis untuk akun yang belum memiliki profil.
  // Profil lama tanpa userId tidak dipasangkan secara otomatis.
  const employeeCode = user.employeeId || user.id.slice(-8);

  try {
    profile = await Barber.create({
      userId: user.id,
      nama: user.name,
      slug: `karyawan-${employeeCode}`.toLowerCase(),
      foto: "",
      tingkat: "Barber",
      pengalamanTahun: 0,
      deskripsi: "",
      cabang: [user.branchId],
      aktif: true,
      urutan: 0,
    });

    return profile;
  } catch (error) {
    // Menangani permintaan bersamaan atau konflik indeks unik.
    if (error && typeof error === "object" && "code" in error && error.code === 11000) {
      const existingProfile = await Barber.findOne({ userId: user.id });

      if (existingProfile) {
        return existingProfile;
      }
    }

    throw error;
  }
}

function serializeProfile(profile: {
  _id: { toString(): string };
  userId?: { toString(): string } | null;
  nama: string;
  slug: string;
  foto: string;
  tingkat: string;
  pengalamanTahun: number;
  deskripsi: string;
  cabang: Array<{ toString(): string }>;
  aktif: boolean;
}) {
  return {
    id: profile._id.toString(),
    nama: profile.nama,
    slug: profile.slug,
    foto: profile.foto,
    tingkat: profile.tingkat,
    pengalamanTahun: profile.pengalamanTahun,
    deskripsi: profile.deskripsi,
    cabang: profile.cabang.map((branchId) => branchId.toString()),
    aktif: profile.aktif,
  };
}

export async function GET() {
  const authorization = await requireApiEmployee();

  if (!authorization.ok) {
    return authorization.response;
  }

  try {
    const profile = await getOrCreateProfile(authorization.user);

    return NextResponse.json({
      message: "Profil berhasil diambil.",
      data: serializeProfile(profile),
    });
  } catch (error) {
    console.error("[GET /api/karyawan/profile]", error);

    return jsonError("Gagal mengambil profil karyawan.", 500);
  }
}

export async function PATCH(request: NextRequest) {
  const authorization = await requireApiEmployee();

  if (!authorization.ok) {
    return authorization.response;
  }

  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return jsonError("Format JSON tidak valid.", 400);
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return jsonError("Data profil tidak valid.", 400);
  }

  const input = body as Record<string, unknown>;
  const update: Record<string, string | number> = {};

  if ("nama" in input) {
    const nama = normalizeText(input.nama);

    if (nama.length < 2 || nama.length > 100) {
      return jsonError("Nama harus terdiri dari 2–100 karakter.", 400);
    }

    update.nama = nama;
  }

  if ("foto" in input) {
    const foto = normalizeText(input.foto);

    if (foto.length > 1000 || !isValidPhoto(foto)) {
      return jsonError("Foto harus berupa URL HTTPS atau path gambar lokal yang valid.", 400);
    }

    update.foto = foto;
  }

  if ("tingkat" in input) {
    const tingkat = normalizeText(input.tingkat);

    if (!tingkat || tingkat.length > 100) {
      return jsonError("Tingkat keahlian wajib diisi, maksimal 100 karakter.", 400);
    }

    update.tingkat = tingkat;
  }

  if ("pengalamanTahun" in input) {
    const pengalamanTahun = input.pengalamanTahun;

    if (
      typeof pengalamanTahun !== "number" ||
      !Number.isInteger(pengalamanTahun) ||
      pengalamanTahun < 0 ||
      pengalamanTahun > 60
    ) {
      return jsonError("Pengalaman harus berupa bilangan bulat antara 0–60.", 400);
    }

    update.pengalamanTahun = pengalamanTahun;
  }

  if ("deskripsi" in input) {
    const deskripsi = normalizeText(input.deskripsi);

    if (deskripsi.length > 2000) {
      return jsonError("Deskripsi maksimal 2000 karakter.", 400);
    }

    update.deskripsi = deskripsi;
  }

  if (Object.keys(update).length === 0) {
    return jsonError("Tidak ada perubahan profil yang valid.", 400);
  }

  try {
    const profile = await getOrCreateProfile(authorization.user);

    for (const [key, value] of Object.entries(update)) {
      if (
        key === "nama" ||
        key === "foto" ||
        key === "tingkat" ||
        key === "pengalamanTahun" ||
        key === "deskripsi"
      ) {
        profile.set(key, value);
      }
    }

    await profile.save();

    return NextResponse.json({
      message: "Profil berhasil diperbarui.",
      data: serializeProfile(profile),
    });
  } catch (error) {
    console.error("[PATCH /api/karyawan/profile]", error);

    return jsonError("Gagal memperbarui profil karyawan.", 500);
  }
}
