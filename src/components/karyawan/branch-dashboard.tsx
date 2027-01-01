import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowUpRight,
  CalendarDays,
  Clock3,
  MapPin,
  MessageSquareText,
  Scissors,
  ShieldCheck,
  UserRound,
} from "lucide-react";

import { requireUser } from "@/lib/authorization";
import { connectDB } from "@/lib/db";
import Branch from "@/models/branch";

interface KaryawanBranchDashboardProps {
  slug: string;
}

export const dynamic = "force-dynamic";

export default async function KaryawanBranchDashboard({ slug }: KaryawanBranchDashboardProps) {
  const user = await requireUser();

  if (user.role !== "karyawan") {
    redirect(user.role === "super_admin" ? "/super-admin" : "/admin");
  }

  if (!user.branchId) {
    redirect("/login");
  }

  if (slug !== "cabang-1" && slug !== "cabang-2") {
    redirect("/karyawan");
  }

  await connectDB();

  const branch = await Branch.findOne({
    slug,
    aktif: true,
  })
    .select("_id nama slug alamat deskripsi")
    .lean();

  if (!branch) {
    redirect("/karyawan");
  }

  // Jangan hanya mengandalkan slug pada URL.
  // Pastikan cabang benar-benar milik akun yang sedang login.
  if (user.branchId !== branch._id.toString()) {
    redirect("/karyawan");
  }

  const isGraphite = branch.slug === "cabang-2";

  const menus = [
    {
      title: "Booking Saya",
      description: "Lihat jadwal pelanggan dan booking yang ditugaskan kepada kamu.",
      href: "/karyawan/booking",
      icon: CalendarDays,
      number: "01",
    },
    {
      title: "Profil Saya",
      description: "Perbarui informasi profesional yang ditampilkan kepada pelanggan.",
      href: "/karyawan/profile",
      icon: UserRound,
      number: "02",
    },
    {
      title: "Ulasan Saya",
      description: "Pantau penilaian pelanggan dan tanggapi ulasan yang masuk.",
      href: "/karyawan/ulasan",
      icon: MessageSquareText,
      number: "03",
    },
  ];

  return (
    <div className="space-y-7">
      {/* Heading */}
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[var(--ky-redup)]">
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--ky-aksen)]" />
            Portal karyawan
          </div>

          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Dashboard</h1>

          <p className="mt-2 max-w-xl text-sm leading-6 text-[var(--ky-redup)]">
            Selamat bekerja, {user.name}. Kelola informasi profesional dan pantau aktivitas yang
            ditugaskan kepada kamu.
          </p>
        </div>

        <div className="inline-flex w-fit items-center gap-2 rounded-full border border-[var(--ky-batas)] bg-[var(--ky-permukaan)] px-3 py-2 text-xs font-medium text-[var(--ky-halus)]">
          <ShieldCheck size={15} className="text-[var(--ky-aksen)]" />
          Akun karyawan aktif
        </div>
      </header>

      {/* Branch hero */}
      <section className="relative isolate overflow-hidden rounded-3xl border border-[var(--ky-batas)] bg-[var(--ky-permukaan)] p-5 sm:p-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-12 -top-16 -z-10 h-56 w-56 rounded-full bg-[var(--ky-aksen)]/10 blur-3xl"
        />

        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--ky-redup)]">
              Cabang tempat bekerja
            </p>

            <h2 className="mt-3 text-2xl font-bold leading-tight sm:text-4xl">{branch.nama}</h2>

            <p className="mt-3 max-w-xl text-sm leading-6 text-[var(--ky-redup)]">
              {branch.deskripsi ||
                "Berikan pelayanan terbaik, jaga kualitas hasil potong, dan bantu pelanggan mendapatkan pengalaman terbaik."}
            </p>

            {branch.alamat && (
              <div className="mt-5 flex items-start gap-2 text-sm text-[var(--ky-halus)]">
                <MapPin size={17} className="mt-0.5 shrink-0 text-[var(--ky-aksen)]" />
                <span>{branch.alamat}</span>
              </div>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-3 rounded-2xl border border-[var(--ky-batas)] bg-[var(--ky-dasar)]/70 p-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--ky-aksen)]/15 text-[var(--ky-aksen)]">
              <Scissors size={23} />
            </div>

            <div>
              <p className="text-xs text-[var(--ky-redup)]">Identitas cabang</p>
              <p className="mt-1 font-semibold">{isGraphite ? "Graphite Gold" : "Warm Ivory"}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Menu utama */}
      <section>
        <div className="mb-4 flex items-end justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold sm:text-xl">Akses cepat</h2>
            <p className="mt-1 text-sm text-[var(--ky-redup)]">Pilih menu sesuai kebutuhan kamu.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {menus.map((item) => {
            const Icon = item.icon;

            return (
              <Link
                key={item.href}
                href={item.href}
                className="group flex min-h-[220px] flex-col rounded-2xl border border-[var(--ky-batas)] bg-[var(--ky-permukaan)] p-5 transition duration-200 hover:-translate-y-1 hover:border-[var(--ky-aksen)]/70 hover:shadow-lg hover:shadow-black/5 sm:p-6"
              >
                <div className="flex items-start justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[var(--ky-batas)] bg-[var(--ky-dasar)] text-[var(--ky-aksen)] transition-colors group-hover:border-[var(--ky-aksen)]/50">
                    <Icon size={22} />
                  </div>

                  <span className="text-xs font-semibold tracking-widest text-[var(--ky-redup)]">
                    {item.number}
                  </span>
                </div>

                <h3 className="mt-5 text-base font-bold">{item.title}</h3>

                <p className="mt-2 flex-1 text-sm leading-6 text-[var(--ky-redup)]">
                  {item.description}
                </p>

                <div className="mt-5 flex items-center gap-2 text-sm font-semibold text-[var(--ky-halus)] transition-colors group-hover:text-[var(--ky-aksen)]">
                  Buka menu
                  <ArrowUpRight
                    size={16}
                    className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Informasi aktivitas */}
      <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="flex gap-4 rounded-2xl border border-[var(--ky-batas)] bg-[var(--ky-permukaan)] p-5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--ky-aksen)]/15 text-[var(--ky-aksen)]">
            <CalendarDays size={21} />
          </div>

          <div>
            <h3 className="font-semibold">Jadwal kerja</h3>
            <p className="mt-1 text-sm leading-6 text-[var(--ky-redup)]">
              Periksa booking yang ditugaskan kepada kamu untuk mengetahui jadwal dan kebutuhan
              pelanggan.
            </p>
            <Link
              href="/karyawan/booking"
              className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-[var(--ky-halus)] hover:text-[var(--ky-aksen)]"
            >
              Lihat booking <ArrowUpRight size={15} />
            </Link>
          </div>
        </div>

        <div className="flex gap-4 rounded-2xl border border-[var(--ky-batas)] bg-[var(--ky-permukaan)] p-5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--ky-aksen)]/15 text-[var(--ky-aksen)]">
            <Clock3 size={21} />
          </div>

          <div>
            <h3 className="font-semibold">Informasi akun</h3>
            <p className="mt-1 text-sm leading-6 text-[var(--ky-redup)]">
              Gunakan akun pribadi kamu untuk melihat informasi pekerjaan. Data booking tetap
              dikelola oleh admin cabang.
            </p>
            <Link
              href="/karyawan/profile"
              className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-[var(--ky-halus)] hover:text-[var(--ky-aksen)]"
            >
              Buka profil <ArrowUpRight size={15} />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
