import type { ReactNode } from "react";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";

import { requireUser } from "@/lib/authorization";
import KaryawanLayout from "@/components/karyawan/karyawan-layout";

interface KaryawanAuthLayoutProps {
  children: ReactNode;
}

async function AuthenticatedKaryawanLayout({ children }: KaryawanAuthLayoutProps) {
  // Jalankan autentikasi pada request, bukan saat prerender.
  await connection();

  const user = await requireUser();

  if (user.role !== "karyawan") {
    redirect(user.role === "super_admin" ? "/super-admin" : "/admin");
  }

  if (!user.branchId) {
    redirect("/login");
  }

  return (
    <KaryawanLayout name={user.name} branchId={user.branchId} employeeId={user.employeeId ?? ""}>
      {children}
    </KaryawanLayout>
  );
}

function KaryawanLoadingFallback() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center bg-[var(--ad-latar)] px-4">
      <div className="flex flex-col items-center gap-3 text-center">
        <div className="size-9 animate-spin rounded-full border-2 border-[var(--ad-batas)] border-t-[#C9A23F]" />
        <p className="text-sm text-[var(--ad-redup)]">Memuat halaman karyawan...</p>
      </div>
    </div>
  );
}

export default function KaryawanRouteLayout({ children }: Readonly<KaryawanAuthLayoutProps>) {
  return (
    <Suspense fallback={<KaryawanLoadingFallback />}>
      <AuthenticatedKaryawanLayout>{children}</AuthenticatedKaryawanLayout>
    </Suspense>
  );
}
