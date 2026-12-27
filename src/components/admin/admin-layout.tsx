import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { connectDB } from "@/lib/db";
import Branch from "@/models/branch";
import AdminSidebar from "@/components/admin/admin-sidebar";
import "./admin.css";

interface AdminLayoutProps {
  name: string;
  branchId: string;
  children: ReactNode;
}

export default async function AdminLayout({ name, branchId, children }: AdminLayoutProps) {
  await connectDB();

  const branch = await Branch.findById(branchId).select("_id nama slug aktif").lean();

  if (!branch || !branch.aktif) {
    redirect("/login");
  }

  const theme = branch.slug === "cabang-2" ? "graphite" : "ivory";

  return (
    <div
      data-tema={theme}
      className="ad min-h-dvh text-[var(--ad-teks)]"
      data-branch-id={branch._id.toString()}
    >
      <AdminSidebar name={name} branchName={branch.nama} branchSlug={branch.slug} />

      <div className="flex min-h-dvh min-w-0 flex-col pb-24 lg:pb-0 lg:pl-[272px]">
        <main className="mx-auto w-full min-w-0 max-w-7xl flex-1 px-4 pb-10 pt-6 sm:px-8 lg:px-10 lg:pt-8">
          {children}
        </main>

        <footer className="mx-4 border-t border-[var(--ad-teks)]/10 py-5 text-xs text-[var(--ad-redup)] sm:mx-8 lg:mx-10">
          Masterpiece Barber Studio · Panel Administrasi Cabang
        </footer>
      </div>
    </div>
  );
}
