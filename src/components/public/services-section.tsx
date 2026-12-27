"use client";

import { ArrowRight, ArrowUpRight, Clock3, MapPin, Scissors, Sparkles } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import Link from "next/link";

import type { BranchPublic, ServicePublic } from "./types";

type ServicesSectionProps = {
  layanan: ServicePublic[];
  cabang: BranchPublic[];
};

const containerClass = "mx-auto w-full max-w-7xl px-5 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-28";

const branchConfig = [
  {
    slug: "cabang-1",
    name: "Cisurupan",
    fullName: "Masterpiece Barber Cisurupan",
    eyebrow: "The Classic Experience",
    description:
      "Ketelitian, kenyamanan, dan gaya klasik modern untuk penampilan yang selalu berkarakter.",
    number: "01",
  },
  {
    slug: "cabang-2",
    name: "Tarogong Kidul",
    fullName: "Masterpiece Barber Tarogong Kidul",
    eyebrow: "The Modern Experience",
    description:
      "Eksplorasi gaya modern dengan sentuhan profesional untuk penampilan yang lebih percaya diri.",
    number: "02",
  },
] as const;

const formatRupiah = (price: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(price);

const getServiceImage = (service: ServicePublic): string => {
  const galleryImage = service.images?.find(
    (item) => typeof item?.url === "string" && item.url.trim().length > 0,
  )?.url;

  const legacyImage = typeof service.image === "string" ? service.image.trim() : "";

  return galleryImage || legacyImage || "";
};

const getGenderLabel = (gender?: string): string => {
  switch (gender) {
    case "male":
      return "Pria";
    case "female":
      return "Wanita";
    case "unisex":
      return "Unisex";
    default:
      return "";
  }
};

const cardVariants = {
  hidden: {
    opacity: 0,
    y: 24,
  },
  visible: (index: number) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.55,
      delay: index * 0.09,
      ease: [0.22, 1, 0.36, 1] as const,
    },
  }),
};

