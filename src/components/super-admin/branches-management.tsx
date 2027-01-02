"use client";

import Link from "next/link";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Clock3,
  MapPin,
  ShieldCheck,
  Store,
} from "lucide-react";

type BranchItem = {
  _id: string;
  nama: string;
  slug: string;
  alamat: string;
  jamOperasional: string;
  whatsapp: string;
  foto: string;
  deskripsi: string;
  aktif: boolean;
  urutan: number;
  createdAt?: string;
  updatedAt?: string;
};

type BranchesManagementProps = {
  initialBranches?: BranchItem[];
};

const BRANCHES = [
  {
    slug: "cabang-1",
    nama: "Masterpiece Barber Cisurupan",
    lokasi: "Cisurupan, Garut",
    deskripsi:
      "Suasana monokrom terang dengan interior bersih dan pencahayaan LED dingin untuk pengalaman grooming yang nyaman.",
    tema: "bg-[#F3F4F6] text-[#18191B]",
    nomor: "01",
    adminUrl: "/admin/cabang-1",
  },
  {
    slug: "cabang-2",
    nama: "Masterpiece Barber Tarogong Kidul",
    lokasi: "Tarogong Kidul, Garut",
    deskripsi:
      "Interior modern bernuansa abu-abu gelap dengan aksen pencahayaan hangat dan karakter yang elegan.",
    tema: "bg-[#242528] text-[#F3F4F6]",
    nomor: "02",
    adminUrl: "/admin/cabang-2",
  },
] as const;

