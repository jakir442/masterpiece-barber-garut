"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Scissors, MoveUpRight, MapPin, Clock3, Mail, Phone } from "lucide-react";
import { FaInstagram, FaTiktok, FaFacebookF, FaYoutube } from "react-icons/fa";
import { motion, useReducedMotion } from "motion/react";

type FooterSettings = {
  namaBisnis: string;
  deskripsi: string;
  whatsapp: string;
  email: string;
  alamat: string;
  jamOperasional: string;
  instagram: string;
  facebook: string;
  tiktok: string;
  youtube: string;
};

type FooterProps = {
  settings: FooterSettings;
};

const navigationLinks = [
  { label: "Beranda", href: "#atas" },
  { label: "Layanan", href: "#layanan" },
  { label: "Barber", href: "#barber" },
  { label: "Cabang", href: "#cabang" },
];

const socialLinkClass =
  "inline-flex size-11 items-center justify-center border border-terang/20 text-silver transition-colors duration-300 hover:border-aksen hover:bg-aksen hover:text-di-atas-aksen focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-aksen";

function safeExternalUrl(value: string) {
  const url = value.trim();

  if (!url) return "";

  try {
    const parsed = new URL(url);

    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return "";
    }

    return parsed.toString();
  } catch {
    return "";
  }
}

function whatsappUrl(value: string) {
  const number = value.replace(/\D/g, "");

  if (!number) return "";

  return `https://wa.me/${number}`;
}

