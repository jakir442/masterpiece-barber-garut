import { io } from "next/cache";
import Image from "next/image";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import {
  Activity,
  ArrowLeft,
  ArrowUpRight,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock3,
  ExternalLink,
  LayoutDashboard,
  MapPin,
  Settings2,
  ShieldCheck,
  Scissors,
  TrendingUp,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";

import { requireUser } from "@/lib/authorization";
import { connectDB } from "@/lib/db";
import Branch from "@/models/branch";
import LogoutButton from "@/components/auth/logout-button";

interface BranchDashboardProps {
  slug: string;
}

interface NavigationItem {
  label: string;
  description: string;
  icon: LucideIcon;
  href: string;
}

interface OperationalDay {
  day: string;
  hours: string;
  closed: boolean;
}

const DAYS = [
  "Senin",
  "Selasa",
  "Rabu",
  "Kamis",
  "Jumat",
  "Sabtu",
  "Minggu",
];

function getNavigationItems(slug: string): NavigationItem[] {
  const basePath = `/admin/${slug}`;

  return [
    {
      label: "Dashboard",
      description: "Ringkasan operasional",
      icon: LayoutDashboard,
      href: basePath,
    },
    {
      label: "Booking",
      description: "Jadwal dan data pelanggan",
      icon: CalendarDays,
      href: `${basePath}/booking`,
    },
    {
      label: "Layanan",
      description: "Layanan dan harga",
      icon: Scissors,
      href: `${basePath}/layanan`,
    },
    {
      label: "Laporan",
      description: "Ringkasan performa cabang",
      icon: TrendingUp,
      href: `${basePath}/laporan`,
    },
    {
      label: "Pengaturan",
      description: "Informasi dan pengaturan cabang",
      icon: Settings2,
      href: `${basePath}/pengaturan`,
    },
  ];
}

function normalizeDay(value: string): string | null {
  const normalized = value.trim().toLowerCase();

  return DAYS.find((day) => day.toLowerCase() === normalized) ?? null;
}

function isClosedValue(value: string): boolean {
  return /^(libur|tutup|closed|off|istirahat)$/i.test(value.trim());
}

function orderOperationalDays(
  schedules: OperationalDay[],
): OperationalDay[] {
  const byDay = new Map(
    schedules.map((schedule) => [schedule.day, schedule]),
  );

  return DAYS.filter((day) => byDay.has(day)).map(
    (day) => byDay.get(day)!,
  );
}

function formatOperationalHours(value: unknown): OperationalDay[] | null {
  if (value == null || typeof value !== "string" || !value.trim()) {
    return null;
  }

  const raw = value.trim();

  try {
    const parsed: unknown = JSON.parse(raw);

    if (Array.isArray(parsed)) {
      const result: OperationalDay[] = [];

      for (const item of parsed) {
        if (!item || typeof item !== "object") continue;

        const record = item as Record<string, unknown>;
        const dayValue =
          record.day ?? record.hari ?? record.namaHari ?? record.name;
        const day =
          typeof dayValue === "string" ? normalizeDay(dayValue) : null;

        if (!day) continue;

        const closed =
          record.closed === true ||
          record.libur === true ||
          record.isClosed === true;

        const openValue =
          record.open ??
          record.jamBuka ??
          record.jam_buka ??
          record.startTime;
        const closeValue =
          record.close ??
          record.jamTutup ??
          record.jam_tutup ??
          record.endTime;
        const hoursValue =
          record.hours ??
          record.jam ??
          record.jamOperasional ??
          record.operasional;

        const hours =
          typeof openValue === "string" &&
          typeof closeValue === "string"
            ? `${openValue} – ${closeValue}`
            : typeof hoursValue === "string"
              ? hoursValue.trim()
              : "";

        result.push({
          day,
          hours: closed || isClosedValue(hours) ? "Libur" : hours,
          closed: closed || isClosedValue(hours),
        });
      }

      if (result.length > 0) return orderOperationalDays(result);
    }

    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      const record = parsed as Record<string, unknown>;
      const result: OperationalDay[] = [];

      for (const [key, item] of Object.entries(record)) {
        const day = normalizeDay(key);

        if (!day) continue;

        if (typeof item === "string") {
          const closed = isClosedValue(item);

          result.push({
            day,
            hours: closed ? "Libur" : item.trim(),
            closed,
          });

          continue;
        }

        if (item && typeof item === "object") {
          const schedule = item as Record<string, unknown>;
          const closed =
            schedule.closed === true ||
            schedule.libur === true ||
            schedule.isClosed === true;

          const openValue =
            schedule.open ??
            schedule.jamBuka ??
            schedule.jam_buka ??
            schedule.startTime;
          const closeValue =
            schedule.close ??
            schedule.jamTutup ??
            schedule.jam_tutup ??
            schedule.endTime;
          const hoursValue =
            schedule.hours ??
            schedule.jam ??
            schedule.jamOperasional ??
            schedule.operasional;

          const hours =
            typeof openValue === "string" &&
            typeof closeValue === "string"
              ? `${openValue} – ${closeValue}`
              : typeof hoursValue === "string"
                ? hoursValue.trim()
                : "";

          result.push({
            day,
            hours: closed || isClosedValue(hours) ? "Libur" : hours,
            closed: closed || isClosedValue(hours),
          });
        }
      }

      if (result.length > 0) return orderOperationalDays(result);
    }
  } catch {
    // Jika bukan JSON, baca sebagai teks biasa.
  }

  const lines = raw
    .split(/\r?\n|;|\s*[•]\s*/)
    .map((line) => line.trim())
    .filter(Boolean);

  const result: OperationalDay[] = [];

  for (const line of lines) {
    const match = line.match(
      /^(Senin|Selasa|Rabu|Kamis|Jumat|Sabtu|Minggu)\s*[:：-]\s*(.+)$/i,
    );

    if (!match) continue;

    const day = normalizeDay(match[1]);
    const hours = match[2].trim();

    if (!day) continue;

    result.push({
      day,
      hours: isClosedValue(hours) ? "Libur" : hours,
      closed: isClosedValue(hours),
    });
  }

  return result.length > 0 ? orderOperationalDays(result) : null;
}

