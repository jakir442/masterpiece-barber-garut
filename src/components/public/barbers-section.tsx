"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import {
  ArrowDownRight,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Scissors,
  Star,
  User,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";

import type { BarberPublic } from "./types";

type RankedBarber = BarberPublic & {
  branchId: string;
  branchName: string;
  branchSlug: string;
  averageRating: number;
  totalRatings: number;
};

type BranchBarberRanking = {
  branchId: string;
  branchName: string;
  branchSlug: string;
  barbers: RankedBarber[];
};

type BarbersSectionProps = {
  topBarbersByBranch: BranchBarberRanking[];
};

const containerClass = "mx-auto w-full max-w-6xl px-5 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-28";

const headingClass = "font-display text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl";

const containerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.12,
    },
  },
};

const itemVariants = {
  hidden: {
    opacity: 0,
    y: 24,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.6,
      ease: [0.22, 1, 0.36, 1] as const,
    },
  },
};

function RatingStars({ rating }: { rating: number }) {
  return (
    <div
      className="flex items-center gap-1"
      aria-label={`Rating ${rating.toFixed(1)} dari 5 bintang`}
    >
      {Array.from({ length: 5 }, (_, index) => (
        <Star
          key={index}
          aria-hidden="true"
          className={`size-4 ${
            index < Math.round(rating) ? "fill-aksen text-aksen" : "text-garis"
          }`}
        />
      ))}
    </div>
  );
}

export function BarbersSection({ topBarbersByBranch }: BarbersSectionProps) {
  const shouldReduceMotion = useReducedMotion();

  const animationVariants = shouldReduceMotion
    ? {
        hidden: { opacity: 1, y: 0 },
        visible: { opacity: 1, y: 0 },
      }
    : itemVariants;

  const ratedBranches = topBarbersByBranch.filter((branch) => branch.barbers.length > 0);

  const totalRankedBarbers = ratedBranches.reduce(
    (total, branch) => total + branch.barbers.length,
    0,
  );

  return (
    <section
      id="barber"
      aria-labelledby="barbers-heading"
      className="overflow-hidden bg-permukaan-alternatif text-tinta"
    >
      <div className={containerClass}>
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.3 }}
          variants={animationVariants}
          className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between"
        >
          <div className="max-w-2xl">
            <div className="mb-4 flex items-center gap-3">
              <span className="h-px w-8 bg-aksen" />
              <p className="text-xs font-bold uppercase tracking-[0.24em] text-redup sm:text-sm">
                The Best of Our Craft
              </p>
            </div>

            <h2 id="barbers-heading" className={headingClass}>
              Barber terbaik
              <span className="block text-redup">pilihan pelanggan.</span>
            </h2>

            <p className="mt-5 max-w-xl text-sm leading-7 text-redup sm:text-base">
              Kenali tiga barber dengan peringkat tertinggi di setiap cabang. Geser kartu ke samping
              untuk melihat seluruh peringkat yang tersedia, lalu kunjungi halaman cabang untuk
              mengenal barber lainnya.
            </p>
          </div>

          <div className="hidden shrink-0 items-center gap-3 border-l border-garis pl-5 sm:flex">
            <Scissors className="size-5 text-aksen-gelap" />
            <div>
              <p className="font-display text-2xl font-bold">
                {String(totalRankedBarbers).padStart(2, "0")}
              </p>
              <p className="text-xs text-redup">Barber dalam peringkat</p>
            </div>
          </div>
        </motion.div>

        {ratedBranches.length > 0 ? (
          <div className="mt-10 space-y-14 sm:mt-14 sm:space-y-20">
            {ratedBranches.map((branch) => (
              <BranchRankingSlider
                key={branch.branchId}
                branch={branch}
                shouldReduceMotion={shouldReduceMotion}
                animationVariants={animationVariants}
              />
            ))}
          </div>
        ) : (
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={animationVariants}
            className="mt-10 border border-dashed border-garis px-5 py-14 text-center sm:mt-14 sm:py-20"
          >
            <div className="mx-auto flex size-14 items-center justify-center border border-garis bg-permukaan">
              <Star aria-hidden="true" className="size-6 text-aksen-gelap" strokeWidth={1.5} />
            </div>

            <h3 className="mt-5 font-display text-xl font-bold sm:text-2xl">
              Peringkat barber segera hadir
            </h3>

            <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-redup">
              Peringkat akan muncul setelah pelanggan memberikan rating untuk booking yang telah
              selesai. Kamu tetap dapat mengenal barber melalui halaman masing-masing cabang.
            </p>
          </motion.div>
        )}

        <div className="mt-8 flex items-center justify-between border-t border-garis pt-5 sm:hidden">
          <div className="flex items-center gap-2 text-sm text-redup">
            <Scissors className="size-4 text-aksen-gelap" />
            <span>Barber dalam peringkat</span>
          </div>

          <span className="font-display text-lg font-bold">
            {String(totalRankedBarbers).padStart(2, "0")}
          </span>
        </div>
      </div>
    </section>
  );
}

