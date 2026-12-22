"use client";

import Link from "next/link";
import { ArrowUpRight, Scissors, MoveUpRight } from "lucide-react";
import { FaInstagram, FaTiktok } from "react-icons/fa";
import { motion, useReducedMotion } from "motion/react";

const navigationLinks = [
  { label: "Beranda", href: "#atas" },
  { label: "Layanan", href: "#layanan" },
  { label: "Barber", href: "#barber" },
  { label: "Cabang", href: "#cabang" },
];

const currentYear = 2026;

const instagramUrl = "https://www.instagram.com/masterpiece_barber_studio/";

const tiktokUrl = "https://www.tiktok.com/@masterpiece_barber";

const socialLinkClass =
  "inline-flex size-11 items-center justify-center border border-terang/20 text-silver transition-colors duration-300 hover:border-aksen hover:bg-aksen hover:text-di-atas-aksen focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-aksen";

export function Footer() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <footer className="overflow-hidden bg-dasar text-terang">
      <div className="mx-auto max-w-6xl px-5 pb-8 pt-14 sm:px-6 sm:pb-10 sm:pt-20 lg:px-8">
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="grid gap-12 border-b border-terang/15 pb-12 md:grid-cols-2 md:gap-10 lg:grid-cols-[1.5fr_0.7fr_0.8fr]"
        >
          {/* Brand */}
          <div className="max-w-md">
            <Link
              href="#atas"
              aria-label="Masterpiece Barber Studio - kembali ke beranda"
              className="group inline-flex items-center gap-3"
            >
              <span className="flex size-12 items-center justify-center border border-aksen/50 text-aksen transition-colors duration-300 group-hover:bg-aksen group-hover:text-di-atas-aksen">
                <Scissors aria-hidden="true" className="size-6" strokeWidth={1.5} />
              </span>

              <span>
                <span className="block font-display text-xl font-bold tracking-[0.08em]">
                  MASTERPIECE
                </span>

                <span className="mt-0.5 block text-[10px] font-semibold uppercase tracking-[0.3em] text-aksen">
                  Barber Studio
                </span>
              </span>
            </Link>

            <p className="mt-6 max-w-sm text-sm leading-7 text-silver">
              Lebih dari sekadar potong rambut. Temukan gaya yang mencerminkan karakter, kenyamanan,
              dan kepercayaan dirimu bersama Masterpiece Barber Studio, Garut.
            </p>

            <div className="mt-6 flex items-center gap-3 text-xs font-medium uppercase tracking-[0.15em] text-silver">
              <span className="h-px w-8 bg-aksen" />
              Precision in every detail
            </div>

            {/* Social media */}
            <div className="mt-6">
              <p className="mb-3 text-xs font-bold uppercase tracking-[0.18em] text-terang">
                Ikuti Kami
              </p>

              <div className="flex items-center gap-3">
                <a
                  href={instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Kunjungi Instagram Masterpiece Barber Studio"
                  title="Instagram"
                  className={socialLinkClass}
                >
                  <FaInstagram aria-hidden="true" className="size-5" />
                </a>

                <a
                  href={tiktokUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Kunjungi TikTok Masterpiece Barber"
                  title="TikTok"
                  className={socialLinkClass}
                >
                  <FaTiktok aria-hidden="true" className="size-5" />
                </a>
              </div>
            </div>
          </div>

          {/* Navigation */}
          <div>
            <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-aksen">Navigasi</h2>

            <nav aria-label="Navigasi footer" className="mt-5">
              <ul className="space-y-3">
                {navigationLinks.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="group inline-flex items-center gap-2 text-sm text-silver transition-colors duration-200 hover:text-terang"
                    >
                      <span className="h-px w-0 bg-aksen transition-all duration-300 group-hover:w-4" />
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>

          {/* Branches */}
          <div>
            <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-aksen">
              Kunjungi Kami
            </h2>

            <p className="mt-5 text-sm leading-7 text-silver">
              Temukan cabang Masterpiece Barber terdekat dan pilih lokasi yang sesuai untuk
              reservasi.
            </p>

            <Link
              href="#cabang"
              className="mt-5 inline-flex min-h-11 items-center gap-2 border border-terang/20 px-4 py-3 text-sm font-semibold text-terang transition-colors duration-300 hover:border-aksen hover:text-aksen"
            >
              Lihat lokasi cabang
              <ArrowUpRight aria-hidden="true" className="size-4" />
            </Link>
          </div>
        </motion.div>

        {/* Footer bottom */}
        <div className="flex flex-col gap-5 pt-7 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs leading-6 text-silver">
            © {currentYear} Masterpiece Barber Studio, Garut. All rights reserved.
          </p>

          <Link
            href="#atas"
            className="group inline-flex w-fit items-center gap-2 text-xs font-semibold uppercase tracking-[0.15em] text-silver transition-colors hover:text-aksen"
          >
            Kembali ke atas
            <MoveUpRight
              aria-hidden="true"
              className="size-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            />
          </Link>
        </div>
      </div>

      {/* Decorative typography */}
      <div
        aria-hidden="true"
        className="select-none overflow-hidden border-t border-terang/5 px-3 pt-2"
      >
        <p className="text-center font-display text-[clamp(2.5rem,10.5vw,9rem)] font-bold leading-none tracking-[-0.07em] text-terang/[0.035]">
          MASTERPIECE
        </p>
      </div>
    </footer>
  );
}