function OperationalHours({
  value,
  isLight,
  currentDay,
}: {
  value: unknown;
  isLight: boolean;
  currentDay: string;
}) {
  const schedules = formatOperationalHours(value);

  const panel = isLight
    ? "border-[#E5E7EB] bg-[#F8F9FB]"
    : "border-white/[0.08] bg-[#191A1C]";

  const divider = isLight ? "border-[#E9EBEF]" : "border-white/[0.06]";
  const muted = isLight ? "text-[#747A84]" : "text-[#AEB3BB]";
  const dayText = isLight ? "text-[#30343A]" : "text-[#E8E9EB]";

  if (!schedules) {
    return (
      <div className={`mt-3 rounded-xl border p-4 ${panel}`}>
        <p className={`whitespace-pre-line text-sm leading-6 ${dayText}`}>
          {typeof value === "string" && value.trim()
            ? value.trim()
            : "Jam operasional belum diatur."}
        </p>
      </div>
    );
  }

  const todaySchedule = schedules.find(
    (schedule) => schedule.day === currentDay,
  );

  const otherSchedules = schedules.filter(
    (schedule) => schedule.day !== currentDay,
  );

  const openDays = schedules.filter(
    (schedule) => !schedule.closed,
  ).length;

  function renderSchedule(schedule: OperationalDay, isToday = false) {
    return (
      <div
        key={schedule.day}
        className={`flex items-center justify-between gap-3 ${
          isToday ? "px-3 py-3.5" : "py-3"
        }`}
      >
        <div className="flex min-w-0 items-center gap-2.5">
          <span
            className={`flex size-7 shrink-0 items-center justify-center rounded-lg ${
              schedule.closed
                ? isLight
                  ? "bg-[#E9EBEF] text-[#858B94]"
                  : "bg-white/[0.06] text-[#858B94]"
                : "bg-[#C9A23F]/10 text-[#C9A23F]"
            }`}
          >
            {schedule.closed ? (
              <Clock3 size={14} />
            ) : (
              <Check size={15} strokeWidth={2.5} />
            )}
          </span>

          <span className={`text-sm font-semibold ${dayText}`}>
            {schedule.day}
          </span>

          {isToday && (
            <span className="rounded-full bg-[#C9A23F]/15 px-2 py-0.5 text-[9px] font-bold text-[#C9A23F]">
              HARI INI
            </span>
          )}
        </div>

        <span
          className={`shrink-0 text-right text-xs font-semibold sm:text-sm ${
            schedule.closed
              ? "text-[#858B94]"
              : isLight
                ? "text-[#30343A]"
                : "text-[#E8E9EB]"
          }`}
        >
          {schedule.hours || "Belum diatur"}
        </span>
      </div>
    );
  }

  return (
    <div className={`mt-3 overflow-hidden rounded-xl border ${panel}`}>
      <div
        className={`flex items-center justify-between gap-3 border-b px-3 py-3 ${divider}`}
      >
        <div>
          <p className={`text-xs font-semibold ${dayText}`}>
            Jam operasional
          </p>
          <p className={`mt-1 text-[11px] ${muted}`}>
            Jadwal mingguan cabang
          </p>
        </div>

        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-emerald-500/10 px-2.5 py-1.5 text-[10px] font-semibold text-emerald-600">
          <span className="size-1.5 rounded-full bg-emerald-500" />
          {openDays} hari buka
        </span>
      </div>

      {todaySchedule ? (
        <div className="p-2">
          <div
            className={`rounded-lg border border-[#C9A23F]/25 ${
              isLight ? "bg-white" : "bg-white/[0.025]"
            }`}
          >
            {renderSchedule(todaySchedule, true)}
          </div>
        </div>
      ) : (
        <div className={`px-3 py-3 text-xs ${muted}`}>
          Jadwal untuk {currentDay} belum tersedia.
        </div>
      )}

      {otherSchedules.length > 0 && (
        <details className={`group border-t ${divider}`}>
          <summary
            className={`flex cursor-pointer list-none items-center justify-between gap-3 px-3 py-3 text-xs font-semibold transition ${
              isLight
                ? "text-[#555B64] hover:bg-black/[0.02]"
                : "text-[#C3C6CC] hover:bg-white/[0.03]"
            } [&::-webkit-details-marker]:hidden`}
          >
            <span>Lihat selengkapnya</span>

            <span className="flex items-center gap-2">
              <span className={`text-[10px] font-normal ${muted}`}>
                {otherSchedules.length} hari lainnya
              </span>

              <ChevronDown
                size={15}
                className="transition-transform duration-200 group-open:rotate-180"
              />
            </span>
          </summary>

          <div className={`border-t px-3 ${divider}`}>
            {otherSchedules.map((schedule) => (
              <div
                key={schedule.day}
                className={`border-b last:border-b-0 ${divider}`}
              >
                {renderSchedule(schedule)}
              </div>
            ))}
          </div>
        </details>
      )}
    </div>
  );
}

