import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import {
  Activity,
  ArrowUpRight,
  CalendarDays,
  CheckCircle2,
  Clock3,
  MapPin,
  Scissors,
  Settings2,
  ShieldCheck,
  TrendingUp,
  Users,
} from "lucide-react";

import { requireUser } from "@/lib/authorization";
import { connectDB } from "@/lib/db";
import Branch from "@/models/branch";

export const instant = false;

const shortcuts = [
  {
    title: "Booking",
    description: "Lihat dan kelola jadwal pelanggan.",
    href: "/admin/booking",
    icon: CalendarDays,
  },
  {
    title: "Karyawan",
    description: "Kelola akun dan tim cabang.",
    href: "/admin/karyawan",
    icon: Users,
  },
  {
    title: "Layanan",
    description: "Lihat layanan dan harga.",
    href: "/admin/layanan",
    icon: Scissors,
  },
  {
    title: "Laporan",
    description: "Pantau pendapatan dan performa cabang.",
    href: "/admin/laporan",
    icon: TrendingUp,
  },
  {
    title: "Pengaturan Cabang",
    description: "Atur alamat, jam operasional, dan WhatsApp kantor.",
    href: "/admin/pengaturan",
    icon: Settings2,
  },
];

const stats = [
  {
    title: "Booking",
    description: "Jadwal pelanggan",
    value: "—",
    note: "Data booking belum terhubung",
    icon: CalendarDays,
  },
  {
    title: "Pendapatan",
    description: "Transaksi cabang",
    value: "—",
    note: "Data transaksi belum terhubung",
    icon: TrendingUp,
  },
  {
    title: "Karyawan",
    description: "Tim operasional",
    value: "—",
    note: "Data karyawan belum terhubung",
    icon: Users,
  },
  {
    title: "Performa",
    description: "Aktivitas operasional",
    value: "—",
    note: "Data laporan belum terhubung",
    icon: Activity,
  },
];

export default function AdminPage() {
  return (
    <Suspense fallback={<AdminDashboardSkeleton />}>
      <AdminDashboard />
    </Suspense>
  );
}

