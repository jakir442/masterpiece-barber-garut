import type { Metadata } from "next";

import { connectDB } from "@/lib/db";
import { requireSuperAdmin } from "@/lib/authorization";
import Booking from "@/models/booking";
import Branch from "@/models/branch";
import ReportsManagement from "@/components/super-admin/reports-management";

export const metadata: Metadata = {
  title: "Laporan Bisnis | Masterpiece Barber",
  description:
    "Laporan booking, estimasi pendapatan, dan performa seluruh cabang Masterpiece Barber.",
};

export const instant = false;

export default async function LaporanPage() {
  await requireSuperAdmin();
  await connectDB();

  const [bookings, branches] = await Promise.all([
    Booking.find({}).populate("branchId", "nama slug").sort({ tanggal: -1, createdAt: -1 }).lean(),

    Branch.find({}).select("_id nama slug aktif").sort({ urutan: 1, nama: 1 }).lean(),
  ]);

  return (
    <ReportsManagement
      initialBookings={JSON.parse(JSON.stringify(bookings))}
      initialBranches={JSON.parse(JSON.stringify(branches))}
    />
  );
}
