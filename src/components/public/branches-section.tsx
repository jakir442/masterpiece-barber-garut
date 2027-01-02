"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Clock3, MapPin, Scissors, Sparkles } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";

import type { BranchPublic } from "./types";

type BranchesSectionProps = {
  cabang: BranchPublic[];
};

type OperatingHours = {
  day: string;
  hours: string;
  isOpen: boolean | null;
  status: "open" | "closed" | "unknown";
};

const containerClass =
  "mx-auto w-full max-w-6xl px-5 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-28";
const headingClass =
  "font-display text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl";

const branchContainerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.16 } },
};

const branchItemVariants = {
  hidden: { opacity: 0, y: 28 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] as const },
  },
};

const bookingButtonClass =
  "relative z-30 inline-flex min-h-12 w-full items-center justify-center gap-3 bg-aksen px-5 py-3 text-sm font-bold text-di-atas-aksen transition-colors duration-300 hover:bg-aksen-gelap focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-aksen sm:w-auto";
const detailButtonClass =
  "relative z-30 inline-flex min-h-12 w-full items-center justify-center gap-3 border border-garis px-5 py-3 text-sm font-bold text-tinta transition-colors duration-300 hover:border-aksen hover:bg-permukaan-alternatif focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-aksen sm:w-auto";

const DAY_NAMES = [
  "Minggu",
  "Senin",
  "Selasa",
  "Rabu",
  "Kamis",
  "Jumat",
  "Sabtu",
];

const DAY_ALIASES: Record<string, number> = {
  minggu: 0,
  ahad: 0,
  senin: 1,
  selasa: 2,
  rabu: 3,
  kamis: 4,
  jumat: 5,
  "jum'at": 5,
  sabtu: 6,
};

function getBranchPhoto(branch: BranchPublic): string {
  if (branch.slug === "cabang-1") return "/cabang/cisurupan.png";
  if (branch.slug === "cabang-2") return "/cabang/tarogong-kidul.png";
  return branch.foto || "";
}

function getBranchLocation(branch: BranchPublic): string {
  if (branch.slug === "cabang-1") return "Cisurupan, Garut";
  if (branch.slug === "cabang-2") return "Tarogong Kidul, Garut";
  return branch.alamat || "Lokasi Masterpiece Barber";
}

function getJakartaDate(date: Date): { dayIndex: number; minutes: number } {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Jakarta",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);

  const weekday = parts.find((part) => part.type === "weekday")?.value ?? "Sun";
  const hour = Number(parts.find((part) => part.type === "hour")?.value ?? 0);
  const minute = Number(parts.find((part) => part.type === "minute")?.value ?? 0);
  const dayIndex = ({ Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 } as const)[
    weekday as "Sun" | "Mon" | "Tue" | "Wed" | "Thu" | "Fri" | "Sat"
  ];

  return { dayIndex: dayIndex ?? 0, minutes: hour * 60 + minute };
}

function normalizeDayName(value: string): number | undefined {
  const normalized = value
    .toLocaleLowerCase("id-ID")
    .replace(/[.,]/g, "")
    .trim();

  return DAY_ALIASES[normalized];
}

function parseTime(value: string): number | null {
  const match = value.trim().match(/^(\d{1,2})[.:](\d{2})$/);
  if (!match) return null;
  const hour = Number(match[1]);
  const minute = Number(match[2]);
  if (hour > 23 || minute > 59) return null;
  return hour * 60 + minute;
}

function parseTimeRange(value: string): { start: number; end: number; label: string } | null {
  const match = value.match(/(\d{1,2}[.:]\d{2})\s*(?:-|–|—|sampai|hingga|sd|s\/d)\s*(\d{1,2}[.:]\d{2})/i);
  if (!match) return null;
  const start = parseTime(match[1]);
  const end = parseTime(match[2]);
  if (start === null || end === null) return null;
  return {
    start,
    end,
    label: `${match[1].replace(".", ":")}–${match[2].replace(".", ":")}`,
  };
}

function isClosedText(value: string): boolean {
  return /\b(tutup|libur|closed|istirahat seharian)\b/i.test(value);
}

/**
 * Membaca jadwal berupa baris per hari (contoh: "Senin: 09.00-21.00")
 * atau jadwal umum satu rentang waktu (contoh: "09.00-21.00 setiap hari").
 */