export default function BranchesManagement({ initialBranches = [] }: BranchesManagementProps) {
  const branches = BRANCHES.map((branch) => {
    const serverBranch = initialBranches.find((item) => item.slug === branch.slug);

    return {
      ...branch,
      alamat: serverBranch?.alamat || branch.lokasi,
      jamOperasional: serverBranch?.jamOperasional || "Lihat jadwal operasional",
      aktif: serverBranch?.aktif ?? true,
    };
  });

  const activeCount = branches.filter((branch) => branch.aktif).length;

  return (
    <main className="min-h-screen space-y-8 bg-[var(--sa-dasar)] p-4 text-[var(--sa-teks)] sm:p-6 lg:p-8">
      <header className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0">
          <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--sa-aksen)]">
            <Store size={16} />
            Super Admin
          </div>

          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Manajemen Cabang</h1>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--sa-halus)]">
            Pilih cabang untuk mengelola operasional, booking, karyawan, layanan, laporan, dan
            pengaturan.
          </p>
        </div>

        <div className="inline-flex min-h-11 w-fit shrink-0 items-center gap-2 rounded-xl border border-[var(--sa-aksen)]/20 bg-[var(--sa-aksen)]/10 px-4 py-3 text-sm font-semibold text-[var(--sa-aksen)]">
          <ShieldCheck size={18} />
          Akses penuh sistem
        </div>
      </header>

      {/* Ringkasan */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="flex min-h-32 items-center justify-between gap-4 rounded-2xl border border-white/8 bg-[var(--sa-panel)] p-5">
          <div>
            <p className="text-sm text-[var(--sa-halus)]">Total Cabang</p>
            <p className="mt-3 text-3xl font-bold tabular-nums">{branches.length}</p>
            <p className="mt-1 text-xs text-[var(--sa-redup)]">Terdaftar dalam aplikasi</p>
          </div>
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--sa-aksen)]/10 text-[var(--sa-aksen)]">
            <Building2 size={21} />
          </div>
        </div>

        <div className="flex min-h-32 items-center justify-between gap-4 rounded-2xl border border-white/8 bg-[var(--sa-panel)] p-5">
          <div>
            <p className="text-sm text-[var(--sa-halus)]">Cabang Aktif</p>
            <p className="mt-3 text-3xl font-bold tabular-nums text-emerald-400">{activeCount}</p>
            <p className="mt-1 text-xs text-[var(--sa-redup)]">Siap dikelola</p>
          </div>
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400">
            <CheckCircle2 size={21} />
          </div>
        </div>

        <div className="flex min-h-32 items-center justify-between gap-4 rounded-2xl border border-white/8 bg-[var(--sa-panel)] p-5">
          <div>
            <p className="text-sm text-[var(--sa-halus)]">Hak Akses</p>
            <p className="mt-3 text-xl font-bold">Super Admin</p>
            <p className="mt-1 text-xs text-[var(--sa-redup)]">Seluruh cabang dan fitur</p>
          </div>
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--sa-aksen)]/10 text-[var(--sa-aksen)]">
            <ShieldCheck size={21} />
          </div>
        </div>
      </section>

      {/* Pemilihan cabang */}
      <section className="space-y-5">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-lg font-bold">Pilih Cabang</h2>
            <p className="mt-1 text-sm text-[var(--sa-halus)]">
              Pilih salah satu cabang untuk membuka dashboard administrasi.
            </p>
          </div>
          <p className="text-xs text-[var(--sa-redup)]">{branches.length} cabang tersedia</p>
        </div>

        <div className="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-2 lg:gap-6">
          {branches.map((branch) => (
            <Link
              key={branch.slug}
              href={branch.adminUrl}
              aria-label={`Buka dashboard ${branch.nama}`}
              className="group flex min-w-0 rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-[var(--sa-aksen)] focus-visible:ring-offset-4 focus-visible:ring-offset-[var(--sa-dasar)]"
            >
              <article className="flex min-h-full w-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-[var(--sa-panel)] transition duration-200 group-hover:-translate-y-1 group-hover:border-[var(--sa-aksen)]/50 group-hover:shadow-xl group-hover:shadow-black/15">
                {/* Header kartu: struktur dan tinggi konsisten */}
                <div
                  className={`relative flex min-h-[244px] flex-col overflow-hidden p-6 sm:p-7 ${branch.tema}`}
                >
                  <span className="pointer-events-none absolute -right-3 -top-8 select-none text-[136px] font-black leading-none opacity-[0.055]">
                    {branch.nomor}
                  </span>

                  <div className="relative flex items-center justify-between gap-3">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#C9A23F] text-[#18191B]">
                      <Store size={23} />
                    </div>

                    <span className="inline-flex min-h-8 items-center gap-2 rounded-full border border-current/10 bg-black/5 px-3 py-1 text-xs font-semibold">
                      <span
                        className={`h-2 w-2 rounded-full ${
                          branch.aktif ? "bg-emerald-500" : "bg-red-500"
                        }`}
                      />
                      {branch.aktif ? "Aktif" : "Nonaktif"}
                    </span>
                  </div>

                  <div className="relative mt-auto pt-7">
                    <p className="text-[11px] font-bold uppercase tracking-[0.2em] opacity-60">
                      CABANG {branch.nomor}
                    </p>

                    <h3 className="mt-2 min-h-[3.75rem] max-w-md text-2xl font-bold leading-tight sm:text-[27px]">
                      {branch.nama}
                    </h3>

                    <div className="mt-3 flex items-center gap-2 text-sm opacity-75">
                      <MapPin size={16} className="shrink-0" />
                      <span>{branch.lokasi}</span>
                    </div>
                  </div>
                </div>

                {/* Isi kartu: area konten fleksibel */}
                <div className="flex flex-1 flex-col p-6 sm:p-7">
                  <div className="min-h-[100px]">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[var(--sa-redup)]">
                      Tentang Cabang
                    </p>
                    <p className="mt-3 text-sm leading-6 text-[var(--sa-halus)]">
                      {branch.deskripsi}
                    </p>
                  </div>

                  <div className="mt-5 flex min-h-[76px] items-center gap-3 rounded-xl border border-white/8 bg-[var(--sa-dasar)] px-4 py-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[var(--sa-aksen)]/10 text-[var(--sa-aksen)]">
                      <Clock3 size={19} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs text-[var(--sa-redup)]">Jam Operasional</p>
                      <p className="mt-1 break-words text-sm font-medium">
                        {branch.jamOperasional}
                      </p>
                    </div>
                  </div>

                  {/* Footer selalu berada di bagian bawah */}
                  <div className="mt-auto pt-6">
                    <div className="flex min-h-[68px] items-center justify-between gap-3 border-t border-white/8 pt-5">
                      <div className="min-w-0">
                        <p className="text-sm font-semibold">Dashboard Cabang</p>
                        <p className="mt-1 text-xs leading-5 text-[var(--sa-redup)]">
                          Kelola seluruh operasional cabang
                        </p>
                      </div>

                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--sa-aksen)] text-[#18191B] transition-transform group-hover:translate-x-1">
                        <ArrowRight size={20} />
                      </span>
                    </div>
                  </div>
                </div>
              </article>
            </Link>
          ))}
        </div>
      </section>

      <footer className="border-t border-white/8 pt-5">
        <p className="text-xs leading-5 text-[var(--sa-redup)]">
          Daftar dan identitas cabang ditetapkan oleh developer. Super Admin mengelola operasional
          melalui dashboard masing-masing cabang.
        </p>
      </footer>
    </main>
  );
}
