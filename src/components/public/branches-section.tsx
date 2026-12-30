"use client";

import Link from "next/link";
import { ArrowUpRight, Clock3, MapPin, Scissors, Sparkles } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";

import type { BranchPublic } from "./types";

type BranchesSectionProps = {
  cabang: BranchPublic[];
};

const containerClass = "mx-auto w-full max-w-6xl px-5 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-28";

const headingClass = "font-display text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl";

const branchContainerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.16,
    },
  },
};

const branchItemVariants = {
  hidden: {
    opacity: 0,
    y: 28,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.65,
      ease: [0.22, 1, 0.36, 1] as const,
    },
  },
};

const bookingButtonClass =
  "relative z-30 inline-flex min-h-12 w-full items-center justify-center gap-3 bg-aksen px-5 py-3 text-sm font-bold text-di-atas-aksen transition-colors duration-300 hover:bg-aksen-gelap focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-aksen sm:w-auto";

const detailButtonClass =
  "relative z-30 inline-flex min-h-12 w-full items-center justify-center gap-3 border border-garis px-5 py-3 text-sm font-bold text-tinta transition-colors duration-300 hover:border-aksen hover:bg-permukaan-alternatif focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-aksen sm:w-auto";

/**
 * Foto lokal digunakan sebagai identitas visual setiap cabang.
 * Foto dari database menjadi fallback untuk slug lainnya.
 */
function getBranchPhoto(branch: BranchPublic): string {
  if (branch.slug === "cabang-1") {
    return "/cabang/cisurupan.png";
  }

  if (branch.slug === "cabang-2") {
    return "/cabang/tarogong-kidul.png";
  }

  return branch.foto || "";
}

function getBranchLocation(branch: BranchPublic): string {
  if (branch.slug === "cabang-1") {
    return "Cisurupan, Garut";
  }

  if (branch.slug === "cabang-2") {
    return "Tarogong Kidul, Garut";
  }

  return branch.alamat || "Lokasi Masterpiece Barber";
}

