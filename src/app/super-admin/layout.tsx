import type { ReactNode } from "react";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { io } from "next/cache";

import { requireUser } from "@/lib/authorization";
import SuperAdminLayout from "@/components/super-admin/super-admin-layout";

export const instant = false;

function SuperAdminLayoutSkeleton() {
  return (
    <div className="min-h-screen bg-[var(--sa-dasar)] p-6">
      <div className="h-10 w-48 animate-pulse rounded-xl bg-[var(--sa-panel)]" />
      <div className="mt-8 h-40 animate-pulse rounded-2xl bg-[var(--sa-panel)]" />
    </div>
  );
}

async function SuperAdminRouteContent({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  await io();

  const user = await requireUser();

  if (user.role !== "super_admin") {
    redirect(user.role === "karyawan" ? "/karyawan" : "/admin");
  }

  return <SuperAdminLayout name={user.name}>{children}</SuperAdminLayout>;
}

export default function SuperAdminRouteLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <Suspense fallback={<SuperAdminLayoutSkeleton />}>
      <SuperAdminRouteContent>{children}</SuperAdminRouteContent>
    </Suspense>
  );
}
