import { Suspense } from "react";
import { connection } from "next/server";

import { connectDB } from "@/lib/db";
import Branch from "@/models/branch";
import Service from "@/models/service";

import Header from "@/components/public/header";
import { Hero } from "@/components/public/hero";
import { ServicesSection } from "@/components/public/services-section";
import { BarbersSection } from "@/components/public/barbers-section";
import { BranchesSection } from "@/components/public/branches-section";
import Footer from "@/components/public/footer";

import type { BranchPublic, ServicePublic, ServiceImagePublic } from "@/components/public/types";
import { getPublicBarberRatings } from "@/lib/public-ratings";

const SITE_URL = "https://masterpiece-barber-garut.vercel.app";

type IdLike = {
  toString(): string;
};

type BranchQueryItem = {
  _id: IdLike;
  nama: string;
  slug: string;
  foto?: string | null;
  alamat?: string | null;
  jamOperasional?: string | null;
  whatsapp?: string | null;
  deskripsi?: string | null;
};

type ServiceQueryItem = {
  _id: IdLike;
  nama: string;
  slug: string;
  kategori: string;
  durasiMenit: number;
  harga: number;
  deskripsi?: string | null;
  images?: ServiceImagePublic[] | null;
  image?: string | null;
  targetGender?: "male" | "female" | "unisex";
  cabang?: IdLike[] | null;
  urutan?: number;
};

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

  const [branchData, serviceData, ratingData] = await Promise.all([
    Branch.find({ aktif: true }).sort({ urutan: 1, nama: 1 }).lean(),

    Service.find({ aktif: true }).sort({ urutan: 1, nama: 1 }).lean(),

    getPublicBarberRatings(),
  ]);

  const branches: BranchPublic[] = (branchData as unknown as BranchQueryItem[]).map(
    (item: BranchQueryItem) => ({
      id: item._id.toString(),
      nama: item.nama,
      slug: item.slug,
      foto: item.foto ?? "",
      alamat: item.alamat ?? "",
      jamOperasional: item.jamOperasional ?? "",
      whatsapp: item.whatsapp ?? "",
      deskripsi: item.deskripsi ?? "",
    }),
  );

  const services: ServicePublic[] = (serviceData as unknown as ServiceQueryItem[]).map(
    (item: ServiceQueryItem) => {
      const images: ServiceImagePublic[] = (item.images ?? []).map((image: ServiceImagePublic) => ({
        url: image.url,
        publicId: image.publicId,
      }));

      return {
        id: item._id.toString(),
        nama: item.nama,
        slug: item.slug,
        kategori: item.kategori,
        durasiMenit: item.durasiMenit,
        harga: item.harga,
        deskripsi: item.deskripsi ?? "",
        images,
        image: item.image ?? "",
        targetGender: item.targetGender ?? "unisex",
        cabang: (item.cabang ?? []).map((branchId: IdLike) => branchId.toString()),
        urutan: item.urutan ?? 0,
      };
    },
  );

  const topBarbersByBranch = ratingData.topBarbersByBranch;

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

        <ServicesSection layanan={services} cabang={branches} />

        <BarbersSection topBarbersByBranch={topBarbersByBranch} />

        <BranchesSection cabang={branches} />
      </main>

      <Footer />
    </>
  );
}
