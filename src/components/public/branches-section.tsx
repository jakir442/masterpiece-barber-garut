"use client";

import Image from "next/image";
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
  "inline-flex min-h-12 w-full items-center justify-center gap-3 bg-aksen px-5 py-3 text-sm font-bold text-di-atas-aksen transition-colors duration-300 hover:bg-aksen-gelap focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-aksen sm:w-auto";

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
              Temukan cabang Masterpiece Barber yang paling nyaman untukmu. Pilih lokasi, lihat
              informasi operasional, lalu lakukan reservasi langsung melalui WhatsApp.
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
            {cabang.map((branch, index) => (
              <motion.article
                key={branch.id}
                data-cabang={branch.slug}
                variants={animationVariants}
                whileHover={shouldReduceMotion ? undefined : { y: -5 }}
                transition={{ duration: 0.3, ease: "easeOut" }}
                className="group min-w-0 overflow-hidden border border-garis border-t-2 border-t-aksen bg-permukaan shadow-sm transition-shadow duration-500 hover:shadow-xl hover:shadow-dasar/5"
              >
                {/* Branch image */}
                <div className="relative isolate aspect-[16/10] overflow-hidden bg-abu sm:aspect-[16/9]">
                  {branch.foto ? (
                    <Image
                      src={branch.foto}
                      alt={`Interior cabang ${branch.nama}`}
                      fill
                      priority={index === 0}
                      sizes="(min-width: 1024px) 50vw, (min-width: 640px) 100vw, 100vw"
                      className="object-cover transition-transform duration-700 ease-out group-hover:scale-105 motion-reduce:transform-none"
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
                  <div className="absolute inset-0 bg-gradient-to-t from-dasar/80 via-dasar/10 to-dasar/5 opacity-80 transition-opacity duration-500 group-hover:opacity-95" />

                  {/* Image label */}
                  <div className="absolute left-4 top-4 sm:left-6 sm:top-6">
                    <span className="inline-flex items-center gap-2 border border-terang/25 bg-dasar/75 px-3 py-2 text-[10px] font-bold uppercase tracking-[0.16em] text-terang backdrop-blur-md sm:text-xs">
                      <span className="size-1.5 rounded-full bg-aksen" />
                      Masterpiece Barber Studio
                    </span>
                  </div>

                  {/* Branch name */}
                  <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-4 sm:p-6">
                    <div className="min-w-0">
                      <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-terang/70 sm:text-xs">
                        Branch Location {String(index + 1).padStart(2, "0")}
                      </p>

                      <h3 className="break-words font-display text-2xl font-bold leading-tight text-terang sm:text-3xl">
                        {branch.nama}
                      </h3>
                    </div>

                    <div className="flex size-10 shrink-0 items-center justify-center border border-terang/30 text-terang transition-colors duration-300 group-hover:border-aksen group-hover:bg-aksen group-hover:text-di-atas-aksen sm:size-12">
                      <ArrowUpRight aria-hidden="true" className="size-5 sm:size-6" />
                    </div>
                  </div>
                </div>

                {/* Branch details */}
                <div className="flex flex-1 flex-col p-5 sm:p-7">
                  {branch.deskripsi && (
                    <p className="text-sm leading-7 text-redup sm:text-base">{branch.deskripsi}</p>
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

                  {/* Booking action */}
                  <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-2 text-xs text-redup">
                      <Sparkles aria-hidden="true" className="size-4 shrink-0 text-aksen-gelap" />
                      <span>Reservasi langsung dengan cabang</span>
                    </div>

                    {branch.whatsapp ? (
                      <a
                        href={`https://wa.me/${branch.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(
                          `Halo, saya ingin booking di cabang ${branch.nama}.`,
                        )}`}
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
                      <span className="inline-flex min-h-12 items-center justify-center border border-garis px-4 text-sm text-redup">
                        WhatsApp belum tersedia
                      </span>
                    )}
                  </div>
                </div>
              </motion.article>
            ))}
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
          <p>Pilih lokasi yang sesuai sebelum menghubungi tim kami.</p>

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