export default async function BranchDashboard({
  slug,
}: BranchDashboardProps) {
  await io();
  
  const user = await requireUser();

  if (user.role !== "super_admin" && user.role !== "admin") {
    redirect("/karyawan");
  }

  await connectDB();

  const branch = await Branch.findOne({
    slug,
    aktif: true,
  })
    .select("_id nama slug alamat jamOperasional whatsapp foto deskripsi")
    .lean();

  if (!branch) {
    notFound();
  }

  const actualBranchId = branch._id.toString();

  if (user.role === "admin" && user.branchId !== actualBranchId) {
    redirect("/admin");
  }

  const logoutMode =
    user.role === "super_admin" ? "super_admin" : "admin";

  const isLight = slug === "cabang-1";
  const navigationItems = getNavigationItems(slug);

  const theme = {
    page: isLight
      ? "bg-[#F3F4F6] text-[#18191B]"
      : "bg-[#18191B] text-[#F3F4F6]",
    sidebar: isLight
      ? "border-[#DDE0E4] bg-white"
      : "border-white/[0.08] bg-[#202124]",
    surface: isLight
      ? "border-[#E0E3E7] bg-white"
      : "border-white/[0.08] bg-[#222427]",
    muted: isLight ? "text-[#666B73]" : "text-[#AEB3BB]",
    subtle: "text-[#858B94]",
    border: isLight ? "border-[#E5E7EB]" : "border-white/[0.08]",
    hover: isLight ? "hover:bg-[#F3F4F6]" : "hover:bg-white/[0.05]",
    input: isLight ? "bg-[#F7F8FA]" : "bg-[#191A1C]",
  };

  const branchInitials = branch.nama
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();

  const now = new Date();

  const currentDate = new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  }).format(now);

  const currentDay = new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    timeZone: "Asia/Jakarta",
  }).format(now);

  const normalizedCurrentDay = normalizeDay(currentDay) ?? currentDay;

  return (
    <main className={`min-h-screen ${theme.page}`}>
      <div className="mx-auto flex min-h-screen max-w-[1800px]">
        {/* Sidebar desktop */}
        <aside
          className={`sticky top-0 hidden h-dvh w-[260px] shrink-0 flex-col overflow-hidden border-r lg:flex ${theme.sidebar}`}
        >
          <div className={`shrink-0 border-b px-6 py-7 ${theme.border}`}>
            <Link href={`/admin/${slug}`} className="inline-flex">
              <Image
                src="/logo/logo-horizontal-white.svg"
                alt="Masterpiece Barber Studio"
                width={190}
                height={60}
                priority
                className={`h-auto w-[175px] ${isLight ? "brightness-0" : ""}`}
              />
            </Link>

            <div
              className={`mt-6 flex items-center gap-3 rounded-xl border p-3 ${theme.border} ${theme.input}`}
            >
              <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-[#C9A23F]/15 text-sm font-bold text-[#C9A23F]">
                {branchInitials}
              </div>

              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">{branch.nama}</p>
                <p className={`mt-1 text-xs ${theme.muted}`}>
                  Cabang operasional
                </p>
              </div>
            </div>
          </div>

          <div className="min-h-0 flex-1 overflow-hidden">
            <nav
              aria-label="Navigasi dashboard cabang"
              className="h-full overflow-x-hidden overflow-y-auto overscroll-contain px-4 py-6 [scrollbar-color:#B8BDC4_transparent] [scrollbar-width:thin]"
            >
              <p
                className={`mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.2em] ${theme.subtle}`}
              >
                MENU UTAMA
              </p>

              <div className="space-y-1">
                {navigationItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = item.label === "Dashboard";

                  return (
                    <Link
                      key={item.label}
                      href={item.href}
                      title={item.description}
                      aria-current={isActive ? "page" : undefined}
                      className={`group flex items-center gap-3 rounded-xl px-3 py-3 transition ${
                        isActive
                          ? "bg-[#C9A23F] text-[#18191B] shadow-sm"
                          : `${theme.muted} ${theme.hover}`
                      }`}
                    >
                      <Icon size={19} strokeWidth={1.8} />

                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-medium">
                          {item.label}
                        </span>

                        {!isActive && (
                          <span
                            className={`mt-0.5 block text-[10px] ${theme.subtle}`}
                          >
                            {item.description}
                          </span>
                        )}
                      </span>

                      {!isActive && (
                        <ArrowUpRight
                          size={14}
                          className="shrink-0 opacity-50 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100"
                        />
                      )}
                    </Link>
                  );
                })}
              </div>

              <div className={`my-6 border-t ${theme.border}`} />

              <p
                className={`mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.2em] ${theme.subtle}`}
              >
                TAUTAN
              </p>

              <Link
                href="/"
                target="_blank"
                rel="noreferrer"
                className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm transition ${theme.muted} ${theme.hover}`}
              >
                <ExternalLink size={18} />
                Website publik
              </Link>
            </nav>
          </div>

          {/* Footer sidebar desktop */}
          <div
            className={`z-10 shrink-0 border-t p-4 ${theme.border} ${theme.sidebar}`}
          >
            <div className="mb-4 flex items-center gap-3 px-2">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#C9A23F]/15 text-sm font-bold text-[#C9A23F]">
                {user.name.slice(0, 1).toUpperCase()}
              </div>

              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">{user.name}</p>
                <p className={`mt-1 text-xs ${theme.muted}`}>
                  {user.role === "super_admin" ? "Super Admin" : "Admin cabang"}
                </p>
              </div>
            </div>

            <LogoutButton mode={logoutMode} />
          </div>
        </aside>

        {/* Konten utama */}
        <div className="min-w-0 flex-1">
          <header
            className={`sticky top-0 z-20 flex items-center justify-between gap-4 border-b px-5 py-4 backdrop-blur-xl sm:px-8 lg:px-10 ${
              isLight
                ? "border-[#E0E3E7] bg-white/90"
                : "border-white/[0.08] bg-[#18191B]/90"
            }`}
          >
            <div className="flex min-w-0 items-center gap-3">
              <Link
                href="/admin"
                aria-label="Kembali ke dashboard admin"
                className={`flex size-10 shrink-0 items-center justify-center rounded-xl border transition ${theme.border} ${theme.hover}`}
              >
                <ArrowLeft size={18} />
              </Link>

              <div className="min-w-0">
                <p className={`text-xs ${theme.muted}`}>
                  Masterpiece Barber Studio
                </p>
                <h1 className="truncate text-sm font-bold sm:text-base">
                  Dashboard Operasional
                </h1>
              </div>
            </div>

            <div className="hidden items-center gap-2 sm:flex">
              <span className="size-2 rounded-full bg-emerald-500" />
              <span className={`text-xs ${theme.muted}`}>Cabang aktif</span>
            </div>

            <div className="lg:hidden">
              <LogoutButton mode={logoutMode} />
            </div>
          </header>

          <div className="space-y-8 px-5 py-7 sm:px-8 sm:py-9 lg:px-10">
            {/* Welcome */}
            <section className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
              <div>
                <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#C9A23F]/25 bg-[#C9A23F]/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-[#C9A23F]">
                  <Activity size={13} />
                  Panel Administrasi
                </div>

                <h2 className="text-2xl font-bold tracking-tight sm:text-3xl lg:text-4xl">
                  Selamat datang, {user.name.split(" ")[0]}.
                </h2>

                <p className={`mt-2 max-w-xl text-sm leading-6 ${theme.muted}`}>
                  Kelola operasional dan pantau informasi{" "}
                  <span className="font-semibold">{branch.nama}</span> melalui
                  satu dashboard.
                </p>
              </div>

              <div
                className={`flex items-center gap-3 rounded-xl border px-4 py-3 ${theme.surface}`}
              >
                <div className="flex size-10 items-center justify-center rounded-lg bg-[#C9A23F]/10 text-[#C9A23F]">
                  <CalendarDays size={19} />
                </div>

                <div>
                  <p className={`text-[10px] ${theme.muted}`}>
                    Tanggal hari ini
                  </p>
                  <p className="mt-1 text-xs font-semibold sm:text-sm">
                    {currentDate}
                  </p>
                </div>
              </div>
            </section>

            {/* Identitas cabang */}
            <section
              id="informasi-cabang"
              className={`relative scroll-mt-24 overflow-hidden rounded-2xl border p-6 sm:p-8 ${theme.surface}`}
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-10 -top-20 size-64 rounded-full bg-[#C9A23F]/[0.07] blur-3xl"
              />

              <div className="relative flex flex-col justify-between gap-6 md:flex-row md:items-center">
                <div className="max-w-2xl">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md bg-[#C9A23F]/15 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#C9A23F]">
                      Informasi cabang
                    </span>

                    <span className="inline-flex items-center gap-1.5 rounded-md bg-emerald-500/10 px-2.5 py-1 text-[10px] font-semibold text-emerald-600">
                      <CheckCircle2 size={12} />
                      Aktif
                    </span>
                  </div>

                  <h3 className="mt-4 text-2xl font-bold sm:text-3xl">
                    {branch.nama}
                  </h3>

                  <p className={`mt-3 text-sm leading-7 ${theme.muted}`}>
                    {branch.deskripsi ||
                      "Kelola operasional harian, pelayanan pelanggan, dan aktivitas tim di cabang ini."}
                  </p>
                </div>

                <div className="flex size-24 shrink-0 items-center justify-center self-start rounded-2xl border border-[#C9A23F]/25 bg-[#C9A23F]/10 text-3xl font-bold tracking-wider text-[#C9A23F] md:size-28">
                  {branchInitials}
                </div>
              </div>

              <div
                className={`relative mt-7 grid gap-6 border-t pt-6 md:grid-cols-2 ${theme.border}`}
              >
                <div className="flex items-start gap-3">
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#C9A23F]/10 text-[#C9A23F]">
                    <MapPin size={19} />
                  </div>

                  <div className="min-w-0">
                    <p className={`text-xs ${theme.muted}`}>Alamat cabang</p>
                    <p className="mt-1.5 text-sm font-medium leading-6">
                      {branch.alamat || "Alamat belum diatur."}
                    </p>
                  </div>
                </div>

                <div className="flex min-w-0 items-start gap-3">
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#C9A23F]/10 text-[#C9A23F]">
                    <Clock3 size={19} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <OperationalHours
                      value={branch.jamOperasional}
                      isLight={isLight}
                      currentDay={normalizedCurrentDay}
                    />
                  </div>
                </div>
              </div>

              {branch.whatsapp && (
                <div className={`mt-6 border-t pt-5 ${theme.border}`}>
                  <div className="flex items-start gap-3">
                    <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-[#C9A23F]/10 text-[#C9A23F]">
                      <ExternalLink size={16} />
                    </div>

                    <div>
                      <p className={`text-xs ${theme.muted}`}>
                        WhatsApp cabang
                      </p>
                      <p className="mt-1.5 text-sm font-medium">
                        {branch.whatsapp}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </section>

            {/* Ringkasan operasional */}
            <section>
              <div className="mb-5 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
                <div>
                  <h3 className="text-lg font-bold sm:text-xl">
                    Ringkasan operasional
                  </h3>
                  <p className={`mt-1 text-sm ${theme.muted}`}>
                    Informasi utama untuk membantu aktivitas cabang.
                  </p>
                </div>

                <span className={`text-xs ${theme.subtle}`}>
                  Data berdasarkan cabang aktif
                </span>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {[
                  {
                    title: "Booking",
                    subtitle: "Jadwal pelanggan",
                    icon: CalendarDays,
                    value: "—",
                    note: "Data ditampilkan di menu Booking",
                  },
                  {
                    title: "Pendapatan",
                    subtitle: "Transaksi cabang",
                    icon: Wallet,
                    value: "—",
                    note: "Data ditampilkan melalui laporan",
                  },
                  {
                    title: "Tim cabang",
                    subtitle: "Barber dan karyawan",
                    icon: Users,
                    value: "—",
                    note: "Kelola melalui menu Karyawan",
                  },
                  {
                    title: "Performa",
                    subtitle: "Ringkasan aktivitas",
                    icon: TrendingUp,
                    value: "—",
                    note: "Lihat detail melalui menu Laporan",
                  },
                ].map((stat) => {
                  const Icon = stat.icon;

                  return (
                    <div
                      key={stat.title}
                      className={`rounded-2xl border p-5 transition hover:-translate-y-0.5 ${theme.surface}`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className={`text-xs ${theme.muted}`}>
                            {stat.title}
                          </p>
                          <p className="mt-1.5 text-sm font-semibold">
                            {stat.subtitle}
                          </p>
                        </div>

                        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#C9A23F]/10 text-[#C9A23F]">
                          <Icon size={19} />
                        </div>
                      </div>

                      <p className="mt-6 text-3xl font-bold tracking-tight">
                        {stat.value}
                      </p>

                      <p className={`mt-2 text-[11px] ${theme.subtle}`}>
                        {stat.note}
                      </p>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Akses operasional */}
            <section id="akses-operasional" className="scroll-mt-24">
              <div className="mb-5">
                <h3 className="text-lg font-bold sm:text-xl">
                  Akses operasional
                </h3>
                <p className={`mt-1 text-sm ${theme.muted}`}>
                  Pilih bagian yang ingin dikelola.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {navigationItems
                  .filter((item) => item.label !== "Dashboard")
                  .map((item) => {
                    const Icon = item.icon;

                    return (
                      <Link
                        key={item.label}
                        href={item.href}
                        className={`group flex items-start gap-4 rounded-2xl border p-5 transition hover:-translate-y-0.5 hover:border-[#C9A23F]/50 ${theme.surface}`}
                      >
                        <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#C9A23F]/10 text-[#C9A23F] transition group-hover:bg-[#C9A23F]/20">
                          <Icon size={21} />
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-sm font-semibold">
                              {item.label}
                            </p>

                            <ArrowUpRight
                              size={16}
                              className={`${theme.muted} transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#C9A23F]`}
                            />
                          </div>

                          <p
                            className={`mt-1.5 text-xs leading-5 ${theme.muted}`}
                          >
                            {item.description}
                          </p>
                        </div>
                      </Link>
                    );
                  })}
              </div>
            </section>

            {/* Informasi akses */}
            <section
              className={`rounded-2xl border p-5 sm:p-6 ${theme.surface}`}
            >
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-[#C9A23F]/10 text-[#C9A23F]">
                  <ShieldCheck size={23} />
                </div>

                <div className="flex-1">
                  <h3 className="text-sm font-bold">
                    Akses akun dan keamanan
                  </h3>
                  <p className={`mt-1.5 text-xs leading-6 ${theme.muted}`}>
                    Dashboard ini terikat pada cabang akun kamu. Akses data
                    dan perubahan operasional tetap divalidasi oleh server,
                    bukan hanya melalui tampilan.
                  </p>
                </div>

                <div
                  className={`inline-flex items-center gap-2 self-start rounded-lg px-3 py-2 text-xs font-semibold sm:self-center ${
                    isLight
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-emerald-500/10 text-emerald-400"
                  }`}
                >
                  <CheckCircle2 size={14} />
                  Akses terverifikasi
                </div>
              </div>
            </section>

            {/* Footer halaman */}
            <footer
              className={`flex flex-col justify-between gap-2 border-t pt-5 text-xs sm:flex-row sm:items-center ${theme.border} ${theme.subtle}`}
            >
              <p>
                © {new Date().getFullYear()} Masterpiece Barber Studio.
              </p>

              <p className="flex items-center gap-2">
                <span className="size-1.5 rounded-full bg-[#C9A23F]" />
                Panel administrasi cabang
              </p>
            </footer>
          </div>
        </div>
      </div>
    </main>
  );
}