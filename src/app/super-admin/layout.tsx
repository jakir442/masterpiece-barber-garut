import { redirect } from "next/navigation";

import { requireUser } from "@/lib/authorization";
import SuperAdminLayout from "@/components/super-admin/super-admin-layout";

export const instant = false;

export default async function SuperAdminRouteLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const user = await requireUser();

  if (user.role !== "super_admin") {
    redirect(user.role === "karyawan" ? "/karyawan" : "/admin");
  }

  return <SuperAdminLayout name={user.name}>{children}</SuperAdminLayout>;
}
