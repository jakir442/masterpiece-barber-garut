"use client";

import { ArrowUpRight, Clock3, Scissors, Sparkles } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import type { ServicePublic } from "./types";

type ServicesSectionProps = {
  layanan: ServicePublic[];
};

const containerClass = "mx-auto max-w-6xl px-5 py-20 sm:px-6 sm:py-24 lg:px-8 lg:py-28";

const formatRupiah = (price: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(price);

export function ServicesSection({ layanan }: ServicesSectionProps) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <section
      id="layanan"
      aria-labelledby="services-heading"
      className="relative overflow-hidden bg-terang text-tinta"
    >
      {/* Background decoration */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-40 top-0 size-96 rounded-full bg-aksen/[0.07] blur-3xl"
      />

      <div className={`relative ${containerClass}`}>
        {/* Section heading */}
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{
            duration: shouldReduceMotion ? 0 : 0.6,
            ease: "easeOut",
          }}
          className="flex flex-col justify-between gap-8 md:flex-row md:items-end"
        >
          <div className="max-w-2xl">
            <div className="mb-5 flex items-center gap-3">
              <span className="h-px w-10 bg-aksen" />

              <p className="text-xs font-bold uppercase tracking-[0.22em] text-redup">
                Layanan profesional
              </p>

              <span className="text-xs font-semibold text-aksen">01 — 04</span>
            </div>

            <h2
              id="services-heading"
              className="font-display text-4xl font-bold leading-[1.1] tracking-tight sm:text-5xl lg:text-6xl"
            >
              Detail kecil,
              <span className="mt-2 block text-aksen">perbedaan besar.</span>
            </h2>

            <p className="mt-6 max-w-xl text-sm leading-7 text-redup sm:text-base sm:leading-8">
              Temukan layanan grooming yang sesuai dengan gaya dan kebutuhanmu. Setiap detail
              diperhatikan untuk memberikan hasil terbaik dan pengalaman yang nyaman.
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-4 border-l-2 border-aksen pl-5">
            <Scissors aria-hidden="true" className="size-8 text-aksen" strokeWidth={1.4} />

            <div>
              <p className="text-sm font-bold">Masterpiece Standard</p>
              <p className="mt-1 text-xs text-redup">Perawatan dengan perhatian pada detail</p>
            </div>
          </div>
        </motion.div>

        {/* Services list */}
        {layanan.length > 0 ? (
          <div className="mt-12 grid gap-4 sm:mt-16 sm:grid-cols-2 lg:gap-5">
            {layanan.map((service, index) => (
              <motion.article
                key={service.id}
                initial={shouldReduceMotion ? false : { opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  duration: shouldReduceMotion ? 0 : 0.5,
                  delay: shouldReduceMotion ? 0 : index * 0.08,
                  ease: "easeOut",
                }}
                className="group relative flex h-full flex-col border border-garis bg-permukaan p-6 transition-all duration-300 hover:-translate-y-1 hover:border-aksen/60 hover:shadow-[0_16px_40px_rgba(24,25,27,0.06)] sm:p-7 lg:p-8"
              >
                {/* Top row */}
                <div className="flex items-start justify-between gap-4">
                  <div className="flex size-12 shrink-0 items-center justify-center border border-aksen/30 bg-aksen/[0.07] transition-colors duration-300 group-hover:bg-aksen">
                    <Scissors
                      aria-hidden="true"
                      className="size-5 text-aksen transition-colors duration-300 group-hover:text-di-atas-aksen"
                      strokeWidth={1.6}
                    />
                  </div>

                  <span className="font-display text-sm font-semibold tracking-widest text-redup/60">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                </div>

                {/* Service details */}
                <div className="mt-7 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="border border-garis px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-redup">
                      {service.kategori}
                    </span>

                    <span className="inline-flex items-center gap-1.5 text-xs text-redup">
                      <Clock3 aria-hidden="true" className="size-3.5" />
                      {service.durasiMenit} menit
                    </span>
                  </div>

                  <h3 className="mt-4 font-display text-xl font-bold tracking-tight sm:text-2xl">
                    {service.nama}
                  </h3>

                  {service.deskripsi ? (
                    <p className="mt-3 text-sm leading-7 text-redup">{service.deskripsi}</p>
                  ) : (
                    <p className="mt-3 text-sm leading-7 text-redup">
                      Layanan profesional yang disesuaikan dengan kebutuhan dan gaya pilihanmu.
                    </p>
                  )}
                </div>

                {/* Price row */}
                <div className="mt-7 flex items-end justify-between gap-4 border-t border-garis pt-5">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-redup">
                      Mulai dari
                    </p>

                    <p className="mt-1 font-display text-xl font-bold tracking-tight sm:text-2xl">
                      {formatRupiah(service.harga)}
                    </p>
                  </div>

                  <div
                    aria-hidden="true"
                    className="mb-1 flex size-9 shrink-0 items-center justify-center border border-garis text-redup transition-all duration-300 group-hover:border-aksen group-hover:bg-aksen group-hover:text-di-atas-aksen"
                  >
                    <ArrowUpRight className="size-4" />
                  </div>
                </div>

                {/* Gold bottom accent */}
                <div className="absolute bottom-0 left-0 h-0.5 w-0 bg-aksen transition-all duration-500 group-hover:w-full" />
              </motion.article>
            ))}
          </div>
        ) : (
          <div className="mt-12 border border-dashed border-garis bg-permukaan/60 px-6 py-14 text-center sm:mt-16 sm:py-20">
            <div className="mx-auto flex size-14 items-center justify-center border border-aksen/30 bg-aksen/[0.07]">
              <Scissors aria-hidden="true" className="size-6 text-aksen" />
            </div>

            <h3 className="mt-5 font-display text-xl font-bold">Layanan sedang disiapkan</h3>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-redup">
              Daftar layanan dan harga akan tersedia di sini setelah dikelola oleh admin Masterpiece
              Barber.
            </p>
          </div>
        )}

        {/* Bottom note */}
        <div className="mt-8 flex flex-col gap-4 border-t border-garis pt-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <Sparkles aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-aksen" />

            <p className="max-w-xl text-xs leading-6 text-redup sm:text-sm">
              Harga dapat berbeda sesuai tingkat barber, cabang, dan kebutuhan layanan.
              Konfirmasikan detail sebelum melakukan pemesanan.
            </p>
          </div>

          <a
            href="#cabang"
            className="inline-flex shrink-0 items-center gap-2 text-sm font-bold transition-colors hover:text-aksen"
          >
            Lihat cabang
            <ArrowUpRight aria-hidden="true" className="size-4" />
          </a>
        </div>
      </div>
    </section>
  );
}
