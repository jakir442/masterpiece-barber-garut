import { redirect } from "next/navigation";

import { requireUser } from "@/lib/authorization";
import { connectDB } from "@/lib/db";
import Branch from "@/models/branch";

export const instant = false;

export default async function KaryawanPage() {
  const user = await requireUser();

  if (user.role !== "karyawan") {
    redirect(user.role === "super_admin" ? "/super-admin" : "/admin");
  }

  if (!user.branchId) {
    redirect("/login");
  }

  await connectDB();

  const branch = await Branch.findById(user.branchId).select("_id slug aktif").lean();

  if (!branch || !branch.aktif) {
    redirect("/login");
  }

  if (branch.slug !== "cabang-1" && branch.slug !== "cabang-2") {
    redirect("/login");
  }

  redirect(`/karyawan/${branch.slug}`);
}
