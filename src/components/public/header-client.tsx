"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowUpRight, ShieldCheck } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

type HeaderClientProps = {
  namaBisnis: string;
};

const navigationLinks = [
  { label: "Beranda", href: "#atas" },
  { label: "Layanan", href: "#layanan" },
  { label: "Barber", href: "#barber" },
  { label: "Cabang", href: "#cabang" },
];

const adminLoginUrl = "/login";

export default function HeaderClient({ namaBisnis }: HeaderClientProps) {
  const [terbuka, setTerbuka] = useState(false);
  const kurangiGerak = useReducedMotion();
  const tutup = () => setTerbuka(false);

  useEffect(() => {
    if (!terbuka) return;

    const layarLebar = window.matchMedia("(min-width: 1024px)");
    const tekan = (event: KeyboardEvent) => {
      if (event.key === "Escape") setTerbuka(false);
    };
    const lebar = () => {
      if (layarLebar.matches) setTerbuka(false);
    };

    const overflowAwal = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    window.addEventListener("keydown", tekan);
    layarLebar.addEventListener("change", lebar);

    return () => {
      document.body.style.overflow = overflowAwal;
      window.removeEventListener("keydown", tekan);
      layarLebar.removeEventListener("change", lebar);
    };
  }, [terbuka]);

  const durasi = kurangiGerak ? 0 : 0.25;

  return (
    <header className="sticky top-0 z-50 px-3 pt-3 sm:px-5">
      <AnimatePresence>
        {terbuka && (
          <motion.div
            aria-hidden="true"
            onClick={tutup}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: durasi }}
            className="fixed inset-0 bg-[#10241e]/70 backdrop-blur-sm lg:hidden"
          />
        )}
      </AnimatePresence>

      <div className="relative mx-auto max-w-6xl">
        <nav
          aria-label="Navigasi utama"
          className="flex items-center justify-between gap-3 rounded-full border border-[#c9a23f]/40 bg-[#12352c]/95 p-2 text-[#ffffff] shadow-xl shadow-[#000000]/30 backdrop-blur-xl"
        >
          <Link
            href="#atas"
            onClick={tutup}
            aria-label={`${namaBisnis} - Beranda`}
            className="inline-flex min-w-0 items-center gap-3"
          >
            <span className="relative size-11 shrink-0 overflow-hidden rounded-full border border-[#c9a23f]/60 bg-[#10241e]">
              <Image
                src="/logo/icon.png"
                alt=""
                fill
                priority
                sizes="44px"
                className="object-contain p-0.5"
              />
            </span>

            <span className="min-w-0">
              <span className="block truncate font-display text-base font-bold leading-tight tracking-wider sm:text-lg">
                {namaBisnis}
              </span>
              <span className="block text-[10px] uppercase tracking-[0.25em] text-[#e2c26a]">
                Barber Studio
              </span>
            </span>
          </Link>

          {/* Menu desktop */}
          <div className="hidden items-center gap-1 lg:flex">
            {navigationLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="rounded-full px-4 py-2.5 text-sm font-medium text-[#e6eeea] transition-colors hover:bg-[#ffffff]/10 hover:text-[#e2c26a]"
              >
                {link.label}
              </Link>
            ))}
          </div>

          <Link
            href={adminLoginUrl}
            className="hidden h-11 items-center gap-2 rounded-full bg-[#c9a23f] px-5 text-sm font-bold text-[#10241e] transition-colors hover:bg-[#ddb955] lg:inline-flex"
          >
            <ShieldCheck aria-hidden="true" className="size-4" />
            Masuk Admin
          </Link>

          {/* Tombol menu HP */}
          <button
            type="button"
            aria-label={terbuka ? "Tutup menu" : "Buka menu"}
            aria-expanded={terbuka}
            aria-controls="mobile-navigation"
            onClick={() => setTerbuka((nilai) => !nilai)}
            className="relative size-11 shrink-0 rounded-full bg-[#c9a23f] text-[#10241e] transition-transform active:scale-90 lg:hidden"
          >
            <span
              aria-hidden="true"
              className={`absolute left-3 top-1/2 h-0.5 w-5 rounded-full bg-current transition-transform duration-300 motion-reduce:transition-none ${
                terbuka ? "rotate-45" : "-translate-y-1"
              }`}
            />
            <span
              aria-hidden="true"
              className={`absolute right-3 top-1/2 h-0.5 rounded-full bg-current transition-all duration-300 motion-reduce:transition-none ${
                terbuka ? "w-5 -rotate-45" : "w-3.5 translate-y-1"
              }`}
            />
          </button>
        </nav>

        {/* Panel menu HP */}
        <AnimatePresence>
          {terbuka && (
            <motion.div
              id="mobile-navigation"
              initial={{
                opacity: 0,
                y: kurangiGerak ? 0 : -12,
                scale: kurangiGerak ? 1 : 0.97,
              }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{
                opacity: 0,
                y: kurangiGerak ? 0 : -12,
                scale: kurangiGerak ? 1 : 0.97,
              }}
              transition={{ duration: durasi, ease: "easeOut" }}
              className="absolute inset-x-0 top-full mt-2 max-h-[calc(100dvh-6rem)] origin-top-right overflow-y-auto rounded-3xl bg-[#f5f1e6] p-3 text-[#10241e] shadow-2xl lg:hidden"
            >
              {navigationLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={tutup}
                  className="group flex min-h-14 items-center justify-between rounded-2xl px-4 font-display text-2xl font-bold transition-colors hover:bg-[#12352c]/10 active:bg-[#12352c]/15"
                >
                  {link.label}
                  <ArrowUpRight
                    aria-hidden="true"
                    className="size-5 text-[#7a5f17] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  />
                </Link>
              ))}

              <Link
                href={adminLoginUrl}
                onClick={tutup}
                className="mt-3 flex h-14 items-center justify-center gap-2 rounded-2xl bg-[#c9a23f] font-bold text-[#10241e]"
              >
                <ShieldCheck aria-hidden="true" className="size-5" />
                Masuk Admin
              </Link>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
}
