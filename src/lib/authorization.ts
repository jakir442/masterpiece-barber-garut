import "server-only";

import { redirect } from "next/navigation";

import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import User from "@/models/user";

export async function requireUser() {
  const session = await getSession();

  if (!session) {
    redirect("/login");
  }

  await connectDB();

  const user = await User.findById(session.userId)
    .select("_id name email role branchId employeeId active")
    .lean();

  if (!user || !user.active) {
    redirect("/login");
  }

  const branchId = user.branchId?.toString() ?? null;

  // Pastikan data session masih sesuai dengan akun database.
  if (user.role !== session.role || branchId !== session.branchId) {
    redirect("/login");
  }

  // Super Admin tidak terikat pada cabang tertentu.
  if (user.role === "super_admin" && branchId !== null) {
    redirect("/login");
  }

  // Admin dan karyawan wajib terikat pada satu cabang.
  if ((user.role === "admin" || user.role === "karyawan") && branchId === null) {
    redirect("/login");
  }

  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: user.role,
    branchId: user.branchId?.toString() ?? null,
    employeeId: user.employeeId ?? "",
  };
}

export async function requireSuperAdmin() {
  const user = await requireUser();

  if (user.role !== "super_admin") {
    if (user.role === "karyawan") {
      redirect("/karyawan");
    }

    redirect("/admin");
  }

  return user;
}

export async function requireBranchAccess(branchId: string) {
  const user = await requireUser();

  // Pemilik dapat mengakses seluruh cabang.
  if (user.role === "super_admin") {
    return user;
  }

  // Admin dan karyawan hanya boleh mengakses cabangnya sendiri.
  if (user.branchId !== branchId) {
    if (user.role === "karyawan") {
      redirect("/karyawan");
    }

    redirect("/admin");
  }

  return user;
}
