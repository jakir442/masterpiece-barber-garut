import type { ReactNode } from "react";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { io } from "next/cache";

import { requireUser } from "@/lib/authorization";
import AdminLayout from "@/components/admin/admin-layout";

export const instant = false;

function AdminLayoutSkeleton() {
  return (
    <div className="min-h-screen bg-[var(--ad-latar)]">
      <div className="flex min-h-screen">
        <aside className="hidden w-64 shrink-0 border-r border-[var(--ad-batas)] p-6 lg:block">
          <div className="h-10 w-40 animate-pulse rounded-xl bg-[var(--ad-permukaan)]" />
          <div className="mt-10 space-y-4">
            {Array.from({ length: 6 }, (_, index) => (
              <div key={index} className="h-10 animate-pulse rounded-xl bg-[var(--ad-permukaan)]" />
            ))}
          </div>
        </aside>

        <main className="min-w-0 flex-1 p-5 sm:p-8">
          <div className="h-8 w-56 animate-pulse rounded-lg bg-[var(--ad-permukaan)]" />
          <div className="mt-6 h-36 animate-pulse rounded-2xl border border-[var(--ad-batas)] bg-[var(--ad-permukaan)]" />
        </main>
      </div>
    </div>
  );
}

async function AdminRouteContent({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  await io();

  const user = await requireUser();

  if (user.role === "super_admin") {
    return children;
  }

  if (user.role !== "admin") {
    redirect("/karyawan");
  }

  if (!user.branchId) {
    redirect("/login");
  }

  return (
    <AdminLayout name={user.name} branchId={user.branchId}>
      {children}
    </AdminLayout>
  );
}

export default function AdminRouteLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <Suspense fallback={<AdminLayoutSkeleton />}>
      <AdminRouteContent>{children}</AdminRouteContent>
    </Suspense>
  );
}
