import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Settings2 } from "lucide-react";

import BranchSettingsForm from "@/components/admin/branch-settings-form";
import { requireUser } from "@/lib/authorization";
import { connectDB } from "@/lib/db";
import Branch from "@/models/branch";

export const metadata: Metadata = {
  title: "Pengaturan Cabang | Masterpiece Barber",
  description: "Kelola alamat, jam operasional, dan kontak resmi cabang.",
};

export default async function AdminPengaturanPage() {
  await connection();

  const user = await requireUser();

  if (user.role !== "admin") {
    redirect(user.role === "super_admin" ? "/super-admin" : "/karyawan");
  }

  if (!user.branchId) {
    redirect("/login");
  }

  await connectDB();

  const branch = await Branch.findById(user.branchId)
    .select("nama slug alamat jamOperasional whatsapp")
    .lean();

  if (!branch) {
    redirect("/login");
  }

  const initialData = {
    nama: branch.nama,
    slug: branch.slug,
    alamat: branch.alamat,
    jamOperasional: branch.jamOperasional,
    whatsapp: branch.whatsapp,
  };

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <header>
        <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[var(--ad-aksen)]/25 bg-[var(--ad-aksen)]/10 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--ad-aksen)]">
          <Settings2 size={14} />
          Konfigurasi cabang
        </div>

        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Pengaturan Cabang</h1>

        <p className="mt-2 text-sm leading-6 text-[var(--ad-halus)]">
          Atur informasi kontak dan operasional yang ditampilkan kepada pelanggan untuk cabang{" "}
          <span className="font-semibold text-[var(--ad-teks)]">{branch.nama}</span>.
        </p>
      </header>

      <BranchSettingsForm initialData={initialData} />
    </div>
  );
}
