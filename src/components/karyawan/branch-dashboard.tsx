import Image from "next/image";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, Clock3, MapPin, Scissors } from "lucide-react";

import { requireUser } from "@/lib/authorization";
import { connectDB } from "@/lib/db";
import Branch from "@/models/branch";
import LogoutButton from "@/components/auth/logout-button";

export const dynamic = "force-dynamic";

interface KaryawanBranchDashboardProps {
  slug: string;
}

export default async function KaryawanBranchDashboard({ slug }: KaryawanBranchDashboardProps) {
  const user = await requireUser();

  if (user.role !== "karyawan") {
    redirect(user.role === "super_admin" ? "/super-admin" : "/admin");
  }

  await connectDB();

  const branch = await Branch.findOne({
    slug,
    aktif: true,
  })
    .select("_id nama slug alamat jamOperasional deskripsi")
    .lean();

  if (!branch) {
    notFound();
  }

  const actualBranchId = branch._id.toString();

  // Karyawan hanya boleh membuka cabang yang ditetapkan pada akunnya.
  if (user.branchId !== actualBranchId) {
    redirect("/karyawan");
  }

  return (
    <main className="min-h-screen bg-[#18191B] px-5 py-8 text-[#F3F4F6] sm:px-8 lg:px-12">
      <div className="mx-auto max-w-6xl">
        <header className="flex flex-col justify-between gap-5 border-b border-white/10 pb-7 sm:flex-row sm:items-center">
          <div>
            <Image
              src="/logo/logo-horizontal-white.svg"
              alt="Masterpiece Barber Studio"
              width={180}
              height={57}
              className="mb-5 h-auto w-44"
            />
            <Link
              href="/karyawan"
              className="mb-5 inline-flex items-center gap-2 text-sm text-[#B8BDC4] transition hover:text-[#C9A23F]"
            >
              <ArrowLeft size={16} />
              Dashboard karyawan
            </Link>

            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.24em] text-[#C9A23F]">
              <Scissors size={15} />
              Masterpiece Barber
            </div>

            <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
              {branch.nama}
            </h1>

            <p className="mt-2 text-sm text-[#B8BDC4]">Dashboard karyawan dan pelayanan barber.</p>
          </div>

          <LogoutButton />
        </header>

        <section className="py-10">
          <div className="rounded-2xl border border-[#C9A23F]/20 bg-[#C9A23F]/[0.04] p-6 sm:p-8">
            <p className="text-sm font-medium text-[#C9A23F]">AREA KARYAWAN</p>

            <h2 className="mt-3 text-2xl font-semibold">Selamat bekerja, {user.name}</h2>

            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              <div className="flex items-start gap-3">
                <MapPin size={19} className="mt-1 shrink-0 text-[#C9A23F]" />
                <div>
                  <p className="text-sm text-[#B8BDC4]">Alamat cabang</p>
                  <p className="mt-1 text-sm leading-6">{branch.alamat}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock3 size={19} className="mt-1 shrink-0 text-[#C9A23F]" />
                <div>
                  <p className="text-sm text-[#B8BDC4]">Jam operasional</p>
                  <p className="mt-1 text-sm leading-6">{branch.jamOperasional}</p>
                </div>
              </div>
            </div>

            {branch.deskripsi && (
              <p className="mt-6 text-sm leading-7 text-[#B8BDC4]">{branch.deskripsi}</p>
            )}
          </div>

          <div className="mt-8">
            <h2 className="text-xl font-semibold">Aktivitas pelayanan</h2>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <article className="rounded-2xl border border-white/10 p-6">
                <Scissors size={22} className="text-[#C9A23F]" />
                <h3 className="mt-4 font-semibold">Antrean pelanggan</h3>
                <p className="mt-2 text-sm leading-6 text-[#B8BDC4]">
                  Area untuk melihat pelanggan yang perlu dilayani. Integrasi data antrean akan
                  dibuat berikutnya.
                </p>
              </article>

              <article className="rounded-2xl border border-white/10 p-6">
                <Clock3 size={22} className="text-[#C9A23F]" />
                <h3 className="mt-4 font-semibold">Jadwal dan riwayat</h3>
                <p className="mt-2 text-sm leading-6 text-[#B8BDC4]">
                  Area untuk melihat jadwal kerja dan riwayat pelayanan setelah modul terkait
                  tersedia.
                </p>
              </article>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