export default function FooterClient({ settings }: FooterProps) {
  const shouldReduceMotion = useReducedMotion();
  const currentYear = new Date().getFullYear();

  const businessName = settings.namaBisnis.trim() || "Masterpiece Barber Studio";
  const description = settings.deskripsi.trim();
  const whatsapp = whatsappUrl(settings.whatsapp);
  const email = settings.email.trim();
  const address = settings.alamat.trim();
  const operatingHours = settings.jamOperasional.trim();

  const socialLinks = [
    {
      label: "Instagram",
      href: safeExternalUrl(settings.instagram),
      Icon: FaInstagram,
    },
    {
      label: "Facebook",
      href: safeExternalUrl(settings.facebook),
      Icon: FaFacebookF,
    },
    {
      label: "TikTok",
      href: safeExternalUrl(settings.tiktok),
      Icon: FaTiktok,
    },
    {
      label: "YouTube",
      href: safeExternalUrl(settings.youtube),
      Icon: FaYoutube,
    },
  ].filter((item) => item.href);

  return (
    <footer className="overflow-hidden bg-dasar text-terang">
      <div className="mx-auto max-w-6xl px-5 pb-8 pt-14 sm:px-6 sm:pb-10 sm:pt-20 lg:px-8">
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="grid gap-12 border-b border-terang/15 pb-12 md:grid-cols-2 md:gap-10 lg:grid-cols-[1.4fr_0.7fr_1fr]"
        >
          {/* Identitas bisnis */}
          <div className="max-w-md">
            <Link
              href="#atas"
              aria-label={`${businessName} - kembali ke beranda`}
              className="group inline-flex items-center gap-3"
            >
              <span className="flex size-12 shrink-0 items-center justify-center border border-aksen/50 text-aksen transition-colors duration-300 group-hover:bg-aksen group-hover:text-di-atas-aksen">
                <Scissors aria-hidden="true" className="size-6" strokeWidth={1.5} />
              </span>

              <span className="min-w-0">
                <span className="block font-display text-xl font-bold tracking-[0.05em]">
                  {businessName}
                </span>
                <span className="mt-1 block text-[10px] font-semibold uppercase tracking-[0.25em] text-aksen">
                  Barber Studio
                </span>
              </span>
            </Link>

            {description && (
              <p className="mt-6 max-w-sm text-sm leading-7 text-silver">{description}</p>
            )}

            <div className="mt-6 flex items-center gap-3 text-xs font-medium uppercase tracking-[0.15em] text-silver">
              <span className="h-px w-8 bg-aksen" />
              Precision in every detail
            </div>

            {/* Media sosial dinamis */}
            {socialLinks.length > 0 && (
              <div className="mt-6">
                <p className="mb-3 text-xs font-bold uppercase tracking-[0.18em] text-terang">
                  Ikuti Kami
                </p>

                <div className="flex flex-wrap items-center gap-3">
                  {socialLinks.map(({ label, href, Icon }) => (
                    <a
                      key={label}
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Kunjungi ${label} ${businessName}`}
                      title={label}
                      className={socialLinkClass}
                    >
                      <Icon aria-hidden="true" className="size-5" />
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Navigasi */}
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

            {whatsapp && (
              <a
                href={whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-7 inline-flex min-h-11 items-center gap-2 border border-terang/20 px-4 py-3 text-sm font-semibold text-terang transition-colors duration-300 hover:border-aksen hover:text-aksen"
              >
                <Phone aria-hidden="true" className="size-4" />
                Hubungi Kami
                <ArrowUpRight aria-hidden="true" className="size-4" />
              </a>
            )}
          </div>

          {/* Kontak bisnis */}
          <div>
            <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-aksen">
              Informasi Bisnis
            </h2>

            <div className="mt-5 space-y-5">
              {address && (
                <div className="flex items-start gap-3">
                  <MapPin aria-hidden="true" className="mt-1 size-4 shrink-0 text-aksen" />
                  <div>
                    <p className="text-xs font-semibold text-terang">Alamat</p>
                    <p className="mt-1 whitespace-pre-line text-sm leading-6 text-silver">
                      {address}
                    </p>
                  </div>
                </div>
              )}

              {operatingHours && (
                <div className="flex items-start gap-3">
                  <Clock3 aria-hidden="true" className="mt-1 size-4 shrink-0 text-aksen" />
                  <div>
                    <p className="text-xs font-semibold text-terang">Jam operasional</p>
                    <p className="mt-1 whitespace-pre-line text-sm leading-6 text-silver">
                      {operatingHours}
                    </p>
                  </div>
                </div>
              )}

              {email && (
                <div className="flex items-start gap-3">
                  <Mail aria-hidden="true" className="mt-1 size-4 shrink-0 text-aksen" />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-terang">Email</p>
                    <a
                      href={`mailto:${email}`}
                      className="mt-1 block break-all text-sm leading-6 text-silver transition-colors hover:text-aksen"
                    >
                      {email}
                    </a>
                  </div>
                </div>
              )}

              {whatsapp && (
                <div className="flex items-start gap-3">
                  <Phone aria-hidden="true" className="mt-1 size-4 shrink-0 text-aksen" />
                  <div>
                    <p className="text-xs font-semibold text-terang">WhatsApp</p>
                    <a
                      href={whatsapp}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1 block text-sm leading-6 text-silver transition-colors hover:text-aksen"
                    >
                      Hubungi melalui WhatsApp
                    </a>
                  </div>
                </div>
              )}

              {!address && !operatingHours && !email && !whatsapp && (
                <p className="text-sm leading-7 text-silver">
                  Informasi kontak belum tersedia. Silakan kunjungi halaman cabang untuk informasi
                  lebih lanjut.
                </p>
              )}
            </div>

            <Link
              href="#cabang"
              className="mt-6 inline-flex min-h-11 items-center gap-2 border border-terang/20 px-4 py-3 text-sm font-semibold text-terang transition-colors duration-300 hover:border-aksen hover:text-aksen"
            >
              Lihat lokasi cabang
              <ArrowUpRight aria-hidden="true" className="size-4" />
            </Link>
          </div>
        </motion.div>

        {/* Footer bawah */}
        <div className="flex flex-col gap-5 pt-7 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs leading-6 text-silver">
            © {currentYear} {businessName}. All rights reserved.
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

      {/* Tipografi dekoratif */}
      <div
        aria-hidden="true"
        className="select-none overflow-hidden border-t border-terang/5 px-3 pt-2"
      >
        <Image
          src="/logo/logo-wordmark.svg"
          alt=""
          width={560}
          height={160}
          className="mx-auto h-auto w-full max-w-4xl opacity-[0.07] brightness-0 invert"
        />
      </div>
    </footer>
  );
}