function getTodayOperatingHours(schedule: string | null | undefined, now: Date): OperatingHours {
  const { dayIndex, minutes } = getJakartaDate(now);
  const day = DAY_NAMES[dayIndex];
  const unavailable: OperatingHours = {
    day,
    hours: "Jadwal belum tersedia",
    isOpen: null,
    status: "unknown",
  };

  if (!schedule?.trim()) return unavailable;

  const raw = schedule.trim();

  // Mendukung jadwal yang disimpan sebagai JSON object, misalnya {"Senin":"09:00-21:00"}.
  if (raw.startsWith("{") && raw.endsWith("}")) {
    try {
      const parsed: unknown = JSON.parse(raw);
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        const record = parsed as Record<string, unknown>;
        const value = Object.entries(record).find(([key]) => normalizeDayName(key) === dayIndex)?.[1];
        if (typeof value === "string") return resolveDaySchedule(day, value, minutes);
        if (value && typeof value === "object") {
          const item = value as Record<string, unknown>;
          const closed = item.libur === true || item.isOpen === false || item.tutup === true;
          const start = typeof item.buka === "string" ? item.buka : typeof item.open === "string" ? item.open : "";
          const end = typeof item.tutupJam === "string" ? item.tutupJam : typeof item.close === "string" ? item.close : "";
          if (closed) return { day, hours: "Libur", isOpen: false, status: "closed" };
          if (start && end) return resolveDaySchedule(day, `${start}-${end}`, minutes);
        }
        return unavailable;
      }
    } catch {
      // Jika bukan JSON valid, lanjutkan sebagai teks biasa.
    }
  }

  const lines = raw.split(/\n|;|\|/).map((line) => line.trim()).filter(Boolean);
  const dayLines = lines.filter((line) =>
    Object.keys(DAY_ALIASES).some((name) => new RegExp(`\\b${name.replace("'", "['’]?")}\\b`, "i").test(line)),
  );

  if (dayLines.length > 0) {
    const matchingLine = dayLines.find((line) => {
      const dayTokens = line.match(/minggu|ahad|senin|selasa|rabu|kamis|jum(?:at|'at|’at)|sabtu/gi) ?? [];
      const dayNumbers = dayTokens.map(normalizeDayName).filter((item): item is number => item !== undefined);
      if (dayNumbers.includes(dayIndex)) return true;

      // Dukungan rentang hari seperti "Senin-Jumat: 09.00-21.00".
      if (dayNumbers.length === 2 && /-|–|—|sampai|hingga|s\/d/i.test(line)) {
        const [start, end] = dayNumbers;
        if (start <= end) return dayIndex >= start && dayIndex <= end;
        return dayIndex >= start || dayIndex <= end;
      }
      return false;
    });

    if (!matchingLine) return { day, hours: "Libur", isOpen: false, status: "closed" };
    const cleanedLine = matchingLine.replace(/minggu|ahad|senin|selasa|rabu|kamis|jum(?:at|'at|’at)|sabtu/gi, " ").replace(/^\s*[-–—:,]+\s*/, "");
    return resolveDaySchedule(day, cleanedLine, minutes);
  }

  // Jika formatnya jadwal umum, gunakan rentang waktu tersebut untuk hari ini.
  return resolveDaySchedule(day, raw, minutes);
}

function resolveDaySchedule(day: string, value: string, currentMinutes: number): OperatingHours {
  if (isClosedText(value)) return { day, hours: "Libur", isOpen: false, status: "closed" };

  const range = parseTimeRange(value);
  if (!range) {
    return { day, hours: value.trim() || "Jadwal belum tersedia", isOpen: null, status: "unknown" };
  }

  let isOpen: boolean;
  if (range.end > range.start) {
    isOpen = currentMinutes >= range.start && currentMinutes < range.end;
  } else if (range.end < range.start) {
    // Jam operasional melewati tengah malam.
    isOpen = currentMinutes >= range.start || currentMinutes < range.end;
  } else {
    isOpen = false;
  }

  return {
    day,
    hours: range.label,
    isOpen,
    status: isOpen ? "open" : "closed",
  };
}

function OperatingHoursSummary({ schedule }: { schedule: string | null | undefined }) {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    const initialTimeout = window.setTimeout(() => setNow(new Date()), 0);
    const interval = window.setInterval(() => setNow(new Date()), 60_000);
    return () => {
      window.clearTimeout(initialTimeout);
      window.clearInterval(interval);
    };
  }, []);

  if (!now) {
    return (
      <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
        <span className="font-semibold text-tinta">Memeriksa jam operasional…</span>
      </div>
    );
  }

  const result = getTodayOperatingHours(schedule, now);
  const statusClass =
    result.status === "open"
      ? "border-emerald-700/20 bg-emerald-50 text-emerald-700"
      : result.status === "closed"
        ? "border-red-700/15 bg-red-50 text-red-700"
        : "border-garis bg-permukaan-alternatif text-redup";

  const statusLabel =
    result.status === "open" ? "Buka sekarang" : result.status === "closed" ? "Tutup sekarang" : "Status belum diketahui";

  return (
    <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-2">
      <div className="min-w-0">
        <p className="text-sm font-semibold text-tinta">{result.day}</p>
        <p className="mt-0.5 text-sm leading-6 text-redup">{result.hours}</p>
      </div>
      <span className={`inline-flex items-center gap-1.5 border px-2.5 py-1 text-xs font-bold ${statusClass}`}>
        <span
          aria-hidden="true"
          className={`size-1.5 rounded-full ${result.status === "open" ? "bg-emerald-600" : result.status === "closed" ? "bg-red-600" : "bg-redup"}`}
        />
        {statusLabel}
      </span>
    </div>
  );
}

export function BranchesSection({ cabang }: BranchesSectionProps) {
  const shouldReduceMotion = useReducedMotion();
  const animationVariants = shouldReduceMotion
    ? { hidden: { opacity: 1, y: 0 }, visible: { opacity: 1, y: 0 } }
    : branchItemVariants;

  return (
    <section id="cabang" aria-labelledby="branches-heading" className="relative overflow-hidden bg-terang text-tinta">
      <div aria-hidden="true" className="pointer-events-none absolute -right-32 top-20 size-80 rounded-full border border-aksen/10 sm:size-112" />

      <div className={containerClass}>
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
              <p className="text-xs font-bold uppercase tracking-[0.24em] text-redup sm:text-sm">Find Your Nearest Location</p>
            </div>
            <h2 id="branches-heading" className={headingClass}>
              Satu standar.
              <span className="block text-redup">Dua lokasi pilihan.</span>
            </h2>
            <p className="mt-5 max-w-xl text-sm leading-7 text-redup sm:text-base">
              Temukan cabang Masterpiece Barber yang paling nyaman untukmu. Pilih lokasi untuk melihat informasi operasional, daftar layanan, harga, dan melakukan reservasi langsung melalui WhatsApp.
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-3 border-l border-garis pl-5">
            <div className="flex size-11 items-center justify-center border border-aksen/40 bg-permukaan-alternatif">
              <MapPin aria-hidden="true" className="size-5 text-aksen-gelap" strokeWidth={1.5} />
            </div>
            <div>
              <p className="font-display text-2xl font-bold">{String(cabang.length).padStart(2, "0")}</p>
              <p className="text-xs text-redup">Lokasi tersedia</p>
            </div>
          </div>
        </motion.div>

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
                  : whatsappNumber
                : "";
              const whatsappUrl = normalizedWhatsapp
                ? `https://wa.me/${normalizedWhatsapp}?text=${encodeURIComponent(`Halo, saya ingin booking di cabang ${branch.nama}.`)}`
                : "";

              return (
                <motion.article
                  key={branch.id}
                  data-cabang={branch.slug}
                  variants={animationVariants}
                  whileHover={shouldReduceMotion ? undefined : { y: -5 }}
                  transition={{ duration: 0.3, ease: "easeOut" }}
                  className="group relative isolate flex min-w-0 flex-col overflow-hidden border border-garis border-t-2 border-t-aksen bg-permukaan shadow-sm transition-shadow duration-500 hover:shadow-xl hover:shadow-dasar/5"
                >
                  <Link href={branchUrl} aria-label={`Lihat detail cabang ${branch.nama}`} className="absolute inset-0 z-10 cursor-pointer focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-aksen">
                    <span className="sr-only">Lihat detail cabang {branch.nama}</span>
                  </Link>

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
                          <Scissors aria-hidden="true" className="size-9 text-aksen-gelap sm:size-11" strokeWidth={1} />
                        </div>
                      </div>
                    )}

                    <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-t from-dasar/85 via-dasar/15 to-dasar/10 opacity-80 transition-opacity duration-500 group-hover:opacity-95" />
                    <div className="pointer-events-none absolute left-4 top-4 sm:left-6 sm:top-6">
                      <span className="inline-flex items-center gap-2 border border-terang/25 bg-dasar/75 px-3 py-2 text-[10px] font-bold uppercase tracking-[0.16em] text-terang backdrop-blur-md sm:text-xs">
                        <span className="size-1.5 rounded-full bg-aksen" />Masterpiece Barber Studio
                      </span>
                    </div>

                    <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-4 sm:p-6">
                      <div className="min-w-0">
                        <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-terang/75 sm:text-xs">Branch Location {String(index + 1).padStart(2, "0")}</p>
                        <h3 className="break-words font-display text-2xl font-bold leading-tight text-terang sm:text-3xl">{branch.nama}</h3>
                        <p className="mt-2 flex items-center gap-2 text-xs text-terang/80 sm:text-sm">
                          <MapPin aria-hidden="true" className="size-3.5 shrink-0 text-aksen" />{getBranchLocation(branch)}
                        </p>
                      </div>
                      <div className="flex size-10 shrink-0 items-center justify-center border border-terang/40 text-terang transition-colors duration-300 group-hover:border-aksen group-hover:bg-aksen group-hover:text-di-atas-aksen sm:size-12">
                        <ArrowUpRight aria-hidden="true" className="size-5 sm:size-6" />
                      </div>
                    </div>
                  </div>

                  <div className="relative z-20 flex flex-1 flex-col p-5 sm:p-7">
                    {branch.deskripsi && <p className="text-sm leading-7 text-redup sm:text-base">{branch.deskripsi}</p>}

                    <div className="mt-5 space-y-4 border-y border-garis py-5">
                      <div className="flex items-start gap-3">
                        <div className="flex size-9 shrink-0 items-center justify-center border border-garis bg-permukaan-alternatif">
                          <MapPin aria-hidden="true" className="size-4 text-aksen-gelap" />
                        </div>
                        <div className="min-w-0 pt-0.5">
                          <p className="text-xs font-bold uppercase tracking-[0.12em] text-redup">Alamat</p>
                          <p className="mt-1 break-words text-sm leading-6 text-tinta">{branch.alamat || "Informasi alamat belum tersedia."}</p>
                        </div>
                      </div>

                      <div className="flex items-start gap-3">
                        <div className="flex size-9 shrink-0 items-center justify-center border border-garis bg-permukaan-alternatif">
                          <Clock3 aria-hidden="true" className="size-4 text-aksen-gelap" />
                        </div>
                        <div className="min-w-0 flex-1 pt-0.5">
                          <p className="text-xs font-bold uppercase tracking-[0.12em] text-redup">Jam operasional hari ini</p>
                          <OperatingHoursSummary schedule={branch.jamOperasional} />
                        </div>
                      </div>
                    </div>

                    <div className="mt-5 flex flex-1 flex-col justify-end gap-4">
                      <div className="flex items-center gap-2 text-xs text-redup">
                        <Sparkles aria-hidden="true" className="size-4 shrink-0 text-aksen-gelap" />
                        <span>Lihat layanan dan reservasi cabang</span>
                      </div>
                      <div className="relative z-30 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                        <Link href={branchUrl} aria-label={`Lihat layanan dan detail ${branch.nama}`} className={detailButtonClass}>
                          Lihat layanan
                          <ArrowUpRight aria-hidden="true" className="size-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                        </Link>
                        {whatsappUrl ? (
                          <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" aria-label={`Booking melalui WhatsApp cabang ${branch.nama}`} className={bookingButtonClass}>
                            Booking via WhatsApp
                            <ArrowUpRight aria-hidden="true" className="size-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                          </a>
                        ) : (
                          <span className="relative z-30 inline-flex min-h-12 items-center justify-center border border-garis px-4 text-sm text-redup">WhatsApp belum tersedia</span>
                        )}
                      </div>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </motion.div>
        ) : (
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={animationVariants} className="mt-10 border border-dashed border-garis bg-permukaan px-5 py-14 text-center sm:mt-14 sm:py-20">
            <div className="mx-auto flex size-14 items-center justify-center border border-garis bg-permukaan-alternatif">
              <MapPin aria-hidden="true" className="size-6 text-redup" strokeWidth={1.5} />
            </div>
            <h3 className="mt-5 font-display text-xl font-bold sm:text-2xl">Informasi cabang segera hadir</h3>
            <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-redup">Daftar lokasi akan ditampilkan di sini setelah admin menambahkan data cabang ke sistem.</p>
          </motion.div>
        )}

        <div className="mt-8 flex flex-col gap-3 border-t border-garis pt-5 text-xs leading-6 text-redup sm:flex-row sm:items-center sm:justify-between">
          <p>Pilih lokasi untuk melihat daftar layanan yang tersedia di cabang tersebut.</p>
          <a href="#atas" className="inline-flex w-fit items-center gap-2 font-semibold text-tinta transition-colors hover:text-aksen-gelap">
            Kembali ke atas<ArrowUpRight aria-hidden="true" className="size-4" />
          </a>
        </div>
      </div>
    </section>
  );
}
