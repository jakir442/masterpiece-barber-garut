
import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/authorization";
import AdminLayout from "@/components/admin/admin-layout";

export const instant = false;

export default async function AdminRouteLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  const user = await requireUser();

  if (user.role !== "admin") {
    redirect(user.role === "super_admin" ? "/super-admin" : "/karyawan");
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