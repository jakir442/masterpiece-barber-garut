"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type FormEvent, type KeyboardEvent } from "react";
import { ArrowLeft, ArrowRight, Eye, EyeOff, LockKeyhole, Mail } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";

const kotak =
  "flex h-14 items-center rounded-2xl border border-tinta/15 bg-terang px-4 transition focus-within:border-aksen focus-within:ring-4 focus-within:ring-aksen/15";
const isian =
  "ml-4 h-full min-w-0 flex-1 border-l border-tinta/15 bg-transparent pl-4 pr-2 text-base text-tinta outline-none [color-scheme:light] placeholder:text-tinta/45";

export default function LoginPage() {
  const [terlihat, setTerlihat] = useState(false);
  const [capsAktif, setCapsAktif] = useState(false);
  const [pesan, setPesan] = useState("");
  const kurangiGerak = useReducedMotion();

  const kirim = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    // Ganti dengan proses autentikasi pada tahap berikutnya.
    setPesan("Sistem login belum tersambung. Fitur ini dibuat pada tahap berikutnya.");
  };

  const cekCaps = (event: KeyboardEvent<HTMLInputElement>) =>
    setCapsAktif(event.getModifierState("CapsLock"));

  return (
    <main
      data-cabang="tarogong-kidul"
      className="grid min-h-dvh grid-rows-[auto_1fr] bg-[#eef1f0] text-tinta lg:grid-cols-[1.1fr_1fr] lg:grid-rows-1"
    >
      {/* Panel foto */}
      <aside className="relative flex min-h-52 flex-col justify-between overflow-hidden text-terang p-5 sm:min-h-64 sm:p-8 lg:p-12">
        <Image
          src="/cabang/tarogong-kidul.png"
          alt=""
          fill
          priority
          sizes="(min-width: 1024px) 55vw, 100vw"
          className="object-cover object-[center_65%] saturate-50"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-dasar/75 via-dasar/20 to-transparent"
        />

        <Link
          href="/"
          className="group relative inline-flex w-fit items-center gap-2 rounded-full border border-terang/30 bg-dasar/50 px-4 py-2.5 text-sm backdrop-blur-md transition-colors hover:bg-terang hover:text-tinta"
        >
          <ArrowLeft
            aria-hidden="true"
            className="size-4 transition-transform group-hover:-translate-x-1"
          />
          Kembali ke website
        </Link>

        <div className="relative hidden lg:block">
          <p className="max-w-md font-display text-5xl font-bold leading-tight xl:text-6xl">
            Setiap potongan adalah karya.
          </p>
          <p className="mt-4 text-silver">Cisurupan · Tarogong Kidul</p>
          <div aria-hidden="true" className="pole mt-8 w-32 rounded-full" />
        </div>
      </aside>

      {/* Panel formulir */}
      <section className="flex items-start justify-center px-5 pb-10 sm:px-8 lg:items-center lg:py-12">
        <motion.div
          initial={kurangiGerak ? false : { opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="relative -mt-8 w-full max-w-md rounded-3xl bg-terang p-6 shadow-xl shadow-tinta/10 sm:p-10 lg:mt-0"
        >
          <div className="text-center lg:text-left">
            <Image
              src="/logo/logo.png"
              alt="Masterpiece Barber Studio"
              width={220}
              height={223}
              priority
              className="mx-auto w-28 rounded-3xl bg-dasar p-2 lg:mx-0"
            />
            <h1 className="mt-7 font-display text-4xl font-bold">Selamat datang</h1>
            <p className="mt-2 text-redup">Masuk sebagai owner atau karyawan.</p>
          </div>

          <form onSubmit={kirim} className="mt-8 space-y-5">
            <div>
              <label htmlFor="email" className="mb-2 block text-sm font-medium">
                Email
              </label>
              <div className={kotak}>
                <Mail aria-hidden="true" className="size-5 shrink-0 text-aksen" />
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="username"
                  placeholder="nama@email.com"
                  required
                  className={isian}
                />
              </div>
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between gap-3">
                <label htmlFor="password" className="text-sm font-medium">
                  Kata sandi
                </label>
                <button
                  type="button"
                  onClick={() => setPesan("Lupa kata sandi? Hubungi owner untuk mengatur ulang.")}
                  className="text-sm font-semibold text-aksen hover:underline"
                >
                  Lupa kata sandi?
                </button>
              </div>
              <div className={kotak}>
                <LockKeyhole aria-hidden="true" className="size-5 shrink-0 text-aksen" />
                <input
                  id="password"
                  name="password"
                  type={terlihat ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="Masukkan kata sandi"
                  required
                  onKeyUp={cekCaps}
                  onBlur={() => setCapsAktif(false)}
                  className={isian}
                />
                <button
                  type="button"
                  onClick={() => setTerlihat((nilai) => !nilai)}
                  aria-label={terlihat ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
                  className="-mr-2 flex size-11 shrink-0 items-center justify-center rounded-xl text-redup hover:bg-tinta/5"
                >
                  {terlihat ? (
                    <EyeOff aria-hidden="true" className="size-5" />
                  ) : (
                    <Eye aria-hidden="true" className="size-5" />
                  )}
                </button>
              </div>
              {capsAktif && <p className="mt-2 text-sm text-peringatan">Caps Lock sedang aktif.</p>}
            </div>

            <button
              type="submit"
              className="group flex h-14 w-full items-center justify-center gap-3 rounded-2xl bg-aksen font-bold text-di-atas-aksen transition hover:bg-aksen-gelap active:scale-[0.98]"
            >
              Masuk ke dashboard
              <ArrowRight
                aria-hidden="true"
                className="size-5 transition-transform group-hover:translate-x-1"
              />
            </button>

            <p role="status" className="text-center text-sm text-redup">
              {pesan}
            </p>
          </form>

          <p className="mt-6 border-t border-tinta/10 pt-6 text-center text-xs text-redup">
            Khusus staf. © 2026 Masterpiece Barber Studio
          </p>
        </motion.div>
      </section>
    </main>
  );
}
