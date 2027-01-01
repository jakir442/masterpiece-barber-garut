import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import { connection } from "next/server";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  Clock3,
  MapPin,
  Scissors,
  Sparkles,
  Star,
  UserRound,
} from "lucide-react";

import { connectDB } from "@/lib/db";
import { getPublicBarberRatings } from "@/lib/public-ratings";
import Branch from "@/models/branch";
import Service from "@/models/service";

import Header from "@/components/public/header";
import Footer from "@/components/public/footer";
import { BranchServices } from "@/components/public/branch-services";

export const metadata: Metadata = {
  title: "Detail Cabang | Masterpiece Barber Studio",
  description:
    "Jelajahi suasana cabang, layanan, barber profesional, dan rating Masterpiece Barber Studio.",
};

export const instant = false;

type BranchPageProps = {
  params: Promise<{ slug: string }>;
};

async function BranchPageContent({ params }: BranchPageProps) {
  await connection();

  const { slug } = await params;

  await connectDB();

  const branch = await Branch.findOne({
    slug,
    aktif: true,
  }).lean();

  if (!branch) {
    notFound();
  }

  const [serviceData, ratingData] = await Promise.all([
    Service.find({
      cabang: branch._id,
      aktif: true,
    })
      .sort({ urutan: 1, nama: 1 })
      .lean(),

    getPublicBarberRatings(),
  ]);

  const services = serviceData.map((service) => ({
    id: service._id.toString(),
    nama: service.nama,
    kategori: service.kategori,
    durasiMenit: service.durasiMenit,
    harga: service.harga,
    deskripsi: service.deskripsi ?? "",
    images: (service.images ?? []).map((image) => ({
      url: image.url,
      publicId: image.publicId,
    })),
    image: service.image ?? "",
    targetGender: service.targetGender ?? "unisex",
    cabang: (service.cabang ?? []).map((branchId) => branchId.toString()),
    urutan: service.urutan ?? 0,
  }));

  const branchId = branch._id.toString();

  // Barber dengan ulasan ditampilkan lebih dahulu,
  // diurutkan berdasarkan rating, jumlah ulasan, lalu nama.
  const branchBarbers = ratingData.allBarbers
    .filter((barber) => barber.branchId === branchId)
    .sort((first, second) => {
      const firstHasRatings = first.userId !== null && first.totalRatings > 0;
      const secondHasRatings = second.userId !== null && second.totalRatings > 0;

      if (firstHasRatings !== secondHasRatings) {
        return firstHasRatings ? -1 : 1;
      }

      if (firstHasRatings && secondHasRatings) {
        return (
          second.averageRating - first.averageRating ||
          second.totalRatings - first.totalRatings ||
          first.nama.localeCompare(second.nama, "id")
        );
      }

      return first.nama.localeCompare(second.nama, "id");
    });

  const barberRanks = new Map<string, number>();
  let nextRank = 1;

  for (const barber of branchBarbers) {
    if (barber.userId !== null && barber.totalRatings > 0) {
      barberRanks.set(barber.id, nextRank);
      nextRank += 1;
    }
  }

  const whatsapp = branch.whatsapp?.replace(/\D/g, "") ?? "";

  const whatsappMessage = encodeURIComponent(
    `Halo, saya ingin melakukan reservasi di ${branch.nama}.`,
  );

  const branchPhoto =
    slug === "cabang-1"
      ? "/cabang/cisurupan.png"
      : slug === "cabang-2"
        ? "/cabang/tarogong-kidul.png"
        : (branch.foto ?? "");

  return (
    <>
      <Header />

      <main className="overflow-hidden bg-[#F7F4EE] text-[#262626]">
        {/* Tombol kembali ke halaman utama */}
        <div className="mx-auto max-w-[1440px] px-5 pt-6 sm:px-8 sm:pt-8 lg:px-14">
          <Link
            href="/"
            className="group inline-flex min-h-11 items-center gap-2 border border-[#D6CFC3] bg-white/70 px-4 py-2.5 text-sm font-semibold text-[#262626] transition-all duration-300 hover:border-[#C9A23F] hover:bg-[#C9A23F]/10 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C9A23F]"
          >
            <ArrowLeft
              aria-hidden="true"
              className="size-4 transition-transform duration-300 group-hover:-translate-x-1"
            />
            Kembali ke Halaman Utama
          </Link>
        </div>

        {/* Hero */}
        <section className="relative">
          <div className="mx-auto max-w-[1440px] px-5 pb-12 pt-10 sm:px-8 sm:pb-16 sm:pt-14 lg:px-14 lg:pb-20 lg:pt-16">
            <div className="grid items-center gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14">
              <div className="relative z-10">
                <div className="inline-flex items-center gap-2 border border-[#C9A23F]/40 bg-[#C9A23F]/10 px-3 py-2">
                  <Sparkles aria-hidden="true" className="size-4 text-[#A68124]" />
                  <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#80631F] sm:text-xs">
                    Your Style, Our Craft
                  </span>
                </div>

                <p className="mt-7 text-xs font-semibold uppercase tracking-[0.24em] text-[#8A8175]">
                  Masterpiece Barber Studio
                </p>

                <h1 className="mt-4 max-w-2xl font-display text-4xl font-bold leading-[1.12] tracking-tight sm:text-5xl lg:text-6xl">
                  Temukan gaya terbaikmu
                  <span className="mt-1 block text-[#B18B2E]">di {branch.nama}.</span>
                </h1>

                <p className="mt-6 max-w-xl text-sm leading-7 text-[#70695F] sm:text-base sm:leading-8">
                  {branch.deskripsi ||
                    "Lebih dari sekadar potong rambut. Temukan pengalaman grooming yang nyaman, detail, dan sesuai dengan karakter gayamu."}
                </p>

                <div className="mt-8 flex flex-wrap gap-3">
                  <a
                    href="#layanan"
                    className="group inline-flex min-h-12 items-center justify-center gap-3 bg-[#262626] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#403A30]"
                  >
                    Jelajahi layanan
                    <ArrowDown
                      aria-hidden="true"
                      className="size-4 transition-transform group-hover:translate-y-1"
                    />
                  </a>

                  <a
                    href="#barber"
                    className="inline-flex min-h-12 items-center justify-center gap-2 border border-[#D6CFC3] bg-white/60 px-6 py-3 text-sm font-semibold text-[#262626] transition-colors hover:border-[#C9A23F] hover:bg-white"
                  >
                    Kenali barber
                    <ArrowRight aria-hidden="true" className="size-4" />
                  </a>

                  {whatsapp && (
                    <a
                      href={`https://wa.me/${whatsapp}?text=${whatsappMessage}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-12 items-center justify-center gap-2 border border-[#D6CFC3] bg-white/60 px-6 py-3 text-sm font-semibold text-[#262626] transition-colors hover:border-[#C9A23F] hover:bg-white"
                    >
                      Reservasi sekarang
                      <ArrowRight aria-hidden="true" className="size-4" />
                    </a>
                  )}
                </div>

                <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-[#DED7CB] pt-6">
                  <div className="flex items-center gap-3">
                    <span className="flex size-10 items-center justify-center rounded-full bg-[#EAE2D4]">
                      <Scissors aria-hidden="true" className="size-4 text-[#967322]" />
                    </span>
                    <div>
                      <p className="text-lg font-bold">{services.length}</p>
                      <p className="text-xs text-[#81796E]">Layanan tersedia</p>
                    </div>
                  </div>

                  <div className="hidden h-9 w-px bg-[#DED7CB] sm:block" />

                  <div className="flex items-center gap-3">
                    <span className="flex size-10 items-center justify-center rounded-full bg-[#EAE2D4]">
                      <UserRound aria-hidden="true" className="size-4 text-[#967322]" />
                    </span>
                    <div>
                      <p className="text-lg font-bold">{branchBarbers.length}</p>
                      <p className="text-xs text-[#81796E]">Barber aktif</p>
                    </div>
                  </div>

                  <div className="hidden h-9 w-px bg-[#DED7CB] sm:block" />

                  <div className="flex items-center gap-3">
                    <span className="flex size-10 items-center justify-center rounded-full bg-[#EAE2D4]">
                      <Clock3 aria-hidden="true" className="size-4 text-[#967322]" />
                    </span>
                    <div>
                      <p className="text-sm font-bold">Siap melayani</p>
                      <p className="text-xs text-[#81796E]">Lihat jam operasional</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Foto utama cabang */}
              <div className="relative">
                <div className="absolute -right-3 -top-3 h-28 w-28 border-r border-t border-[#C9A23F]/60 sm:-right-5 sm:-top-5 sm:h-40 sm:w-40" />

                <div className="relative aspect-[4/4.1] overflow-hidden bg-[#E6DED1] sm:aspect-[5/4]">
                  {branchPhoto ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={branchPhoto}
                      alt={`Suasana ${branch.nama}`}
                      className="absolute inset-0 h-full w-full object-cover"
                      fetchPriority="high"
                    />
                  ) : (
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-gradient-to-br from-[#EAE1D3] via-[#D9CCB9] to-[#B8A58B] p-8 text-center">
                      <Scissors
                        aria-hidden="true"
                        className="size-14 text-[#8E6C26]"
                        strokeWidth={1}
                      />
                      <p className="max-w-xs font-display text-2xl font-bold text-[#40382C]">
                        {branch.nama}
                      </p>
                      <p className="text-xs uppercase tracking-[0.2em] text-[#655A4A]">
                        Masterpiece Barber Studio
                      </p>
                    </div>
                  )}

                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent p-5 pt-20 sm:p-8 sm:pt-24">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#E8CD87] sm:text-xs">
                      Visit Our Studio
                    </p>
                    <p className="mt-2 font-display text-xl font-bold text-white sm:text-2xl">
                      {branch.nama}
                    </p>
                    <div className="mt-2 flex items-start gap-2 text-xs leading-5 text-white/80 sm:text-sm">
                      <MapPin aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
                      <span>{branch.alamat || "Informasi alamat segera tersedia"}</span>
                    </div>
                  </div>
                </div>

                <div className="absolute -bottom-4 -left-3 hidden border border-[#D8CDBB] bg-[#F7F4EE] px-5 py-4 shadow-sm sm:-left-5 sm:block">
                  <p className="font-display text-sm font-bold">Detail dalam setiap potongan.</p>
                  <p className="mt-1 text-xs text-[#81796E]">Crafted with precision.</p>
                </div>

                <div className="absolute -bottom-3 -right-3 h-20 w-20 border-b border-r border-[#C9A23F]/60 sm:-bottom-5 sm:-right-5 sm:h-32 sm:w-32" />
              </div>
            </div>
          </div>
        </section>

        {/* Informasi cabang */}
        <section className="border-y border-[#E4DDD2] bg-[#EEE8DE]">
          <div className="mx-auto grid max-w-[1440px] gap-0 px-5 sm:px-8 md:grid-cols-3 lg:px-14">
            <div className="flex items-start gap-4 border-b border-[#DCD3C6] py-6 md:border-b-0 md:border-r md:pr-6 lg:py-8">
              <span className="flex size-11 shrink-0 items-center justify-center bg-[#F8F5EF]">
                <MapPin aria-hidden="true" className="size-5 text-[#A68124]" />
              </span>
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#81796E]">
                  Lokasi cabang
                </p>
                <p className="mt-2 text-sm font-semibold leading-6">
                  {branch.alamat || "Alamat belum tersedia"}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4 border-b border-[#DCD3C6] py-6 md:border-b-0 md:border-r md:px-6 lg:py-8">
              <span className="flex size-11 shrink-0 items-center justify-center bg-[#F8F5EF]">
                <Clock3 aria-hidden="true" className="size-5 text-[#A68124]" />
              </span>
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#81796E]">
                  Jam operasional
                </p>
                <p className="mt-2 whitespace-pre-line text-sm font-semibold leading-6">
                  {branch.jamOperasional || "Jam operasional belum tersedia"}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4 py-6 md:pl-6 lg:py-8">
              <span className="flex size-11 shrink-0 items-center justify-center bg-[#F8F5EF]">
                <Scissors aria-hidden="true" className="size-5 text-[#A68124]" />
              </span>
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#81796E]">
                  Pilihan layanan
                </p>
                <p className="mt-2 text-sm font-semibold leading-6">
                  {services.length > 0
                    ? `${services.length} layanan tersedia di cabang ini`
                    : "Layanan akan segera tersedia"}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Daftar barber dan rating */}
        <section
          id="barber"
          className="scroll-mt-24 bg-[#F7F4EE] px-5 py-16 sm:px-8 sm:py-20 lg:px-14 lg:py-24"
        >
          <div className="mx-auto max-w-[1440px]">
            <div className="mx-auto max-w-2xl text-center">
              <div className="inline-flex items-center gap-2 border border-[#C9A23F]/40 bg-[#C9A23F]/10 px-3 py-2">
                <Scissors aria-hidden="true" className="size-4 text-[#A68124]" />
                <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#80631F] sm:text-xs">
                  Meet Our Barbers
                </span>
              </div>

              <h2 className="mt-5 font-display text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
                Barber profesional kami
              </h2>

              <p className="mt-4 text-sm leading-7 text-[#70695F] sm:text-base">
                Kenali barber yang bertugas di {branch.nama}. Rating dan ulasan ditampilkan
                berdasarkan penilaian pelanggan.
              </p>
            </div>

            {branchBarbers.length > 0 ? (
              <div className="relative mt-10 lg:mt-14">
                <p className="mb-4 text-xs text-[#81796E]">
                  Geser ke samping untuk melihat semua barber.
                </p>

                <div className="-mx-5 overflow-x-auto px-5 pb-5 sm:-mx-8 sm:px-8 lg:-mx-14 lg:px-14">
                  <div className="flex snap-x snap-mandatory gap-5">
                    {branchBarbers.map((barber) => {
                      const rank = barberRanks.get(barber.id);

                      return (
                        <article
                          key={barber.id}
                          className="group w-[82%] min-w-0 shrink-0 snap-start overflow-hidden border border-[#E2DACE] bg-white transition-all duration-300 hover:-translate-y-1 hover:border-[#C9A23F]/60 hover:shadow-xl hover:shadow-[#262626]/5 sm:w-[48%] lg:w-[calc(33.333%-14px)]"
                        >
                          <Link
                            href={`/barber/${barber.slug}?from=${encodeURIComponent(slug)}`}
                            aria-label={`Lihat detail barber ${barber.nama}`}
                            className="block h-full focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-[#C9A23F]"
                          >
                            <div className="relative aspect-[4/3] overflow-hidden bg-[#E9E4DB]">
                              {rank !== undefined && (
                                <div className="absolute left-4 top-4 z-10 flex items-center gap-2 bg-[#C9A23F] px-3 py-2 text-[#262626] shadow-md">
                                  <Star aria-hidden="true" className="size-4 fill-current" />
                                  <span className="text-xs font-extrabold uppercase tracking-wider">
                                    Ranking #{rank}
                                  </span>
                                </div>
                              )}

                              {barber.foto ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img
                                  src={barber.foto}
                                  alt={`Foto ${barber.nama}`}
                                  loading="lazy"
                                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                                />
                              ) : (
                                <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#E9E4DB] to-[#CEC5B7]">
                                  <UserRound
                                    aria-hidden="true"
                                    className="size-20 text-[#A69A87]"
                                    strokeWidth={1}
                                  />
                                </div>
                              )}

                              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent px-5 pb-5 pt-14">
                                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#E8CD87]">
                                  {barber.tingkat}
                                </p>
                                <h3 className="mt-1 font-display text-2xl font-bold text-white">
                                  {barber.nama}
                                </h3>
                              </div>
                            </div>

                            <div className="p-5 sm:p-6">
                              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EEE8DE] pb-4">
                                <div>
                                  <p className="text-xs text-[#81796E]">Pengalaman</p>
                                  <p className="mt-1 text-sm font-semibold">
                                    {barber.pengalamanTahun > 0
                                      ? `${barber.pengalamanTahun} tahun`
                                      : "Barber profesional"}
                                  </p>
                                </div>

                                <div className="text-right">
                                  <div className="flex items-center justify-end gap-1.5">
                                    <Star
                                      aria-hidden="true"
                                      className={`size-4 ${
                                        barber.totalRatings > 0
                                          ? "fill-[#C9A23F] text-[#C9A23F]"
                                          : "text-[#B8BDC4]"
                                      }`}
                                    />
                                    <span className="text-base font-bold">
                                      {barber.totalRatings > 0
                                        ? barber.averageRating.toFixed(1)
                                        : "—"}
                                    </span>
                                  </div>
                                  <p className="mt-1 text-xs text-[#81796E]">
                                    {barber.totalRatings > 0
                                      ? `${barber.totalRatings} ulasan`
                                      : "Belum ada ulasan"}
                                  </p>
                                </div>
                              </div>

                              {barber.totalRatings > 0 && (
                                <div
                                  className="mt-4 flex items-center gap-1"
                                  aria-label={`Rating ${barber.averageRating} dari 5 bintang`}
                                >
                                  {Array.from({ length: 5 }, (_, index) => (
                                    <Star
                                      key={index}
                                      aria-hidden="true"
                                      className={`size-4 ${
                                        index < Math.round(barber.averageRating)
                                          ? "fill-[#C9A23F] text-[#C9A23F]"
                                          : "text-[#D8D3C9]"
                                      }`}
                                    />
                                  ))}
                                  <span className="ml-2 text-xs text-[#81796E]">
                                    Rating pelanggan
                                  </span>
                                </div>
                              )}

                              <p className="mt-4 line-clamp-3 min-h-[4.5rem] text-sm leading-6 text-[#70695F]">
                                {barber.deskripsi ||
                                  "Siap membantu menemukan gaya rambut yang sesuai dengan karakter dan kebutuhanmu."}
                              </p>

                              <div className="mt-5 border-t border-[#EEE8DE] pt-4">
                                {barber.userId ? (
                                  <p className="flex items-start gap-2 text-xs leading-5 text-[#81796E]">
                                    <Star
                                      aria-hidden="true"
                                      className="mt-0.5 size-3.5 shrink-0 text-[#A68124]"
                                    />
                                    Rating dapat diberikan setelah booking selesai dan diverifikasi
                                    menggunakan kode booking serta nomor WhatsApp.
                                  </p>
                                ) : (
                                  <p className="text-xs leading-5 text-[#81796E]">
                                    Profil barber ini belum terhubung dengan akun karyawan, sehingga
                                    belum dapat menerima rating melalui sistem.
                                  </p>
                                )}
                              </div>
                            </div>
                          </Link>
                        </article>
                      );
                    })}
                  </div>
                </div>
              </div>
            ) : (
              <div className="mt-10 border border-dashed border-[#D8CDBB] bg-white/60 px-6 py-14 text-center">
                <UserRound
                  aria-hidden="true"
                  className="mx-auto size-12 text-[#B8AA95]"
                  strokeWidth={1.3}
                />
                <h3 className="mt-4 font-display text-xl font-bold">Barber belum tersedia</h3>
                <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#81796E]">
                  Informasi barber untuk cabang ini akan ditampilkan setelah profil barber
                  diaktifkan dan ditugaskan ke cabang terkait.
                </p>
              </div>
            )}
          </div>
        </section>

        {/* Daftar layanan */}
        <section
          id="layanan"
          className="scroll-mt-24 mx-auto max-w-[1440px] px-5 py-14 sm:px-8 sm:py-20 lg:px-14 lg:py-24"
        >
          <BranchServices services={services} />
        </section>

        {/* Reservasi penutup */}
        <section className="px-5 pb-14 sm:px-8 sm:pb-20 lg:px-14">
          <div className="relative mx-auto max-w-[1440px] overflow-hidden bg-[#292822] px-6 py-10 sm:px-10 sm:py-14 lg:px-16 lg:py-16">
            <div className="absolute -right-12 -top-16 size-64 rounded-full border border-[#C9A23F]/20 sm:-right-5 sm:size-80" />
            <div className="absolute -right-4 -top-8 size-48 rounded-full border border-[#C9A23F]/15 sm:size-64" />

            <div className="relative flex flex-col justify-between gap-8 md:flex-row md:items-center">
              <div className="max-w-2xl">
                <p className="text-xs font-bold uppercase tracking-[0.24em] text-[#D5B65E]">
                  Your Next Look Starts Here
                </p>
                <h2 className="mt-4 font-display text-3xl font-bold leading-tight text-[#F7F4EE] sm:text-4xl">
                  Saatnya tampil lebih percaya diri.
                </h2>
                <p className="mt-4 max-w-xl text-sm leading-7 text-[#D0C9BD]">
                  Temukan layanan yang sesuai dengan gayamu dan kunjungi {branch.nama} untuk
                  pengalaman grooming berikutnya.
                </p>
              </div>

              {whatsapp && (
                <a
                  href={`https://wa.me/${whatsapp}?text=${whatsappMessage}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-12 shrink-0 items-center justify-center gap-3 bg-[#C9A23F] px-6 py-3 text-sm font-bold text-[#262626] transition-colors hover:bg-[#D9B955]"
                >
                  Reservasi sekarang
                  <ArrowRight aria-hidden="true" className="size-4" />
                </a>
              )}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}

export default function BranchPage({ params }: BranchPageProps) {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-[#F7F4EE] px-6 text-[#262626]">
          <div className="text-center">
            <div className="mx-auto size-9 animate-spin rounded-full border-2 border-[#D8D0C3] border-t-[#C9A23F]" />
            <p className="mt-4 text-sm text-[#70695F]">Memuat informasi cabang...</p>
          </div>
        </main>
      }
    >
      <BranchPageContent params={params} />
    </Suspense>
  );
}
