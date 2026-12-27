import Image from "next/image";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import {
  Activity,
  ArrowDownRight,
  ArrowLeft,
  ArrowUpRight,
  CalendarDays,
  CheckCircle2,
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

export const dynamic = "force-dynamic";

interface BranchDashboardProps {
  slug: string;
}

interface NavigationItem {
  label: string;
  description: string;
  icon: LucideIcon;
  href: string;
  available: boolean;
}

const navigationItems: NavigationItem[] = [
  {
    label: "Dashboard",
    description: "Ringkasan operasional",
    icon: LayoutDashboard,
    href: "",
    available: true,
  },
  {
    label: "Booking",
    description: "Jadwal pelanggan",
    icon: CalendarDays,
    href: "#booking",
    available: false,
  },
  {
    label: "Karyawan",
    description: "Tim cabang",
    icon: Users,
    href: "#karyawan",
    available: false,
  },
  {
    label: "Layanan",
    description: "Layanan dan harga",
    icon: Scissors,
    href: "#layanan",
    available: false,
  },
  {
    label: "Laporan",
    description: "Ringkasan performa",
    icon: TrendingUp,
    href: "#laporan",
    available: false,
  },
  {
    label: "Pengaturan",
    description: "Informasi cabang",
    icon: Settings2,
    href: "#informasi-cabang",
    available: true,
  },
];

export default async function BranchDashboard({ slug }: BranchDashboardProps) {
  const user = await requireUser();

  // Dashboard ini khusus untuk admin kasir.
  if (user.role === "super_admin") {
    redirect("/super-admin");
  }

  if (user.role !== "admin") {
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

  // Admin hanya boleh mengakses cabang yang terikat pada akunnya.
  if (user.branchId !== actualBranchId) {
    redirect("/admin");
  }

  // Cabang Cisurupan menggunakan tema terang.
  // Cabang Tarogong Kidul menggunakan tema graphite gelap.
  const isLight = slug === "cabang-1";

  const theme = {
    page: isLight ? "bg-[#F3F4F6] text-[#18191B]" : "bg-[#18191B] text-[#F3F4F6]",
    sidebar: isLight ? "border-[#DDE0E4] bg-white" : "border-white/[0.08] bg-[#202124]",
    surface: isLight ? "border-[#E0E3E7] bg-white" : "border-white/[0.08] bg-[#222427]",
    muted: isLight ? "text-[#666B73]" : "text-[#AEB3BB]",
    subtle: isLight ? "text-[#858B94]" : "text-[#858B94]",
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

  const currentDate = new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  }).format(new Date());

  return (
    <main className={`min-h-screen ${theme.page}`}>
      <div className="mx-auto flex min-h-screen max-w-[1800px]">
        {/* Sidebar */}
        <aside className={`hidden w-[260px] shrink-0 flex-col border-r lg:flex ${theme.sidebar}`}>
          <div className={`border-b px-6 py-7 ${theme.border}`}>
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
                <p className={`mt-1 text-xs ${theme.muted}`}>Cabang operasional</p>
              </div>
            </div>
          </div>

          <nav className="flex-1 px-4 py-6">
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
                    href={
                      item.available
                        ? item.href
                          ? `/admin/${slug}${item.href}`
                          : `/admin/${slug}`
                        : `/admin/${slug}#fitur-mendatang`
                    }
                    title={
                      item.available ? item.description : `${item.description} — belum tersedia`
                    }
                    className={`group flex items-center gap-3 rounded-xl px-3 py-3 transition ${
                      isActive
                        ? "bg-[#C9A23F] text-[#18191B] shadow-sm"
                        : `${theme.muted} ${theme.hover}`
                    }`}
                  >
                    <Icon size={19} strokeWidth={1.8} />

                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-medium">{item.label}</span>
                      {!isActive && (
                        <span
                          className={`mt-0.5 block text-[10px] ${
                            isActive ? "text-[#18191B]/70" : theme.subtle
                          }`}
                        >
                          {item.description}
                        </span>
                      )}
                    </span>

                    {!item.available && (
                      <span
                        className={`size-1.5 rounded-full ${
                          isLight ? "bg-[#B8BDC4]" : "bg-[#666B73]"
                        }`}
                        aria-label="Belum tersedia"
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

          <div className={`border-t p-4 ${theme.border}`}>
            <div className="mb-4 flex items-center gap-3 px-2">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#C9A23F]/15 text-sm font-bold text-[#C9A23F]">
                {user.name.slice(0, 1).toUpperCase()}
              </div>

              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">{user.name}</p>
                <p className={`mt-1 text-xs ${theme.muted}`}>Admin cabang</p>
              </div>
            </div>

            <LogoutButton />
          </div>
        </aside>

        {/* Main content */}
        <div className="min-w-0 flex-1">
          {/* Top bar */}
          <header
            className={`sticky top-0 z-20 flex items-center justify-between gap-4 border-b px-5 py-4 backdrop-blur-xl sm:px-8 lg:px-10 ${
              isLight ? "border-[#E0E3E7] bg-white/90" : "border-white/[0.08] bg-[#18191B]/90"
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
                <p className={`text-xs ${theme.muted}`}>Masterpiece Barber Studio</p>
                <h1 className="truncate text-sm font-bold sm:text-base">Dashboard Operasional</h1>
              </div>
            </div>

            <div className="hidden items-center gap-2 sm:flex">
              <span className="size-2 rounded-full bg-emerald-500" />
              <span className={`text-xs ${theme.muted}`}>Cabang aktif</span>
            </div>

            <div className="lg:hidden">
              <LogoutButton />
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
                  <span className="font-semibold">{branch.nama}</span> melalui satu dashboard.
                </p>
              </div>

              <div
                className={`flex items-center gap-3 rounded-xl border px-4 py-3 ${theme.surface}`}
              >
                <div className="flex size-10 items-center justify-center rounded-lg bg-[#C9A23F]/10 text-[#C9A23F]">
                  <CalendarDays size={19} />
                </div>

                <div>
                  <p className={`text-[10px] ${theme.muted}`}>Tanggal hari ini</p>
                  <p className="mt-1 text-xs font-semibold sm:text-sm">{currentDate}</p>
                </div>
              </div>
            </section>

            {/* Branch identity */}
            <section
              className={`relative overflow-hidden rounded-2xl border p-6 sm:p-8 ${theme.surface}`}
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

                  <h3 className="mt-4 text-2xl font-bold sm:text-3xl">{branch.nama}</h3>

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
                className={`relative mt-7 grid gap-5 border-t pt-6 md:grid-cols-2 ${theme.border}`}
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

                <div className="flex items-start gap-3">
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#C9A23F]/10 text-[#C9A23F]">
                    <Clock3 size={19} />
                  </div>

                  <div className="min-w-0">
                    <p className={`text-xs ${theme.muted}`}>Jam operasional</p>
                    <p className="mt-1.5 text-sm font-medium leading-6">
                      {branch.jamOperasional || "Jam operasional belum diatur."}
                    </p>
                  </div>
                </div>
              </div>

              {branch.whatsapp && (
                <div className={`mt-5 border-t pt-5 ${theme.border}`}>
                  <p className={`text-xs ${theme.muted}`}>WhatsApp cabang</p>
                  <p className="mt-1.5 text-sm font-medium">{branch.whatsapp}</p>
                </div>
              )}
            </section>

            {/* Overview cards */}
            <section>
              <div className="mb-5 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
                <div>
                  <h3 className="text-lg font-bold sm:text-xl">Ringkasan operasional</h3>
                  <p className={`mt-1 text-sm ${theme.muted}`}>
                    Informasi utama untuk membantu aktivitas cabang.
                  </p>
                </div>

                <span className={`text-xs ${theme.subtle}`}>Data berdasarkan cabang aktif</span>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {[
                  {
                    title: "Booking",
                    subtitle: "Jadwal pelanggan",
                    icon: CalendarDays,
                    value: "—",
                    note: "Menunggu integrasi data",
                  },
                  {
                    title: "Pendapatan",
                    subtitle: "Transaksi cabang",
                    icon: Wallet,
                    value: "—",
                    note: "Menunggu integrasi transaksi",
                  },
                  {
                    title: "Tim cabang",
                    subtitle: "Barber dan karyawan",
                    icon: Users,
                    value: "—",
                    note: "Menunggu integrasi data",
                  },
                  {
                    title: "Performa",
                    subtitle: "Ringkasan aktivitas",
                    icon: TrendingUp,
                    value: "—",
                    note: "Menunggu integrasi laporan",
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
                          <p className={`text-xs ${theme.muted}`}>{stat.title}</p>
                          <p className="mt-1.5 text-sm font-semibold">{stat.subtitle}</p>
                        </div>

                        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#C9A23F]/10 text-[#C9A23F]">
                          <Icon size={19} />
                        </div>
                      </div>

                      <p className="mt-6 text-3xl font-bold tracking-tight">{stat.value}</p>

                      <p className={`mt-2 text-[11px] ${theme.subtle}`}>{stat.note}</p>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Operational shortcuts */}
            <section id="fitur-mendatang">
              <div className="mb-5">
                <h3 className="text-lg font-bold sm:text-xl">Akses operasional</h3>
                <p className={`mt-1 text-sm ${theme.muted}`}>Pilih bagian yang ingin dikelola.</p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {navigationItems
                  .filter((item) => item.label !== "Dashboard")
                  .map((item) => {
                    const Icon = item.icon;
                    const isSettings = item.label === "Pengaturan";

                    return (
                      <Link
                        key={item.label}
                        href={isSettings ? "#informasi-cabang" : `/admin/${slug}#fitur-mendatang`}
                        aria-disabled={!isSettings}
                        className={`group flex items-start gap-4 rounded-2xl border p-5 transition ${
                          theme.surface
                        } ${
                          !isSettings
                            ? "cursor-not-allowed opacity-75"
                            : "hover:border-[#C9A23F]/50"
                        }`}
                      >
                        <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#C9A23F]/10 text-[#C9A23F] transition group-hover:bg-[#C9A23F]/20">
                          <Icon size={21} />
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-sm font-semibold">{item.label}</p>

                            {isSettings ? (
                              <ArrowUpRight size={16} className={theme.muted} />
                            ) : (
                              <span className="rounded-md bg-black/[0.04] px-2 py-1 text-[9px] font-semibold text-[#858B94] dark:bg-white/[0.05]">
                                Segera
                              </span>
                            )}
                          </div>

                          <p className={`mt-1.5 text-xs leading-5 ${theme.muted}`}>
                            {item.description}
                          </p>
                        </div>
                      </Link>
                    );
                  })}
              </div>
            </section>

            {/* Access information */}
            <section
              id="informasi-cabang"
              className={`rounded-2xl border p-5 sm:p-6 ${theme.surface}`}
            >
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-[#C9A23F]/10 text-[#C9A23F]">
                  <ShieldCheck size={23} />
                </div>

                <div className="flex-1">
                  <h3 className="text-sm font-bold">Akses akun dan keamanan</h3>
                  <p className={`mt-1.5 text-xs leading-6 ${theme.muted}`}>
                    Dashboard ini terikat pada cabang akun kamu. Akses data dan perubahan
                    operasional harus tetap divalidasi oleh server, bukan hanya melalui tampilan.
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

            {/* Footer */}
            <footer
              className={`flex flex-col justify-between gap-2 border-t pt-5 text-xs sm:flex-row sm:items-center ${theme.border} ${theme.subtle}`}
            >
              <p>© {new Date().getFullYear()} Masterpiece Barber Studio.</p>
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
