import "server-only";

import mongoose from "mongoose";
import { notFound } from "next/navigation";
import { connectDB } from "@/lib/db";
import Barber from "@/models/barber";
import Branch from "@/models/branch";
import Rating from "@/models/rating";

const REVIEWS_PER_PAGE = 4;

export type BarberReviewPublic = {
  id: string;
  rating: number;
  komentar: string;
  komentarDisembunyikan: boolean;
  namaPelanggan: string;
  createdAt: string;
};

export type BarberRatingDistribution = {
  star: number;
  total: number;
  percentage: number;
};

export type PublicBarberDetail = {
  id: string;
  nama: string;
  slug: string;
  foto: string;
  tingkat: string;
  pengalamanTahun: number;
  deskripsi: string;
  mediaSosial: {
    instagram: string;
    tiktok: string;
    facebook: string;
    youtube: string;
  };
  branches: {
    id: string;
    nama: string;
    slug: string;
    alamat: string;
  }[];
  averageRating: number;
  totalRatings: number;
  ratingDistribution: BarberRatingDistribution[];
  reviews: BarberReviewPublic[];
  currentPage: number;
  totalPages: number;
};

type BarberDetailResult = {
  _id: mongoose.Types.ObjectId;
  nama: string;
  slug: string;
  foto?: string;
  tingkat: string;
  pengalamanTahun?: number;
  deskripsi?: string;
  mediaSosial?: {
    instagram?: string;
    tiktok?: string;
    facebook?: string;
    youtube?: string;
  };
  cabang: mongoose.Types.ObjectId[];
};

type RatingSummary = {
  _id: null;
  averageRating: number;
  totalRatings: number;
};

type RatingDistributionResult = {
  _id: number;
  total: number;
};

type RatingReviewResult = {
  _id: mongoose.Types.ObjectId;
  rating: number;
  komentar?: string;
  komentarDisembunyikan?: boolean;
  namaPelanggan: string;
  createdAt: Date;
};

type BranchDetailResult = {
  _id: mongoose.Types.ObjectId;
  nama: string;
  slug: string;
  alamat?: string;
};

export async function getPublicBarberDetail(
  slug: string,
  requestedPage = 1,
): Promise<PublicBarberDetail> {
  await connectDB();

  const barber = (await Barber.findOne({
    slug,
    aktif: true,
  })
    .select("_id nama slug foto tingkat pengalamanTahun deskripsi mediaSosial cabang")
    .lean()
    .exec()) as BarberDetailResult | null;

  if (!barber) {
    notFound();
  }

  const branches = (await Branch.find({
    _id: { $in: barber.cabang },
    aktif: true,
  })
    .select("_id nama slug alamat")
    .sort({ urutan: 1, nama: 1 })
    .lean()
    .exec()) as BranchDetailResult[];

  const ratingFilter = {
    barberProfileId: barber._id,
  };

  const [summaryResults, distributionResults] = await Promise.all([
    Rating.aggregate<RatingSummary>([
      { $match: ratingFilter },
      {
        $group: {
          _id: null,
          averageRating: { $avg: "$rating" },
          totalRatings: { $sum: 1 },
        },
      },
    ]).exec(),

    Rating.aggregate<RatingDistributionResult>([
      { $match: ratingFilter },
      {
        $group: {
          _id: "$rating",
          total: { $sum: 1 },
        },
      },
    ]).exec(),
  ]);

  const summary = summaryResults[0];
  const totalRatings = summary?.totalRatings ?? 0;

  const averageRating = totalRatings > 0 ? Math.round((summary?.averageRating ?? 0) * 10) / 10 : 0;

  const distributionMap = new Map<number, number>();

  for (const item of distributionResults) {
    distributionMap.set(item._id, item.total);
  }

  const ratingDistribution: BarberRatingDistribution[] = [5, 4, 3, 2, 1].map((star) => {
    const total = distributionMap.get(star) ?? 0;

    return {
      star,
      total,
      percentage: totalRatings > 0 ? Math.round((total / totalRatings) * 100) : 0,
    };
  });

  const totalPages = Math.max(1, Math.ceil(totalRatings / REVIEWS_PER_PAGE));
  const normalizedPage = Number.isFinite(requestedPage) ? Math.floor(requestedPage) : 1;
  const currentPage = Math.min(totalPages, Math.max(1, normalizedPage));

  const reviewDocuments = (await Rating.find(ratingFilter)
    .select("_id rating komentar komentarDisembunyikan namaPelanggan createdAt")
    .sort({ createdAt: -1, _id: -1 })
    .skip((currentPage - 1) * REVIEWS_PER_PAGE)
    .limit(REVIEWS_PER_PAGE)
    .lean()
    .exec()) as RatingReviewResult[];

  const reviews: BarberReviewPublic[] = reviewDocuments.map((review) => {
    const komentarDisembunyikan = review.komentarDisembunyikan === true;

    return {
      id: review._id.toString(),
      rating: review.rating,
      // Jangan kirim teks asli ke komponen publik ketika ulasan dimoderasi.
      komentar: komentarDisembunyikan ? "" : (review.komentar ?? ""),
      komentarDisembunyikan,
      namaPelanggan: review.namaPelanggan,
      createdAt: review.createdAt.toISOString(),
    };
  });

  return {
    id: barber._id.toString(),
    nama: barber.nama,
    slug: barber.slug,
    foto: barber.foto ?? "",
    tingkat: barber.tingkat,
    pengalamanTahun: barber.pengalamanTahun ?? 0,
    deskripsi: barber.deskripsi ?? "",
    mediaSosial: {
      instagram: barber.mediaSosial?.instagram ?? "",
      tiktok: barber.mediaSosial?.tiktok ?? "",
      facebook: barber.mediaSosial?.facebook ?? "",
      youtube: barber.mediaSosial?.youtube ?? "",
    },
    branches: branches.map((branch) => ({
      id: branch._id.toString(),
      nama: branch.nama,
      slug: branch.slug,
      alamat: branch.alamat ?? "",
    })),
    averageRating,
    totalRatings,
    ratingDistribution,
    reviews,
    currentPage,
    totalPages,
  };
}