type BranchRankingSliderProps = {
  branch: BranchBarberRanking;
  shouldReduceMotion: boolean | null;
  animationVariants:
    | typeof itemVariants
    | {
        hidden: { opacity: number; y: number };
        visible: { opacity: number; y: number };
      };
};

function BranchRankingSlider({
  branch,
  shouldReduceMotion,
  animationVariants,
}: BranchRankingSliderProps) {
  const sliderRef = useRef<HTMLDivElement>(null);

  function scrollSlider(direction: "left" | "right") {
    const slider = sliderRef.current;

    if (!slider) {
      return;
    }

    const firstCard = slider.querySelector<HTMLElement>("[data-barber-card]");

    const cardWidth = firstCard?.getBoundingClientRect().width ?? 300;
    const gap = 24;
    const distance = cardWidth + gap;

    slider.scrollBy({
      left: direction === "right" ? distance : -distance,
      behavior: shouldReduceMotion ? "auto" : "smooth",
    });
  }

  return (
    <section aria-labelledby={`ranking-${branch.branchId}`} className="min-w-0">
      <div className="flex flex-col gap-4 border-b border-garis pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-aksen-gelap">
            <MapPin aria-hidden="true" className="size-4" />
            Peringkat cabang
          </div>

          <h3
            id={`ranking-${branch.branchId}`}
            className="mt-2 font-display text-2xl font-bold sm:text-3xl"
          >
            {branch.branchName}
          </h3>

          <p className="mt-2 text-sm text-redup">Top 3 barber berdasarkan rating pelanggan.</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            href={`/cabang/${branch.branchSlug}`}
            className="inline-flex w-fit items-center gap-2 text-sm font-semibold transition-colors hover:text-aksen-gelap"
          >
            Lihat semua barber
            <ArrowDownRight aria-hidden="true" className="size-4" />
          </Link>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => scrollSlider("left")}
              aria-label={`Geser peringkat ${branch.branchName} ke kiri`}
              className="flex size-10 items-center justify-center border border-garis bg-permukaan transition-colors hover:border-aksen hover:bg-aksen hover:text-di-atas-aksen focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-aksen"
            >
              <ChevronLeft aria-hidden="true" className="size-5" />
            </button>

            <button
              type="button"
              onClick={() => scrollSlider("right")}
              aria-label={`Geser peringkat ${branch.branchName} ke kanan`}
              className="flex size-10 items-center justify-center border border-garis bg-permukaan transition-colors hover:border-aksen hover:bg-aksen hover:text-di-atas-aksen focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-aksen"
            >
              <ChevronRight aria-hidden="true" className="size-5" />
            </button>
          </div>
        </div>
      </div>

      <motion.div
        ref={sliderRef}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.12 }}
        variants={shouldReduceMotion ? undefined : containerVariants}
        className="mt-7 flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-smooth pb-5 sm:gap-6"
        style={{
          scrollbarWidth: "thin",
          scrollbarColor: "#B8BDC4 transparent",
        }}
      >
        {branch.barbers.slice(0, 3).map((item, index) => (
          <motion.article
            key={item.id}
            data-barber-card
            variants={animationVariants}
            whileHover={shouldReduceMotion ? undefined : { y: -5 }}
            transition={{
              duration: 0.3,
              ease: "easeOut",
            }}
            className="group w-[82%] min-w-0 shrink-0 snap-start sm:w-[calc(50%-12px)] lg:w-[calc(33.333%-16px)]"
          >
            <Link
              href={`/barber/${item.slug}`}
              aria-label={`Lihat profil ${item.nama}, barber ${item.branchName}`}
              className="block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-aksen"
            >
              <div className="relative isolate aspect-[4/5] overflow-hidden bg-abu">
                {item.foto ? (
                  <Image
                    src={item.foto}
                    alt={`Foto barber ${item.nama}`}
                    fill
                    priority={index === 0}
                    sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 82vw"
                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-105 motion-reduce:transform-none"
                  />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center bg-dasar/5">
                    <User
                      aria-hidden="true"
                      className="size-16 text-redup/60 sm:size-20"
                      strokeWidth={1}
                    />
                  </div>
                )}

                <div className="absolute inset-0 bg-gradient-to-t from-dasar/85 via-dasar/10 to-dasar/5 opacity-80 transition-opacity duration-500 group-hover:opacity-100" />

                <div className="absolute left-3 top-3 flex flex-wrap gap-2 sm:left-4 sm:top-4">
                  <span className="inline-flex items-center gap-2 border border-terang/25 bg-dasar/75 px-3 py-2 text-[10px] font-bold uppercase tracking-[0.16em] text-terang backdrop-blur-md sm:text-xs">
                    <span className="size-1.5 rounded-full bg-aksen" />
                    {item.tingkat}
                  </span>

                  <span className="inline-flex items-center gap-1.5 border border-aksen/60 bg-dasar/80 px-3 py-2 text-[10px] font-bold uppercase tracking-[0.12em] text-terang backdrop-blur-md sm:text-xs">
                    <Star aria-hidden="true" className="size-3.5 fill-aksen text-aksen" />
                    Peringkat {index + 1}
                  </span>
                </div>

                <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4 sm:p-5">
                  <div className="min-w-0">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-terang/70 sm:text-xs">
                      Masterpiece Barber
                    </p>

                    <h4 className="mt-2 break-words font-display text-xl font-bold leading-tight text-terang sm:text-2xl">
                      {item.nama}
                    </h4>

                    <p className="mt-2 text-xs text-terang/75">
                      {item.pengalamanTahun} tahun pengalaman
                    </p>
                  </div>

                  <div className="flex size-9 shrink-0 items-center justify-center border border-terang/30 text-terang transition-colors duration-300 group-hover:border-aksen group-hover:bg-aksen group-hover:text-di-atas-aksen sm:size-10">
                    <ArrowDownRight aria-hidden="true" className="size-5" />
                  </div>
                </div>
              </div>
            </Link>

            <div className="border-b border-garis py-5 sm:py-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <RatingStars rating={item.averageRating} />
                  <span className="font-display text-base font-bold">
                    {item.averageRating.toFixed(1)}
                  </span>
                </div>

                <span className="text-xs text-redup">{item.totalRatings} ulasan</span>
              </div>

              {item.deskripsi ? (
                <p className="mt-4 line-clamp-3 text-sm leading-7 text-redup">{item.deskripsi}</p>
              ) : (
                <p className="mt-4 text-sm leading-7 text-redup">
                  Mengutamakan detail, kenyamanan, dan hasil potongan yang sesuai dengan gaya
                  pilihanmu.
                </p>
              )}

              <div className="mt-5 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-aksen-gelap">
                <span className="h-px w-5 bg-aksen" />
                Pilihan pelanggan
              </div>
            </div>
          </motion.article>
        ))}
      </motion.div>
    </section>
  );
}
