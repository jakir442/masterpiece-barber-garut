import { redirect } from "next/navigation";
import { ArrowUpRight, MapPin, Scissors, Store } from "lucide-react";

import { requireUser } from "@/lib/authorization";
import { connectDB } from "@/lib/db";
import Branch from "@/models/branch";
import LogoutButton from "@/components/auth/logout-button";

export const instant = false;

export default async function AdminPage() {
  const user = await requireUser();

  await connectDB();

  const branches = await Branch.find({ aktif: true })
    .select("_id nama slug alamat deskripsi urutan")
    .sort({ urutan: 1, nama: 1 })
    .lean();

  // Admin hanya boleh masuk ke cabang yang ditugaskan.
  if (user.role === "admin") {
    if (!user.branchId) {
      redirect("/login");
    }

    const assignedBranch = branches.find((branch) => branch._id.toString() === user.branchId);

    if (!assignedBranch) {
      redirect("/login");
    }

    if (assignedBranch.slug === "cabang-1") {
      redirect("/admin/cabang-1");
    }

    if (assignedBranch.slug === "cabang-2") {
      redirect("/admin/cabang-2");
    }

    // Untuk cabang lain yang belum memiliki halaman.
    redirect("/login");
  }

  const branchRoutes: Record<string, string> = {
    "cabang-1": "/admin/cabang-1",
    "cabang-2": "/admin/cabang-2",
  };

  const availableBranches = branches.filter((branch) => branchRoutes[branch.slug]);

  return (
    <main className="min-h-screen bg-[#18191B] px-5 py-8 text-[#F3F4F6] sm:px-8 lg:px-12">
      <div className="mx-auto max-w-6xl">
        <header className="flex flex-col justify-between gap-5 border-b border-white/10 pb-7 sm:flex-row sm:items-center">
          <div>
            <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.24em] text-[#C9A23F]">
              <Scissors size={15} />
              Masterpiece Barber
            </div>

            <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Dashboard Admin</h1>

            <p className="mt-2 text-sm text-[#B8BDC4]">Selamat datang, {user.name}.</p>
          </div>

          <LogoutButton />
        </header>

        <section className="py-10">
          <p className="text-sm font-medium text-[#C9A23F]">MANAJEMEN CABANG</p>

          <h2 className="mt-2 text-2xl font-semibold">Pilih cabang operasional</h2>

          <p className="mt-2 max-w-xl text-sm leading-6 text-[#B8BDC4]">
            Pilih cabang untuk mengelola aktivitas operasional dan data barber shop.
          </p>

          {availableBranches.length === 0 ? (
            <div className="mt-8 rounded-2xl border border-white/10 bg-white/[0.03] p-6">
              <p className="font-medium">Belum ada cabang yang tersedia.</p>
              <p className="mt-2 text-sm text-[#B8BDC4]">
                Pastikan data cabang dengan slug cabang-1 dan cabang-2 sudah tersedia dan berstatus
                aktif.
              </p>
            </div>
          ) : (
            <div className="mt-8 grid gap-5 md:grid-cols-2">
              {availableBranches.map((branch) => (
                <a
                  key={branch._id.toString()}
                  href={branchRoutes[branch.slug]}
                  className="group rounded-2xl border border-white/10 bg-white/[0.03] p-6 transition hover:border-[#C9A23F]/50 hover:bg-white/[0.05] sm:p-8"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex size-12 items-center justify-center rounded-xl border border-[#C9A23F]/20 bg-[#C9A23F]/10 text-[#C9A23F]">
                      <Store size={22} />
                    </div>

                    <ArrowUpRight
                      size={20}
                      className="text-[#B8BDC4] transition group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-[#C9A23F]"
                    />
                  </div>

                  <h3 className="mt-6 text-xl font-semibold">{branch.nama}</h3>

                  <p className="mt-2 flex items-start gap-2 text-sm leading-6 text-[#B8BDC4]">
                    <MapPin size={16} className="mt-1 shrink-0 text-[#C9A23F]" />
                    {branch.alamat}
                  </p>

                  {branch.deskripsi && (
                    <p className="mt-4 text-sm leading-6 text-[#B8BDC4]">{branch.deskripsi}</p>
                  )}

                  <div className="mt-7 border-t border-white/10 pt-4 text-sm font-semibold text-[#C9A23F]">
                    Buka dashboard cabang
                  </div>
                </a>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
