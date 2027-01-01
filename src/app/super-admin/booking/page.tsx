import type { Metadata } from "next";

import { connectDB } from "@/lib/db";
import { requireSuperAdmin } from "@/lib/authorization";
import Booking from "@/models/booking";
import Branch from "@/models/branch";
import BookingsManagement from "@/components/super-admin/bookings-management";

export const metadata: Metadata = {
  title: "Manajemen Booking | Masterpiece Barber",
  description: "Kelola booking pelanggan dari seluruh cabang Masterpiece Barber.",
};

export const instant = false;

export default async function BookingPage() {
  await requireSuperAdmin();
  await connectDB();

  const [bookings, branches] = await Promise.all([
    Booking.find({})
      .populate("branchId", "nama slug")
      .sort({ tanggal: -1, jam: -1, createdAt: -1 })
      .lean(),

    Branch.find({}).select("_id nama slug aktif").sort({ urutan: 1, nama: 1 }).lean(),
  ]);

  const initialBookings = JSON.parse(JSON.stringify(bookings));
  const initialBranches = JSON.parse(JSON.stringify(branches));

  return <BookingsManagement initialBookings={initialBookings} initialBranches={initialBranches} />;
}
