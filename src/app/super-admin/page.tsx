import { redirect } from "next/navigation";
import { io } from "next/cache";

import { requireUser } from "@/lib/authorization";
import SuperAdminWelcome from "@/components/super-admin/super-admin-welcome";
import SuperAdminStats from "@/components/super-admin/super-admin-stats";
import SuperAdminBranchOverview from "@/components/super-admin/super-admin-branch-overview";
import SuperAdminMenu from "@/components/super-admin/super-admin-menu";

export const instant = false;

export default async function SuperAdminDashboardPage() {
  await io();

  const user = await requireUser();

  if (user.role !== "super_admin") {
    redirect(user.role === "karyawan" ? "/karyawan" : "/admin");
  }

  return (
    <>
      <SuperAdminWelcome name={user.name} />
      <SuperAdminStats />
      <SuperAdminBranchOverview />
      <SuperAdminMenu />
    </>
  );
}
