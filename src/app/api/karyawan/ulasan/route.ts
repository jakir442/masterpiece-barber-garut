import { NextResponse } from "next/server";

import { requireApiEmployee } from "@/lib/api-authorization";
import { connectDB } from "@/lib/db";
import Barber from "@/models/barber";
import Rating from "@/models/rating";

export const instant = false;

export async function GET() {
  const authorization = await requireApiEmployee();

  if (!authorization.ok) {
    return authorization.response;
  }

  try {
    await connectDB();

    const employeeId = authorization.user.id;

    const barber = await Barber.findOne({
      userId: employeeId,
    })
      .select("_id nama")
      .lean()
      .exec();

    if (!barber) {
      return NextResponse.json(
        {
          message: "Profil barber belum terhubung dengan akun Anda. Hubungi administrator.",
          data: [],
        },
        { status: 200 },
      );
    }

    const ratings = await Rating.find({
      barberProfileId: barber._id,
    })
      .select(
        "_id bookingId barberProfileId branchId rating komentar namaPelanggan balasan dibalasAt komentarDisembunyikan alasanModerasi dimoderasiAt createdAt updatedAt",
      )
      .populate("branchId", "nama")
      .sort({ createdAt: -1 })
      .lean()
      .exec();

    const data = ratings.map((item) => {
      const branch = item.branchId as unknown as {
        _id: { toString(): string };
        nama?: string;
      } | null;

      return {
        id: item._id.toString(),
        bookingId: item.bookingId?.toString() ?? null,
        barberProfileId: barber._id.toString(),
        namaBarber: barber.nama,
        branchId: branch?._id?.toString() ?? "",
        namaCabang: branch?.nama ?? "Cabang",
        rating: item.rating,
        komentar: item.komentar ?? "",
        namaPelanggan: item.namaPelanggan,
        balasan: item.balasan ?? "",
        dibalasAt: item.dibalasAt?.toISOString() ?? null,
        komentarDisembunyikan: item.komentarDisembunyikan ?? false,
        alasanModerasi: item.alasanModerasi ?? "",
        dimoderasiAt: item.dimoderasiAt?.toISOString() ?? null,
        createdAt: item.createdAt.toISOString(),
      };
    });

    return NextResponse.json({
      message: "Ulasan berhasil diambil.",
      data,
    });
  } catch (error: unknown) {
    console.error("Gagal mengambil ulasan karyawan:", error);

    return NextResponse.json({ message: "Gagal mengambil daftar ulasan." }, { status: 500 });
  }
}