export function ServicesSection({ layanan, cabang }: ServicesSectionProps) {
  const shouldReduceMotion = useReducedMotion();

  // Hubungkan nama cabang dengan data cabang dari database.
  const availableBranches = branchConfig.map((config) => {
    const branchData = cabang.find((branch) => branch.slug === config.slug);

    return {
      ...config,
      id: branchData?.id ?? "",
      active: Boolean(branchData),
    };
  });

  // Setiap cabang mempunyai daftar unggulan sendiri.
  // Hanya urutan 1, 2, dan 3 yang ditampilkan pada halaman utama.
  const branchServices = availableBranches.map((branch) => {
    const featuredServices = layanan
      .filter(
        (service) =>
          branch.active &&
          service.cabang?.includes(branch.id) &&
          Number.isInteger(service.urutan) &&
          service.urutan >= 1 &&
          service.urutan <= 3,
      )
      .sort(
        (first, second) =>
          first.urutan - second.urutan || first.nama.localeCompare(second.nama, "id"),
      );

    return {
      branch,
      services: featuredServices,
    };
  });

  const totalFeatured = branchServices.reduce((total, item) => total + item.services.length, 0);

  return (
    <section
      id="layanan"
      aria-labelledby="services-heading"
      className="relative isolate overflow-hidden bg-terang text-tinta"
    >
      {/* Dekorasi latar */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-40 top-28 -z-10 size-80 rounded-full border border-aksen/15 sm:size-[34rem]"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-16 top-48 -z-10 size-56 rounded-full border border-aksen/10 sm:size-96"
      />

      <div className={containerClass}>
        {/* Heading utama */}
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{
            duration: shouldReduceMotion ? 0 : 0.65,
            ease: "easeOut",
          }}
          className="grid gap-8 lg:grid-cols-[1fr_auto] lg:items-end"
        >
          <div className="max-w-3xl">
            <div className="mb-5 flex items-center gap-3">
              <span className="h-px w-10 bg-aksen" />
              <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-redup sm:text-xs">
                The Masterpiece Experience
              </p>
            </div>

            <h2
              id="services-heading"
              className="font-display text-4xl font-bold leading-[1.08] tracking-tight sm:text-5xl lg:text-7xl"
            >
              Good style.
              <span className="block text-aksen">Great detail.</span>
            </h2>

            <p className="mt-5 max-w-xl text-sm leading-7 text-redup sm:mt-6 sm:text-base sm:leading-8">
              Temukan layanan pilihan dari setiap cabang Masterpiece Barber. Setiap cabang memiliki
              layanan unggulan yang dipilih berdasarkan pengaturan admin masing-masing.
            </p>
          </div>

          <div className="flex items-center gap-4 border-l-2 border-aksen pl-4 sm:pl-5 lg:mb-2">
            <div className="flex size-12 shrink-0 items-center justify-center border border-aksen/30 bg-permukaan">
              <Scissors aria-hidden="true" className="size-5 text-aksen-gelap" strokeWidth={1.4} />
            </div>

            <div>
              <p className="font-display text-lg font-bold">Crafted with precision</p>
              <p className="mt-1 text-xs leading-5 text-redup">Detail yang membuat perbedaan.</p>
            </div>
          </div>
        </motion.div>

        {/* Ringkasan */}
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{
            duration: shouldReduceMotion ? 0 : 0.5,
          }}
          className="mt-10 grid grid-cols-2 border-y border-garis sm:mt-14"
        >
          <div className="border-r border-garis py-5 pr-4 sm:py-6 sm:pr-8">
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-redup sm:text-xs">
              Cabang pilihan
            </p>
            <p className="mt-2 font-display text-3xl font-bold sm:text-4xl">02</p>
            <p className="mt-1 text-xs text-redup">Cisurupan &amp; Tarogong Kidul</p>
          </div>

          <div className="py-5 pl-4 sm:py-6 sm:pl-8">
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-redup sm:text-xs">
              Layanan unggulan
            </p>
            <p className="mt-2 font-display text-3xl font-bold sm:text-4xl">
              {String(totalFeatured).padStart(2, "0")}
            </p>
            <p className="mt-1 text-xs text-redup">Dari pengaturan masing-masing cabang</p>
          </div>
        </motion.div>

        {/* Daftar layanan per cabang */}
        <div className="mt-12 space-y-16 sm:mt-16 sm:space-y-20 lg:space-y-24">
          {branchServices.map(({ branch, services }, branchIndex) => (
            <motion.div
              key={branch.slug}
              initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.08 }}
              transition={{
                duration: shouldReduceMotion ? 0 : 0.55,
                ease: "easeOut",
              }}
            >
              {/* Header cabang */}
              <div className="relative overflow-hidden border border-garis bg-permukaan">
                <div className="absolute inset-y-0 left-0 w-1 bg-aksen" />

                <div className="grid gap-6 p-5 pl-7 sm:p-7 sm:pl-9 lg:grid-cols-[1fr_auto] lg:items-end lg:p-9 lg:pl-11">
                  <div>
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="font-display text-xs font-bold tracking-[0.18em] text-aksen-gelap">
                        BRANCH {branch.number}
                      </span>

                      <span className="h-px w-8 bg-aksen/60" />

                      <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-redup">
                        {branch.eyebrow}
                      </span>
                    </div>

                    <h3 className="mt-4 font-display text-2xl font-bold tracking-tight sm:text-3xl lg:text-4xl">
                      {branch.fullName}
                    </h3>

                    <p className="mt-3 max-w-2xl text-sm leading-7 text-redup">
                      {branch.description}
                    </p>
                  </div>

                  <Link
                    href={`/cabang/${branch.slug}`}
                    className="inline-flex min-h-11 items-center justify-between gap-4 border border-garis px-4 py-3 text-sm font-semibold transition-colors duration-200 hover:border-aksen hover:bg-aksen/[0.07] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-aksen lg:min-w-48"
                  >
                    <span>Lihat detail cabang</span>
                    <ArrowUpRight aria-hidden="true" className="size-4 shrink-0 text-aksen-gelap" />
                  </Link>
                </div>
              </div>

              {/* Label daftar */}
              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-b border-garis pb-4">
                <div className="flex items-center gap-3">
                  <span className="size-1.5 bg-aksen" />
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-redup sm:text-xs">
                    Layanan unggulan {branch.name}
                  </p>
                </div>

                <p className="text-xs text-redup">
                  {String(services.length).padStart(2, "0")} dari 03 pilihan
                </p>
              </div>

              {services.length > 0 ? (
                <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
                  {services.map((service, serviceIndex) => {
                    const image = getServiceImage(service);
                    const genderLabel = getGenderLabel(service.targetGender);

                    return (
                      <motion.article
                        key={`${branch.slug}-${service.id}`}
                        custom={serviceIndex}
                        variants={cardVariants}
                        initial={shouldReduceMotion ? false : "hidden"}
                        whileInView="visible"
                        viewport={{ once: true, amount: 0.1 }}
                        whileHover={shouldReduceMotion ? undefined : { y: -4 }}
                        className="group relative flex min-w-0 flex-col overflow-hidden border border-garis bg-permukaan transition-colors duration-300 hover:border-aksen/60"
                      >
                        {/* Gambar */}
                        <div className="relative aspect-[4/3] overflow-hidden bg-[#E8E4DC]">
                          <div
                            aria-hidden="true"
                            className="absolute inset-0 flex items-center justify-center bg-[#E8E4DC]"
                          >
                            <div className="flex size-20 items-center justify-center border border-aksen/40 bg-[#F7F4EE]">
                              <Scissors className="size-8 text-aksen-gelap" strokeWidth={1.2} />
                            </div>
                          </div>

                          {image ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              key={image}
                              src={image}
                              alt={`Foto layanan ${service.nama}`}
                              loading={branchIndex === 0 && serviceIndex === 0 ? "eager" : "lazy"}
                              decoding="async"
                              onError={(event) => {
                                event.currentTarget.style.display = "none";
                              }}
                              className="absolute inset-0 z-[1] size-full object-cover transition-transform duration-700 ease-out group-hover:scale-105 motion-reduce:transform-none"
                            />
                          ) : null}

                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 z-[2] bg-gradient-to-t from-dasar/80 via-dasar/5 to-dasar/10"
                          />

                          <div className="absolute left-4 top-4 z-[3] flex items-center gap-2 border border-white/30 bg-dasar/75 px-3 py-2 backdrop-blur-sm">
                            <span className="size-1.5 bg-aksen" />
                            <span className="text-[10px] font-bold tracking-[0.16em] text-white">
                              PILIHAN {String(service.urutan).padStart(2, "0")}
                            </span>
                          </div>

                          <div className="absolute bottom-4 left-4 right-4 z-[3] flex items-end justify-between gap-3">
                            <span className="max-w-[75%] truncate border border-white/30 bg-dasar/70 px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-white backdrop-blur-sm">
                              {service.kategori}
                            </span>

                            <div className="flex size-10 shrink-0 items-center justify-center border border-white/50 text-white transition-colors duration-300 group-hover:border-aksen group-hover:bg-aksen group-hover:text-dasar">
                              <ArrowUpRight aria-hidden="true" className="size-5" />
                            </div>
                          </div>
                        </div>

                        {/* Informasi layanan */}
                        <div className="flex flex-1 flex-col p-5 sm:p-6">
                          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-redup">
                            <span className="inline-flex items-center gap-1.5">
                              <Clock3 aria-hidden="true" className="size-3.5 text-aksen-gelap" />
                              {service.durasiMenit} menit
                            </span>

                            {genderLabel ? (
                              <span className="inline-flex items-center gap-1.5">
                                <Sparkles
                                  aria-hidden="true"
                                  className="size-3.5 text-aksen-gelap"
                                />
                                {genderLabel}
                              </span>
                            ) : null}
                          </div>

                          <h4 className="mt-4 font-display text-xl font-bold leading-tight tracking-tight transition-colors duration-300 group-hover:text-aksen-gelap sm:text-2xl">
                            {service.nama}
                          </h4>

                          <p className="mt-3 line-clamp-3 min-h-[4.5rem] text-sm leading-6 text-redup">
                            {service.deskripsi ||
                              "Perawatan profesional dengan perhatian pada detail untuk menunjang penampilanmu."}
                          </p>

                          <div className="mt-5 border-t border-garis pt-5">
                            <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-redup">
                              Harga layanan
                            </p>

                            <p className="mt-1 break-words font-display text-xl font-bold tracking-tight sm:text-2xl">
                              {formatRupiah(service.harga)}
                            </p>
                          </div>

                          <Link
                            href={`/cabang/${branch.slug}`}
                            aria-label={`Lihat detail ${service.nama} di ${branch.fullName}`}
                            className="mt-6 inline-flex min-h-11 items-center justify-between gap-3 border-t border-garis pt-4 text-sm font-bold transition-colors hover:text-aksen-gelap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-aksen"
                          >
                            <span>Lihat layanan di cabang</span>
                            <ArrowRight
                              aria-hidden="true"
                              className="size-4 shrink-0 transition-transform duration-200 group-hover:translate-x-1"
                            />
                          </Link>
                        </div>

                        <div
                          aria-hidden="true"
                          className="absolute inset-x-0 bottom-0 h-0.5 origin-left scale-x-0 bg-aksen transition-transform duration-500 group-hover:scale-x-100"
                        />
                      </motion.article>
                    );
                  })}
                </div>
              ) : (
                <div className="mt-5 border border-dashed border-garis bg-permukaan px-5 py-10 text-center sm:py-12">
                  <div className="mx-auto flex size-12 items-center justify-center border border-aksen/30 bg-aksen/[0.07]">
                    <Scissors aria-hidden="true" className="size-5 text-aksen-gelap" />
                  </div>

                  <h4 className="mt-4 font-display text-lg font-bold">
                    Layanan unggulan segera hadir
                  </h4>

                  <p className="mx-auto mt-2 max-w-lg text-sm leading-7 text-redup">
                    Belum ada layanan dengan nomor urut 1–3 yang aktif untuk cabang ini. Admin
                    cabang dapat mengatur urutan layanan melalui halaman admin.
                  </p>
                </div>
              )}

              {/* CTA katalog lengkap */}
              <div className="mt-6 flex flex-col gap-4 border border-aksen/25 bg-permukaan p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
                <div className="flex items-start gap-3">
                  <div className="flex size-10 shrink-0 items-center justify-center border border-aksen/30 bg-aksen/[0.07]">
                    <Sparkles aria-hidden="true" className="size-4 text-aksen-gelap" />
                  </div>

                  <div>
                    <p className="font-display text-base font-bold">Jelajahi katalog lengkap</p>
                    <p className="mt-1 text-xs leading-6 text-redup">
                      Temukan layanan lain, durasi, dan harga di cabang {branch.name}.
                    </p>
                  </div>
                </div>

                <Link
                  href={`/cabang/${branch.slug}`}
                  className="inline-flex min-h-11 shrink-0 items-center justify-between gap-4 bg-dasar px-4 py-3 text-sm font-bold text-white transition-colors duration-300 hover:bg-aksen hover:text-dasar focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-aksen sm:min-w-52"
                >
                  <span>Semua layanan {branch.name}</span>
                  <ArrowRight aria-hidden="true" className="size-4 shrink-0" />
                </Link>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Catatan bawah */}
        <div className="mt-12 flex flex-col gap-3 border-t border-garis pt-5 text-xs leading-6 text-redup sm:mt-16 sm:flex-row sm:items-center sm:justify-between">
          <p>Layanan unggulan diatur oleh admin masing-masing cabang.</p>

          <a
            href="#atas"
            className="inline-flex w-fit items-center gap-2 font-semibold text-tinta transition-colors hover:text-aksen-gelap"
          >
            Kembali ke atas
            <ArrowUpRight aria-hidden="true" className="size-4" />
          </a>
        </div>
      </div>
    </section>
  );
}
