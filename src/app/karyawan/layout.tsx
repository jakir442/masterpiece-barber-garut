import type { ReactNode } from "react";
import { redirect } from "next/navigation";

import { requireUser } from "@/lib/authorization";
import KaryawanLayout from "@/components/karyawan/karyawan-layout";

export const instant = false;

export default async function KaryawanRouteLayout({ children }: Readonly<{ children: ReactNode }>) {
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
