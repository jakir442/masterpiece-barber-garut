import { Suspense } from "react";
import { connection } from "next/server";

import { connectDB } from "@/lib/db";
import Branch from "@/models/branch";
import Service from "@/models/service";
import Barber from "@/models/barber";

import { Header } from "@/components/public/header";
import { Hero } from "@/components/public/hero";
import { ServicesSection } from "@/components/public/services-section";
import { BarbersSection } from "@/components/public/barbers-section";
import { BranchesSection } from "@/components/public/branches-section";
import { Footer } from "@/components/public/footer";

import type { BranchPublic, ServicePublic, BarberPublic } from "@/components/public/types";

export default function Home() {
  return (
    <Suspense fallback={<HomeLoading />}>
      <HomeContent />
    </Suspense>
  );
}

function HomeLoading() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-dasar text-terang">
      <div className="text-center">
        <div
          aria-hidden="true"
          className="mx-auto size-8 animate-spin rounded-full border-2 border-aksen/30 border-t-aksen motion-reduce:animate-none"
        />

        <p className="mt-4 text-sm text-silver">Memuat Masterpiece Barber...</p>
      </div>
    </main>
  );
}

async function HomeContent() {
  // Render halaman ini pada waktu request, bukan prerender statis.
  await connection();

  await connectDB();

  const [branchData, serviceData, barberData] = await Promise.all([
    Branch.find({ aktif: true }).sort({ urutan: 1, nama: 1 }).lean(),

    Service.find({ aktif: true }).sort({ urutan: 1, nama: 1 }).lean(),

    Barber.find({ aktif: true }).sort({ urutan: 1, nama: 1 }).lean(),
  ]);

  const branches: BranchPublic[] = branchData.map((item) => ({
    id: item._id.toString(),
    nama: item.nama,
    slug: item.slug,
    foto: item.foto ?? "",
    alamat: item.alamat,
    jamOperasional: item.jamOperasional,
    whatsapp: item.whatsapp,
    deskripsi: item.deskripsi ?? "",
  }));

  const services: ServicePublic[] = serviceData.map((item) => ({
    id: item._id.toString(),
    nama: item.nama,
    kategori: item.kategori,
    durasiMenit: item.durasiMenit,
    harga: item.harga,
    deskripsi: item.deskripsi ?? "",
  }));

  const barbers: BarberPublic[] = barberData.map((item) => ({
    id: item._id.toString(),
    nama: item.nama,
    foto: item.foto ?? "",
    tingkat: item.tingkat,
    pengalamanTahun: item.pengalamanTahun,
    deskripsi: item.deskripsi ?? "",
  }));

  return (
    <>
      <Header />

      <main id="atas">
        <Hero />
        <div className="pole" aria-hidden="true" />
        <ServicesSection layanan={services} />
        <BarbersSection barber={barbers} />
        <BranchesSection cabang={branches} />
      </main>

      <Footer />
    </>
  );
}
