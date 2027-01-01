import { NextRequest, NextResponse } from "next/server";

import { connectDB } from "@/lib/db";
import Barber from "@/models/barber";
import Branch from "@/models/branch";
import Rating from "@/models/rating";

export const instant = false;

type RatingInput = {
  barberSlug?: unknown;
  namaPelanggan?: unknown;
  rating?: unknown;
  komentar?: unknown;
};

function normalizeText(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function jsonError(message: string, status: number) {
  return NextResponse.json({ message }, { status });
}

export async function POST(request: NextRequest) {
  try {
    let body: RatingInput;

    try {
      body = (await request.json()) as RatingInput;
    } catch {
      return jsonError("Format JSON tidak valid.", 400);
    }

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return jsonError("Data rating tidak valid.", 400);
    }

    const barberSlug = normalizeText(body.barberSlug);
    const namaPelanggan = normalizeText(body.namaPelanggan);
    const komentar = normalizeText(body.komentar);

    if (!barberSlug) {
      return jsonError("Slug barber tidak terkirim.", 400);
    }

    if (!namaPelanggan) {
      return jsonError("Nama wajib diisi.", 400);
    }

    if (barberSlug.length > 150) {
      return jsonError("Slug barber tidak valid.", 400);
    }

    if (namaPelanggan.length > 100) {
      return jsonError("Nama maksimal 100 karakter.", 400);
    }

    if (
      typeof body.rating !== "number" ||
      !Number.isInteger(body.rating) ||
      body.rating < 1 ||
      body.rating > 5
    ) {
      return jsonError("Rating harus berupa bilangan bulat 1–5.", 400);
    }

    if (komentar.length > 500) {
      return jsonError("Komentar maksimal 500 karakter.", 400);
    }

    await connectDB();

    const barber = await Barber.findOne({
      slug: barberSlug,
      aktif: true,
    })
      .select("_id nama slug userId cabang")
      .exec();

    if (!barber) {
      return jsonError("Profil barber tidak ditemukan atau tidak aktif.", 404);
    }

    if (!barber.cabang || barber.cabang.length === 0) {
      return jsonError("Barber belum terhubung dengan cabang.", 409);
    }

    const branch = await Branch.findOne({
      _id: { $in: barber.cabang },
      aktif: true,
    })
      .select("_id nama")
      .sort({ urutan: 1, nama: 1 })
      .exec();

    if (!branch) {
      return jsonError("Tidak ditemukan cabang aktif untuk barber ini.", 409);
    }

    const createdRating = await Rating.create({
      barberProfileId: barber._id,
      barberUserId: barber.userId ?? null,
      branchId: branch._id,
      rating: body.rating,
      komentar,
      namaPelanggan,
    });

    return NextResponse.json(
      {
        message: "Terima kasih! Rating berhasil dikirim.",
        data: {
          id: createdRating._id.toString(),
          rating: createdRating.rating,
          komentar: createdRating.komentar,
          namaPelanggan: createdRating.namaPelanggan,
          namaBarber: barber.nama,
          createdAt: createdRating.createdAt.toISOString(),
        },
      },
      { status: 201 },
    );
  } catch (error: unknown) {
    console.error("Gagal menyimpan rating:", error);

    return jsonError("Terjadi kesalahan saat menyimpan rating.", 500);
  }
}