export function BranchesSection({ cabang }: BranchesSectionProps) {
  const shouldReduceMotion = useReducedMotion();

  const animationVariants = shouldReduceMotion
    ? {
        hidden: { opacity: 1, y: 0 },
        visible: { opacity: 1, y: 0 },
      }
    : branchItemVariants;

  return (
    <section
      id="cabang"
      aria-labelledby="branches-heading"
      className="relative overflow-hidden bg-terang text-tinta"
    >
      {/* Decorative background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-32 top-20 size-80 rounded-full border border-aksen/10 sm:size-112"
      />

      <div className={containerClass}>
        {/* Section heading */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.3 }}
          variants={animationVariants}
          className="flex flex-col gap-7 sm:flex-row sm:items-end sm:justify-between"
        >
          <div className="max-w-2xl">
            <div className="mb-4 flex items-center gap-3">
              <span className="h-px w-8 bg-aksen" />

              <p className="text-xs font-bold uppercase tracking-[0.24em] text-redup sm:text-sm">
                Find Your Nearest Location
              </p>
            </div>

            <h2 id="branches-heading" className={headingClass}>
              Satu standar.
              <span className="block text-redup">Dua lokasi pilihan.</span>
            </h2>

            <p className="mt-5 max-w-xl text-sm leading-7 text-redup sm:text-base">
              Temukan cabang Masterpiece Barber yang paling nyaman untukmu. Pilih lokasi untuk
              melihat informasi operasional, daftar layanan, harga, dan melakukan reservasi langsung
              melalui WhatsApp.
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-3 border-l border-garis pl-5">
            <div className="flex size-11 items-center justify-center border border-aksen/40 bg-permukaan-alternatif">
              <MapPin aria-hidden="true" className="size-5 text-aksen-gelap" strokeWidth={1.5} />
            </div>

            <div>
              <p className="font-display text-2xl font-bold">
                {String(cabang.length).padStart(2, "0")}
              </p>
              <p className="text-xs text-redup">Lokasi tersedia</p>
            </div>
          </div>
        </motion.div>

        {/* Branch cards */}
        {cabang.length > 0 ? (
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.12 }}
            variants={shouldReduceMotion ? undefined : branchContainerVariants}
            className="mt-10 grid grid-cols-1 gap-7 sm:mt-14 lg:grid-cols-2 lg:gap-8"
          >
            {cabang.map((branch, index) => {
              const branchUrl = `/cabang/${branch.slug}`;
              const branchPhoto = getBranchPhoto(branch);
              const whatsappNumber = (branch.whatsapp || "").replace(/\D/g, "");

              const normalizedWhatsapp = whatsappNumber
                ? whatsappNumber.startsWith("0")
                  ? `62${whatsappNumber.slice(1)}`
                  : whatsappNumber.startsWith("62")
                    ? whatsappNumber
                    : whatsappNumber
                : "";

              const whatsappUrl = normalizedWhatsapp
                ? `https://wa.me/${normalizedWhatsapp}?text=${encodeURIComponent(
                    `Halo, saya ingin booking di cabang ${branch.nama}.`,
                  )}`
                : "";

              return (
                <motion.article
                  key={branch.id}
                  data-cabang={branch.slug}
                  variants={animationVariants}
                  whileHover={shouldReduceMotion ? undefined : { y: -5 }}
                  transition={{
                    duration: 0.3,
                    ease: "easeOut",
                  }}
                  className="group relative isolate flex min-w-0 flex-col overflow-hidden border border-garis border-t-2 border-t-aksen bg-permukaan shadow-sm transition-shadow duration-500 hover:shadow-xl hover:shadow-dasar/5"
                >
                  {/* Whole-card navigation layer */}
                  <Link
                    href={branchUrl}
                    aria-label={`Lihat detail cabang ${branch.nama}`}
                    className="absolute inset-0 z-10 cursor-pointer focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-aksen"
                  >
                    <span className="sr-only">Lihat detail cabang {branch.nama}</span>
                  </Link>

                  {/* Branch identity photo */}
                  <div className="relative z-20 isolate aspect-[16/10] overflow-hidden bg-abu sm:aspect-[16/9]">
                    {branchPhoto ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={branchPhoto}
                        alt={`Suasana interior ${branch.nama}`}
                        loading={index === 0 ? "eager" : "lazy"}
                        fetchPriority={index === 0 ? "high" : "auto"}
                        className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105 motion-reduce:transform-none"
                      />
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center bg-permukaan-alternatif">
                        <div className="flex size-20 items-center justify-center border border-aksen/30 bg-permukaan sm:size-24">
                          <Scissors
                            aria-hidden="true"
                            className="size-9 text-aksen-gelap sm:size-11"
                            strokeWidth={1}
                          />
                        </div>
                      </div>
                    )}

                    {/* Image overlay */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-dasar/85 via-dasar/15 to-dasar/10 opacity-80 transition-opacity duration-500 group-hover:opacity-95"
                    />

                    {/* Brand label */}
                    <div className="pointer-events-none absolute left-4 top-4 sm:left-6 sm:top-6">
                      <span className="inline-flex items-center gap-2 border border-terang/25 bg-dasar/75 px-3 py-2 text-[10px] font-bold uppercase tracking-[0.16em] text-terang backdrop-blur-md sm:text-xs">
                        <span className="size-1.5 rounded-full bg-aksen" />
                        Masterpiece Barber Studio
                      </span>
                    </div>

                    {/* Branch identity */}
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-4 sm:p-6">
                      <div className="min-w-0">
                        <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-terang/75 sm:text-xs">
                          Branch Location {String(index + 1).padStart(2, "0")}
                        </p>

                        <h3 className="break-words font-display text-2xl font-bold leading-tight text-terang sm:text-3xl">
                          {branch.nama}
                        </h3>

                        <p className="mt-2 flex items-center gap-2 text-xs text-terang/80 sm:text-sm">
                          <MapPin aria-hidden="true" className="size-3.5 shrink-0 text-aksen" />
                          {getBranchLocation(branch)}
                        </p>
                      </div>

                      <div className="flex size-10 shrink-0 items-center justify-center border border-terang/40 text-terang transition-colors duration-300 group-hover:border-aksen group-hover:bg-aksen group-hover:text-di-atas-aksen sm:size-12">
                        <ArrowUpRight aria-hidden="true" className="size-5 sm:size-6" />
                      </div>
                    </div>
                  </div>

                  {/* Branch details */}
                  <div className="relative z-20 flex flex-1 flex-col p-5 sm:p-7">
                    {branch.deskripsi && (
                      <p className="text-sm leading-7 text-redup sm:text-base">
                        {branch.deskripsi}
                      </p>
                    )}

                    <div className="mt-5 space-y-4 border-y border-garis py-5">
                      {/* Address */}
                      <div className="flex items-start gap-3">
                        <div className="flex size-9 shrink-0 items-center justify-center border border-garis bg-permukaan-alternatif">
                          <MapPin aria-hidden="true" className="size-4 text-aksen-gelap" />
                        </div>

                        <div className="min-w-0 pt-0.5">
                          <p className="text-xs font-bold uppercase tracking-[0.12em] text-redup">
                            Alamat
                          </p>

                          <p className="mt-1 break-words text-sm leading-6 text-tinta">
                            {branch.alamat || "Informasi alamat belum tersedia."}
                          </p>
                        </div>
                      </div>

                      {/* Operating hours */}
                      <div className="flex items-start gap-3">
                        <div className="flex size-9 shrink-0 items-center justify-center border border-garis bg-permukaan-alternatif">
                          <Clock3 aria-hidden="true" className="size-4 text-aksen-gelap" />
                        </div>

                        <div className="min-w-0 pt-0.5">
                          <p className="text-xs font-bold uppercase tracking-[0.12em] text-redup">
                            Jam operasional
                          </p>

                          <p className="mt-1 text-sm leading-6 text-tinta">
                            {branch.jamOperasional || "Informasi jam operasional belum tersedia."}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="mt-5 flex flex-1 flex-col justify-end gap-4">
                      <div className="flex items-center gap-2 text-xs text-redup">
                        <Sparkles aria-hidden="true" className="size-4 shrink-0 text-aksen-gelap" />
                        <span>Lihat layanan dan reservasi cabang</span>
                      </div>

                      <div className="relative z-30 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                        <Link
                          href={branchUrl}
                          aria-label={`Lihat layanan dan detail ${branch.nama}`}
                          className={detailButtonClass}
                        >
                          Lihat layanan
                          <ArrowUpRight
                            aria-hidden="true"
                            className="size-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                          />
                        </Link>

                        {whatsappUrl ? (
                          <a
                            href={whatsappUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`Booking melalui WhatsApp cabang ${branch.nama}`}
                            className={bookingButtonClass}
                          >
                            Booking via WhatsApp
                            <ArrowUpRight
                              aria-hidden="true"
                              className="size-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                            />
                          </a>
                        ) : (
                          <span className="relative z-30 inline-flex min-h-12 items-center justify-center border border-garis px-4 text-sm text-redup">
                            WhatsApp belum tersedia
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </motion.div>
        ) : (
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={animationVariants}
            className="mt-10 border border-dashed border-garis bg-permukaan px-5 py-14 text-center sm:mt-14 sm:py-20"
          >
            <div className="mx-auto flex size-14 items-center justify-center border border-garis bg-permukaan-alternatif">
              <MapPin aria-hidden="true" className="size-6 text-redup" strokeWidth={1.5} />
            </div>

            <h3 className="mt-5 font-display text-xl font-bold sm:text-2xl">
              Informasi cabang segera hadir
            </h3>

            <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-redup">
              Daftar lokasi akan ditampilkan di sini setelah admin menambahkan data cabang ke
              sistem.
            </p>
          </motion.div>
        )}

        {/* Bottom note */}
        <div className="mt-8 flex flex-col gap-3 border-t border-garis pt-5 text-xs leading-6 text-redup sm:flex-row sm:items-center sm:justify-between">
          <p>Pilih lokasi untuk melihat daftar layanan yang tersedia di cabang tersebut.</p>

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
