import mongoose from "mongoose";
import { NextRequest, NextResponse } from "next/server";

import { requireApiEmployee } from "@/lib/api-authorization";
import { connectDB } from "@/lib/db";
import Barber from "@/models/barber";
import Rating from "@/models/rating";

export const instant = false;

type RouteContext = {
  params: Promise<{ id: string }>;
};

type ActionInput = {
  action?: unknown;
  balasan?: unknown;
  alasan?: unknown;
};

function jsonError(message: string, status: number) {
  return NextResponse.json({ message }, { status });
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  const authorization = await requireApiEmployee();

  if (!authorization.ok) {
    return authorization.response;
  }

  try {
    const { id } = await context.params;

    if (!mongoose.isValidObjectId(id)) {
      return jsonError("ID ulasan tidak valid.", 400);
    }

    let body: ActionInput;

    try {
      body = (await request.json()) as ActionInput;
    } catch {
      return jsonError("Format JSON tidak valid.", 400);
    }

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return jsonError("Data permintaan tidak valid.", 400);
    }

    const action = typeof body.action === "string" ? body.action : "";

    if (!["reply", "hide", "unhide"].includes(action)) {
      return jsonError("Tindakan ulasan tidak valid.", 400);
    }

    await connectDB();

    const userId = authorization.user.id;

    const barber = await Barber.findOne({ userId }).select("_id").lean().exec();

    if (!barber) {
      return jsonError("Profil barber tidak ditemukan.", 404);
    }

    // Kepemilikan diverifikasi di server untuk setiap perubahan.
    const review = await Rating.findOne({
      _id: id,
      barberProfileId: barber._id,
    }).exec();

    if (!review) {
      return jsonError("Ulasan tidak ditemukan atau bukan milik Anda.", 404);
    }

    if (action === "reply") {
      if (typeof body.balasan !== "string") {
        return jsonError("Balasan harus berupa teks.", 400);
      }

      const balasan = body.balasan.trim();

      if (!balasan) {
        return jsonError("Balasan tidak boleh kosong.", 400);
      }

      if (balasan.length > 500) {
        return jsonError("Balasan maksimal 500 karakter.", 400);
      }

      review.balasan = balasan;
      review.dibalasAt = new Date();

      await review.save();

      return NextResponse.json({
        message: "Balasan berhasil disimpan.",
        data: {
          id: review._id.toString(),
          balasan: review.balasan,
          dibalasAt: review.dibalasAt?.toISOString() ?? null,
        },
      });
    }

    if (action === "hide") {
      if (typeof body.alasan !== "string") {
        return jsonError("Alasan moderasi wajib diisi.", 400);
      }

      const alasan = body.alasan.trim();

      if (!alasan) {
        return jsonError("Alasan moderasi wajib diisi.", 400);
      }

      if (alasan.length > 300) {
        return jsonError("Alasan moderasi maksimal 300 karakter.", 400);
      }

      review.komentarDisembunyikan = true;
      review.alasanModerasi = alasan;
      review.dimoderasiAt = new Date();
      review.dimoderasiOleh = new mongoose.Types.ObjectId(userId);

      await review.save();

      return NextResponse.json({
        message: "Teks ulasan berhasil disembunyikan.",
        data: {
          id: review._id.toString(),
          komentarDisembunyikan: true,
          alasanModerasi: review.alasanModerasi,
          dimoderasiAt: review.dimoderasiAt?.toISOString() ?? null,
        },
      });
    }

    review.komentarDisembunyikan = false;
    review.alasanModerasi = "";
    review.dimoderasiAt = null;
    review.dimoderasiOleh = null;

    await review.save();

    return NextResponse.json({
      message: "Teks ulasan ditampilkan kembali.",
      data: {
        id: review._id.toString(),
        komentarDisembunyikan: false,
        alasanModerasi: "",
        dimoderasiAt: null,
      },
    });
  } catch (error: unknown) {
    console.error("Gagal mengelola ulasan karyawan:", error);

    return NextResponse.json(
      { message: "Terjadi kesalahan saat mengelola ulasan." },
      { status: 500 },
    );
  }
}
