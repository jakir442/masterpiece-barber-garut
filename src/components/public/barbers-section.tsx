"use client";

import Image from "next/image";
import { ArrowDownRight, Scissors, User } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";

import type { BarberPublic } from "./types";

type BarbersSectionProps = {
  barber: BarberPublic[];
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

export function BarbersSection({ barber }: BarbersSectionProps) {
  const shouldReduceMotion = useReducedMotion();

  const animationVariants = shouldReduceMotion
    ? {
        hidden: { opacity: 1, y: 0 },
        visible: { opacity: 1, y: 0 },
      }
    : itemVariants;

  return (
    <section
      id="barber"
      aria-labelledby="barbers-heading"
      className="overflow-hidden bg-permukaan-alternatif text-tinta"
    >
      <div className={containerClass}>
        {/* Section heading */}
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
                The People Behind the Craft
              </p>
            </div>

            <h2 id="barbers-heading" className={headingClass}>
              Kenali barber
              <span className="block text-redup">profesional kami.</span>
            </h2>

            <p className="mt-5 max-w-xl text-sm leading-7 text-redup sm:text-base">
              Setiap detail memiliki arti. Temukan barber berpengalaman yang siap membantu
              mewujudkan gaya rambut sesuai karakter dan kepribadianmu.
            </p>
          </div>

          <div className="hidden shrink-0 items-center gap-3 border-l border-garis pl-5 sm:flex">
            <Scissors className="size-5 text-aksen-gelap" />

            <div>
              <p className="font-display text-2xl font-bold">
                {String(barber.length).padStart(2, "0")}
              </p>

              <p className="text-xs text-redup">Professional barbers</p>
            </div>
          </div>
        </motion.div>

        {/* Barber cards */}
        {barber.length > 0 ? (
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.12 }}
            variants={shouldReduceMotion ? undefined : containerVariants}
            className="mt-10 grid grid-cols-1 gap-x-5 gap-y-10 sm:mt-14 sm:grid-cols-2 sm:gap-x-6 sm:gap-y-12 lg:grid-cols-3 lg:gap-x-8"
          >
            {barber.map((item, index) => (
              <motion.article
                key={item.id}
                variants={animationVariants}
                whileHover={shouldReduceMotion ? undefined : { y: -5 }}
                transition={{ duration: 0.3, ease: "easeOut" }}
                className="group min-w-0"
              >
                {/* Portrait */}
                <div className="relative isolate aspect-[4/5] overflow-hidden bg-abu">
                  {item.foto ? (
                    <Image
                      src={item.foto}
                      alt={`Foto barber ${item.nama}`}
                      fill
                      priority={index === 0}
                      sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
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

                  {/* Image overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-dasar/75 via-transparent to-dasar/5 opacity-70 transition-opacity duration-500 group-hover:opacity-90" />

                  {/* Barber level */}
                  <div className="absolute left-3 top-3 sm:left-4 sm:top-4">
                    <span className="inline-flex items-center gap-2 border border-terang/25 bg-dasar/75 px-3 py-2 text-[10px] font-bold uppercase tracking-[0.16em] text-terang backdrop-blur-md sm:text-xs">
                      <span className="size-1.5 rounded-full bg-aksen" />
                      {item.tingkat}
                    </span>
                  </div>

                  {/* Bottom image caption */}
                  <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4 sm:p-5">
                    <div className="min-w-0">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-terang/70 sm:text-xs">
                        Masterpiece Barber
                      </p>

                      <h3 className="mt-2 break-words font-display text-xl font-bold leading-tight text-terang sm:text-2xl">
                        {item.nama}
                      </h3>
                    </div>

                    <div className="flex size-9 shrink-0 items-center justify-center border border-terang/30 text-terang transition-colors duration-300 group-hover:border-aksen group-hover:bg-aksen group-hover:text-di-atas-aksen sm:size-10">
                      <ArrowDownRight aria-hidden="true" className="size-5" />
                    </div>
                  </div>
                </div>

                {/* Barber information */}
                <div className="border-b border-garis py-5 sm:py-6">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs font-medium text-redup sm:text-sm">
                      Pengalaman profesional
                    </p>

                    <p className="font-display text-sm font-bold sm:text-base">
                      {item.pengalamanTahun}{" "}
                      <span className="font-sans text-xs font-normal text-redup">tahun</span>
                    </p>
                  </div>

                  {item.deskripsi ? (
                    <p className="mt-4 line-clamp-3 text-sm leading-7 text-redup">
                      {item.deskripsi}
                    </p>
                  ) : (
                    <p className="mt-4 text-sm leading-7 text-redup">
                      Mengutamakan detail, kenyamanan, dan hasil potongan rambut yang sesuai dengan
                      gaya pilihanmu.
                    </p>
                  )}

                  <div className="mt-5 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-aksen-gelap">
                    <span className="h-px w-5 bg-aksen" />
                    Craftsmanship &amp; Style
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
            className="mt-10 border border-dashed border-garis px-5 py-14 text-center sm:mt-14 sm:py-20"
          >
            <div className="mx-auto flex size-14 items-center justify-center border border-garis bg-permukaan">
              <User aria-hidden="true" className="size-6 text-redup" strokeWidth={1.5} />
            </div>

            <h3 className="mt-5 font-display text-xl font-bold sm:text-2xl">
              Tim barber kami segera hadir
            </h3>

            <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-redup">
              Profil barber akan ditampilkan di sini setelah admin menambahkan data ke sistem.
            </p>
          </motion.div>
        )}

        {/* Mobile team count */}
        <div className="mt-8 flex items-center justify-between border-t border-garis pt-5 sm:hidden">
          <div className="flex items-center gap-2 text-sm text-redup">
            <Scissors className="size-4 text-aksen-gelap" />
            <span>Professional barbers</span>
          </div>

          <span className="font-display text-lg font-bold">
            {String(barber.length).padStart(2, "0")}
          </span>
        </div>
      </div>
    </section>
  );
}
