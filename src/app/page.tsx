import { Suspense } from "react";
import { connection } from "next/server";

import { connectDB } from "@/lib/db";
import Branch from "@/models/branch";
import Service from "@/models/service";
import Barber from "@/models/barber";

import Header from "@/components/public/header";
import { Hero } from "@/components/public/hero";
import { ServicesSection } from "@/components/public/services-section";
import { BarbersSection } from "@/components/public/barbers-section";
import { BranchesSection } from "@/components/public/branches-section";
import Footer from "@/components/public/footer";

import type { BranchPublic, ServicePublic, BarberPublic } from "@/components/public/types";

const SITE_URL = "https://masterpiece-barber-garut.vercel.app";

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
    alamat: item.alamat ?? "",
    jamOperasional: item.jamOperasional ?? "",
    whatsapp: item.whatsapp ?? "",
    deskripsi: item.deskripsi ?? "",
  }));

  const services: ServicePublic[] = serviceData.map((item) => ({
    id: item._id.toString(),
    nama: item.nama,
    kategori: item.kategori,
    durasiMenit: item.durasiMenit,
    harga: item.harga,
    deskripsi: item.deskripsi ?? "",
    images: (item.images ?? []).map((image) => ({
      url: image.url,
      publicId: image.publicId,
    })),
    image: item.image ?? "",
    targetGender: item.targetGender ?? "unisex",
    cabang: (item.cabang ?? []).map((branchId) => branchId.toString()),
    urutan: item.urutan ?? 0,
  }));

  const barbers: BarberPublic[] = barberData.map((item) => ({
    id: item._id.toString(),
    nama: item.nama,
    foto: item.foto ?? "",
    tingkat: item.tingkat,
    pengalamanTahun: item.pengalamanTahun,
    deskripsi: item.deskripsi ?? "",
  }));

  // Structured data SEO untuk setiap cabang aktif.
  const localBusinessSchema = {
    "@context": "https://schema.org",
    "@graph": branches.map((branch) => {
      const digits = branch.whatsapp.replace(/\D/g, "");

      const normalizedPhone = digits
        ? digits.startsWith("0")
          ? `+62${digits.slice(1)}`
          : digits.startsWith("62")
            ? `+${digits}`
            : `+${digits}`
        : undefined;

      const image = branch.foto
        ? branch.foto.startsWith("http://") || branch.foto.startsWith("https://")
          ? branch.foto
          : `${SITE_URL}${branch.foto.startsWith("/") ? "" : "/"}${branch.foto}`
        : undefined;

      return {
        "@type": "BarberShop",
        "@id": `${SITE_URL}/#cabang-${branch.slug}`,
        name: `Masterpiece Barber Studio - ${branch.nama}`,
        url: `${SITE_URL}/#cabang`,
        ...(normalizedPhone ? { telephone: normalizedPhone } : {}),
        ...(image ? { image } : {}),
        ...(branch.alamat
          ? {
              address: {
                "@type": "PostalAddress",
                streetAddress: branch.alamat,
                addressLocality: "Garut",
                addressRegion: "Jawa Barat",
                addressCountry: "ID",
              },
            }
          : {}),
        ...(branch.jamOperasional ? { openingHours: branch.jamOperasional } : {}),
      };
    }),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(localBusinessSchema).replace(/</g, "\\u003c"),
        }}
      />

      <Header />

      <main id="atas">
        <Hero />
        <div className="pole" aria-hidden="true" />
        {/* Layanan unggulan berdasarkan cabang */}
        <ServicesSection layanan={services} cabang={branches} />
        <BarbersSection barber={barbers} />
        <BranchesSection cabang={branches} />
      </main>
      <Footer />
    </>
  );
}
