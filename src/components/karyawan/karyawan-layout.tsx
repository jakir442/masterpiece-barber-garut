import type { ReactNode } from "react";
import { redirect } from "next/navigation";

import { connectDB } from "@/lib/db";
import Branch from "@/models/branch";
import KaryawanSidebar from "@/components/karyawan/karyawan-sidebar";
import "./karyawan.css";

interface KaryawanLayoutProps {
  name: string;
  branchId: string;
  employeeId: string;
  children: ReactNode;
}

export default async function KaryawanLayout({
  name,
  branchId,
  employeeId,
  children,
}: KaryawanLayoutProps) {
  await connectDB();

  const branch = await Branch.findById(branchId).select("_id nama slug aktif").lean();

  if (!branch || !branch.aktif) {
    redirect("/login");
  }

  const theme = branch.slug === "cabang-2" ? "graphite" : "ivory";

  return (
    <div
      className="ky min-h-dvh text-[var(--ky-teks)]"
      data-tema={theme}
      data-branch-id={branch._id.toString()}
    >
      <KaryawanSidebar
        name={name}
        employeeId={employeeId}
        branchName={branch.nama}
        branchSlug={branch.slug}
      />

      <div className="flex min-h-dvh min-w-0 flex-col pb-28 lg:pb-0 lg:pl-[272px]">
        <main className="mx-auto w-full min-w-0 max-w-7xl flex-1 px-4 pb-8 pt-5 sm:px-8 sm:pt-7 lg:px-10 lg:pt-9">
          {children}
        </main>

        <footer className="mx-4 border-t border-[var(--ky-batas)] py-5 text-xs text-[var(--ky-redup)] sm:mx-8 lg:mx-10">
          Masterpiece Barber Studio · Portal Karyawan
        </footer>
      </div>
    </div>
  );
}
