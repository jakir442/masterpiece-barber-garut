import "server-only";

import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import Barber from "@/models/barber";
import Branch from "@/models/branch";
import Rating from "@/models/rating";

export type BarberRatingPublic = {
  id: string;
  userId: string | null;
  nama: string;
  slug: string;
  foto: string;
  tingkat: string;
  pengalamanTahun: number;
  deskripsi: string;
  branchId: string;
  branchName: string;
  branchSlug: string;
  averageRating: number;
  totalRatings: number;
};

export type BranchBarberRanking = {
  branchId: string;
  branchName: string;
  branchSlug: string;
  barbers: BarberRatingPublic[];
};

type RatingStat = {
  _id: {
    branchId: mongoose.Types.ObjectId;
    barberProfileId: mongoose.Types.ObjectId;
  };
  averageRating: number;
  totalRatings: number;
};

export type PublicBarberRatings = {
  allBarbers: BarberRatingPublic[];
  topBarbersByBranch: BranchBarberRanking[];
};

export async function getPublicBarberRatings(): Promise<PublicBarberRatings> {
  await connectDB();

  const [branches, barbers, ratingStats] = await Promise.all([
    Branch.find({ aktif: true }).select("_id nama slug").sort({ urutan: 1, nama: 1 }).lean(),

    Barber.find({ aktif: true })
      .select("_id userId nama slug foto tingkat pengalamanTahun deskripsi cabang urutan")
      .sort({ urutan: 1, nama: 1 })
      .lean(),

    Rating.aggregate<RatingStat>([
      {
        $group: {
          _id: {
            branchId: "$branchId",
            barberProfileId: "$barberProfileId",
          },
          averageRating: {
            $avg: "$rating",
          },
          totalRatings: {
            $sum: 1,
          },
        },
      },
    ]),
  ]);

  const ratingMap = new Map<
    string,
    {
      averageRating: number;
      totalRatings: number;
    }
  >();

  for (const stat of ratingStats) {
    const branchId = stat._id.branchId.toString();
    const barberProfileId = stat._id.barberProfileId.toString();

    ratingMap.set(`${branchId}:${barberProfileId}`, {
      averageRating: Math.round(stat.averageRating * 10) / 10,
      totalRatings: stat.totalRatings,
    });
  }

  const allBarbers: BarberRatingPublic[] = [];

  for (const branch of branches) {
    const branchId = branch._id.toString();

    for (const barber of barbers) {
      const assignedToBranch = barber.cabang.some(
        (assignedBranchId) => assignedBranchId.toString() === branchId,
      );

      if (!assignedToBranch) {
        continue;
      }

      const barberProfileId = barber._id.toString();
      const stats = ratingMap.get(`${branchId}:${barberProfileId}`);

      allBarbers.push({
        id: barberProfileId,
        userId: barber.userId ? barber.userId.toString() : null,
        nama: barber.nama,
        slug: barber.slug,
        foto: barber.foto ?? "",
        tingkat: barber.tingkat,
        pengalamanTahun: barber.pengalamanTahun ?? 0,
        deskripsi: barber.deskripsi ?? "",
        branchId,
        branchName: branch.nama,
        branchSlug: branch.slug,
        averageRating: stats?.averageRating ?? 0,
        totalRatings: stats?.totalRatings ?? 0,
      });
    }
  }

  const compareBarbers = (first: BarberRatingPublic, second: BarberRatingPublic): number => {
    return (
      second.averageRating - first.averageRating ||
      second.totalRatings - first.totalRatings ||
      first.nama.localeCompare(second.nama, "id")
    );
  };

  const topBarbersByBranch: BranchBarberRanking[] = branches.map((branch) => {
    const branchId = branch._id.toString();

    const rankedBarbers = allBarbers
      .filter(
        (barber) =>
          barber.branchId === branchId && barber.userId !== null && barber.totalRatings > 0,
      )
      .sort(compareBarbers)
      .slice(0, 3);

    return {
      branchId,
      branchName: branch.nama,
      branchSlug: branch.slug,
      barbers: rankedBarbers,
    };
  });

  // Urutkan semua barber per cabang:
  // yang sudah memiliki ulasan tampil terlebih dahulu,
  // disusul barber yang belum memiliki ulasan.
  allBarbers.sort((first, second) => {
    const branchComparison = first.branchName.localeCompare(second.branchName, "id");

    if (branchComparison !== 0) {
      return branchComparison;
    }

    const firstHasRatings = first.totalRatings > 0;
    const secondHasRatings = second.totalRatings > 0;

    if (firstHasRatings !== secondHasRatings) {
      return firstHasRatings ? -1 : 1;
    }

    if (firstHasRatings && secondHasRatings) {
      return compareBarbers(first, second);
    }

    return first.nama.localeCompare(second.nama, "id");
  });

  return {
    allBarbers,
    topBarbersByBranch,
  };
}
