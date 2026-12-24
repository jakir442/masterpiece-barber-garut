import { redirect } from "next/navigation";
import { requireUser } from "@/lib/authorization";

export const instant = false;

export default async function KaryawanPage() {
  const user = await requireUser();

  if (user.role !== "karyawan") {
    redirect(user.role === "super_admin" ? "/super-admin" : "/admin");
  }

  if (user.branchId === null) {
    redirect("/login");
  }

  const { connectDB } = await import("@/lib/db");
  const Branch = (await import("@/models/branch")).default;

  await connectDB();

  const branch = await Branch.findOne({
    _id: user.branchId,
    aktif: true,
  })
    .select("slug")
    .lean();

  if (!branch || !["cabang-1", "cabang-2"].includes(branch.slug)) {
    redirect("/login");
  }

  redirect(`/karyawan/${branch.slug}`);
}
