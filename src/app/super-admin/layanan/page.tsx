import type { Metadata } from "next";

import { connectDB } from "@/lib/db";
import { requireSuperAdmin } from "@/lib/authorization";
import Branch from "@/models/branch";
import Service from "@/models/service";
import ServicesManagement from "@/components/super-admin/services-management";

export const metadata: Metadata = {
  title: "Manajemen Layanan | Masterpiece Barber",
  description: "Kelola layanan, harga, durasi, dan ketersediaan layanan Masterpiece Barber.",
};

export const instant = false;

export default async function LayananPage() {
  await requireSuperAdmin();
  await connectDB();

  const [services, branches] = await Promise.all([
    Service.find({}).populate("cabang", "nama slug").sort({ urutan: 1, nama: 1 }).lean(),
    Branch.find({}).select("_id nama slug aktif").sort({ urutan: 1, nama: 1 }).lean(),
  ]);

  return (
    <ServicesManagement
      initialServices={JSON.parse(JSON.stringify(services))}
      initialBranches={JSON.parse(JSON.stringify(branches))}
    />
  );
}
