"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";

type HeroClientProps = {
  namaBisnis: string;
  deskripsi: string;
  bookingAktif: boolean;
};

const tombol =
  "group inline-flex h-14 items-center justify-center gap-2 rounded-full px-8 text-sm font-bold transition";

const keunggulan = [
  { judul: "2 cabang", isi: "Cisurupan dan Tarogong Kidul" },
  { judul: "Untuk semua", isi: "Pria, wanita, dan anak-anak" },
  { judul: "Lebih dari potong", isi: "Tersedia treatment rambut" },
];

const fotoCabang = [
  {
    nama: "Cisurupan",
    src: "/cabang/cisurupan.png",
    posisi: "object-center",
  },
  {
    nama: "Tarogong Kidul",
    src: "/cabang/tarogong-kidul.png",
    posisi: "object-[center_70%]",
  },
];

export function HeroClient({ namaBisnis, deskripsi, bookingAktif }: HeroClientProps) {
  const [{ aktif, sebelum }, setFoto] = useState({
    aktif: 0,
    sebelum: 0,
  });

  const kurangiGerak = useReducedMotion();

  const pilih = (i: number) => {
    setFoto((f) => (i === f.aktif ? f : { aktif: i, sebelum: f.aktif }));
  };

  useEffect(() => {
    const timer = setTimeout(
      () =>
        setFoto({
          aktif: (aktif + 1) % fotoCabang.length,
          sebelum: aktif,
        }),
      10_000,
    );

    return () => clearTimeout(timer);
  }, [aktif]);

  const muncul = (tunda: number) => ({
    initial: kurangiGerak ? (false as const) : { opacity: 0, y: 24 },
    animate: { opacity: 1, y: 0 },
    transition: {
      duration: 0.7,
      delay: tunda,
      ease: "easeOut" as const,
    },
  });

  return (
    <section
      id="atas"
      aria-labelledby="hero-heading"
      className="relative -mt-[74px] overflow-hidden bg-[#0e2a23] pt-[74px] text-[#f5f1e6]"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_75%_20%,rgba(201,162,63,0.18),transparent_55%)]"
      />

      <div className="relative mx-auto grid max-w-6xl items-center gap-14 px-5 py-12 sm:px-8 md:grid-cols-[1.2fr_0.8fr] md:py-20 lg:gap-20 lg:py-24">
        <motion.div {...muncul(0)} className="text-center md:text-left">
          <p className="flex items-center justify-center gap-3 text-sm font-medium text-[#e2c26a] md:justify-start">
            <span aria-hidden="true" className="h-px w-10 bg-[#c9a23f]" />
            {namaBisnis} · Garut
          </p>

          <h1
            id="hero-heading"
            className="mt-6 text-balance font-display text-[2.6rem] font-bold leading-[1.1] sm:text-6xl lg:text-7xl xl:text-8xl"
          >
            Rambut rapi.
            <span className="block text-[#d9b65a]">Tampil percaya diri.</span>
          </h1>

          <p className="mx-auto mt-6 max-w-md text-base leading-8 text-[#c6d3ce] md:mx-0 lg:text-lg">
            {deskripsi}
          </p>

          <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:justify-center md:justify-start">
            {bookingAktif ? (
              <Link
                href="#cabang"
                className={`${tombol} bg-[#c9a23f] text-[#10241e] hover:bg-[#ddb955]`}
              >
                Booking sekarang
                <ArrowUpRight
                  aria-hidden="true"
                  className="size-5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                />
              </Link>
            ) : (
              <span
                aria-disabled="true"
                className={`${tombol} cursor-not-allowed bg-gray-500/30 text-white/60`}
              >
                Booking sedang ditutup
              </span>
            )}

            <Link
              href="#layanan"
              className={`${tombol} border border-[#f5f1e6]/25 hover:bg-[#f5f1e6]/10`}
            >
              Lihat layanan dan harga
            </Link>
          </div>
        </motion.div>

        <motion.div
          {...muncul(0.15)}
          className="relative mx-auto aspect-[4/5] w-full max-w-sm overflow-hidden rounded-[2rem] bg-[#12352c] shadow-2xl shadow-[#000000]/40 ring-1 ring-[#c9a23f]/40 md:justify-self-end"
        >
          {fotoCabang.map((foto, i) => (
            <Image
              key={foto.src}
              src={foto.src}
              alt={`Suasana cabang ${foto.nama}`}
              aria-hidden={i !== aktif}
              fill
              loading="eager"
              sizes="(min-width: 768px) 384px, 100vw"
              className={`object-cover saturate-[0.8] ${foto.posisi} motion-reduce:transition-none ${
                i === aktif
                  ? "z-20 scale-105 opacity-100 [transition:opacity_1.8s_ease-in-out,scale_11s_linear]"
                  : i === sebelum
                    ? "z-10 scale-105 opacity-100"
                    : "z-0 scale-100 opacity-0"
              }`}
            />
          ))}

          <div className="pointer-events-none absolute inset-x-0 top-0 z-30 flex justify-center bg-gradient-to-b from-[#000000]/90 via-[#000000]/60 to-transparent pb-16 pt-6">
            <Image
              src="/logo/logo-mono-white.svg"
              alt={namaBisnis}
              width={600}
              height={526}
              priority
              className="h-auto w-32 sm:w-36"
            />
          </div>

          <div className="absolute inset-x-0 bottom-0 z-30 bg-gradient-to-t from-[#000000]/85 to-transparent px-5 pb-3 pt-16">
            <p className="font-display text-2xl font-bold text-white">{fotoCabang[aktif].nama}</p>

            <div className="mt-1 flex gap-2">
              {fotoCabang.map((foto, i) => (
                <button
                  key={foto.src}
                  type="button"
                  onClick={() => pilih(i)}
                  aria-label={`Lihat foto cabang ${foto.nama}`}
                  aria-pressed={i === aktif}
                  className="flex h-8 flex-1 items-center"
                >
                  <span className="block h-1 w-full overflow-hidden rounded-full bg-white/30">
                    {i === aktif && (
                      <motion.span
                        key={aktif}
                        initial={{
                          scaleX: kurangiGerak ? 1 : 0,
                        }}
                        animate={{ scaleX: 1 }}
                        transition={{
                          duration: kurangiGerak ? 0 : 10,
                          ease: "linear",
                        }}
                        className="block h-full origin-left bg-[#d9b65a]"
                      />
                    )}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </motion.div>
      </div>

      <dl className="relative mx-auto grid max-w-6xl divide-y divide-[#f5f1e6]/10 border-t border-[#f5f1e6]/10 px-5 sm:grid-cols-3 sm:divide-x sm:divide-y-0 sm:px-8">
        {keunggulan.map((item) => (
          <div key={item.judul} className="py-6 text-center sm:px-4">
            <dt className="font-display text-2xl font-bold text-[#d9b65a]">{item.judul}</dt>
            <dd className="mt-1 text-sm text-[#c6d3ce]">{item.isi}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