async function AdminDashboard() {
  const user = await requireUser();

  if (user.role !== "admin") {
    redirect(user.role === "super_admin" ? "/super-admin" : "/karyawan");
  }

  if (!user.branchId) {
    redirect("/login");
  }

  await connectDB();

  const branch = await Branch.findOne({
    _id: user.branchId,
    aktif: true,
  })
    .select("_id nama slug alamat jamOperasional whatsapp deskripsi")
    .lean();

  if (!branch) {
    redirect("/login");
  }

  const branchInitials = branch.nama
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word.charAt(0))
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
    <div className="space-y-8">
      {/* Header dashboard */}
      <section className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div className="min-w-0">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[var(--ad-aksen)]/25 bg-[var(--ad-aksen)]/10 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--ad-aksen)]">
            <Activity size={14} />
            Dashboard operasional
          </div>

          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Selamat datang, {user.name.split(/\s+/)[0]}.
          </h1>

          <p className="mt-2 max-w-xl text-sm leading-6 text-[var(--ad-halus)]">
            Pantau aktivitas dan kelola operasional{" "}
            <span className="font-semibold text-[var(--ad-teks)]">{branch.nama}</span> melalui satu
            dashboard.
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-3 rounded-xl border border-[var(--ad-batas)] bg-[var(--ad-permukaan)] px-4 py-3">
          <div className="flex size-10 items-center justify-center rounded-xl bg-[var(--ad-aksen)]/10 text-[var(--ad-aksen)]">
            <CalendarDays size={19} />
          </div>

          <div>
            <p className="text-[10px] text-[var(--ad-redup)]">Tanggal hari ini</p>
            <p className="mt-1 text-xs font-semibold sm:text-sm">{currentDate}</p>
          </div>
        </div>
      </section>

      {/* Informasi cabang */}
      <section className="relative overflow-hidden rounded-2xl border border-[var(--ad-batas)] bg-[var(--ad-permukaan)] p-5 sm:p-7">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-20 size-64 rounded-full bg-[var(--ad-aksen)]/[0.08] blur-3xl"
        />

        <div className="relative flex flex-col justify-between gap-6 sm:flex-row sm:items-start">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-md bg-[var(--ad-aksen)]/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--ad-aksen)]">
                Cabang operasional
              </span>

              <span className="inline-flex items-center gap-1.5 rounded-md bg-emerald-500/10 px-2.5 py-1 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 size={12} />
                Aktif
              </span>
            </div>

            <h2 className="mt-4 text-xl font-bold tracking-tight sm:text-2xl">{branch.nama}</h2>

            <p className="mt-3 max-w-2xl text-sm leading-6 text-[var(--ad-halus)]">
              {branch.deskripsi ||
                "Kelola pelayanan pelanggan, jadwal booking, layanan, dan aktivitas tim di cabang ini."}
            </p>
          </div>

          <div className="flex size-16 shrink-0 items-center justify-center rounded-2xl border border-[var(--ad-aksen)]/25 bg-[var(--ad-aksen)]/10 text-xl font-bold tracking-wider text-[var(--ad-aksen)] sm:size-20">
            {branchInitials}
          </div>
        </div>

        <div className="relative mt-6 grid gap-5 border-t border-[var(--ad-batas)] pt-5 sm:grid-cols-2">
          <div className="flex items-start gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[var(--ad-aksen)]/10 text-[var(--ad-aksen)]">
              <MapPin size={18} />
            </div>

            <div className="min-w-0">
              <p className="text-xs text-[var(--ad-redup)]">Alamat cabang</p>
              <p className="mt-1.5 text-sm font-medium leading-6">
                {branch.alamat || "Alamat belum diatur."}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[var(--ad-aksen)]/10 text-[var(--ad-aksen)]">
              <Clock3 size={18} />
            </div>

            <div className="min-w-0">
              <p className="text-xs text-[var(--ad-redup)]">Jam operasional</p>
              <p className="mt-1.5 text-sm font-medium leading-6">
                {branch.jamOperasional || "Jam operasional belum diatur."}
              </p>
            </div>
          </div>
        </div>

        {branch.whatsapp && (
          <div className="relative mt-5 border-t border-[var(--ad-batas)] pt-4">
            <p className="text-xs text-[var(--ad-redup)]">WhatsApp cabang</p>
            <p className="mt-1.5 text-sm font-medium">{branch.whatsapp}</p>
          </div>
        )}
      </section>

      {/* Ringkasan operasional */}
      <section>
        <div className="mb-5">
          <h2 className="text-lg font-bold sm:text-xl">Ringkasan operasional</h2>
          <p className="mt-1 text-sm text-[var(--ad-halus)]">Gambaran aktivitas utama cabang.</p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => {
            const Icon = stat.icon;

            return (
              <article
                key={stat.title}
                className="rounded-2xl border border-[var(--ad-batas)] bg-[var(--ad-permukaan)] p-5 transition-transform duration-200 hover:-translate-y-0.5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs text-[var(--ad-redup)]">{stat.title}</p>
                    <p className="mt-1.5 text-sm font-semibold">{stat.description}</p>
                  </div>

                  <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[var(--ad-aksen)]/10 text-[var(--ad-aksen)]">
                    <Icon size={19} />
                  </div>
                </div>

                <p className="mt-6 text-3xl font-bold tracking-tight">{stat.value}</p>

                <p className="mt-2 text-[11px] text-[var(--ad-redup)]">{stat.note}</p>
              </article>
            );
          })}
        </div>
      </section>

      {/* Akses operasional */}
      <section>
        <div className="mb-5">
          <h2 className="text-lg font-bold sm:text-xl">Akses operasional</h2>
          <p className="mt-1 text-sm text-[var(--ad-halus)]">
            Pilih menu untuk mengelola aktivitas cabang.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-5">
          {shortcuts.map((item) => {
            const Icon = item.icon;

            return (
              <Link
                key={item.href}
                href={item.href}
                className="group flex min-w-0 items-start gap-4 rounded-2xl border border-[var(--ad-batas)] bg-[var(--ad-permukaan)] p-5 transition-colors hover:border-[var(--ad-aksen)]/60 hover:bg-[var(--ad-permukaan-hover)]"
              >
                <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[var(--ad-aksen)]/10 text-[var(--ad-aksen)]">
                  <Icon size={21} />
                </div>

                <div className="min-w-0 flex-1">
                  <h3 className="text-sm font-semibold">{item.title}</h3>
                  <p className="mt-1.5 text-xs leading-5 text-[var(--ad-halus)]">
                    {item.description}
                  </p>
                </div>

                <ArrowUpRight
                  size={17}
                  className="shrink-0 text-[var(--ad-redup)] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[var(--ad-aksen)]"
                />
              </Link>
            );
          })}
        </div>
      </section>

      {/* Informasi keamanan */}
      <section className="flex flex-col gap-4 rounded-2xl border border-[var(--ad-batas)] bg-[var(--ad-permukaan)] p-5 sm:flex-row sm:items-center sm:p-6">
        <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-[var(--ad-aksen)]/10 text-[var(--ad-aksen)]">
          <ShieldCheck size={23} />
        </div>

        <div className="min-w-0 flex-1">
          <h2 className="text-sm font-bold">Akses akun dan keamanan</h2>
          <p className="mt-1.5 text-xs leading-6 text-[var(--ad-halus)]">
            Dashboard menggunakan cabang yang terikat pada akun kamu. Pembatasan akses data tetap
            harus divalidasi oleh server pada setiap API, bukan hanya melalui tampilan.
          </p>
        </div>

        <div className="inline-flex shrink-0 items-center gap-2 self-start rounded-lg bg-emerald-500/10 px-3 py-2 text-xs font-semibold text-emerald-600 dark:text-emerald-400 sm:self-center">
          <CheckCircle2 size={14} />
          Akses terverifikasi
        </div>
      </section>

      <footer className="flex flex-col justify-between gap-2 border-t border-[var(--ad-batas)] pt-5 text-xs text-[var(--ad-redup)] sm:flex-row sm:items-center">
        <p>© {new Date().getFullYear()} Masterpiece Barber Studio.</p>

        <p className="flex items-center gap-2">
          <span className="size-1.5 rounded-full bg-[var(--ad-aksen)]" />
          Panel administrasi cabang
        </p>
      </footer>
    </div>
  );
}

function AdminDashboardSkeleton() {
  return (
    <div role="status" aria-label="Memuat dashboard" className="space-y-6">
      <div className="h-28 animate-pulse rounded-2xl bg-[var(--ad-permukaan)]" />
      <div className="h-64 animate-pulse rounded-2xl bg-[var(--ad-permukaan)]" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <div key={index} className="h-36 animate-pulse rounded-2xl bg-[var(--ad-permukaan)]" />
        ))}
      </div>
      <span className="sr-only">Memuat data dashboard...</span>
    </div>
  );
}
