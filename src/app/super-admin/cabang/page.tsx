import type { Metadata } from "next";

import BranchesManagement from "@/components/super-admin/branches-management";

export const metadata: Metadata = {
  title: "Manajemen Cabang | Masterpiece Barber",
  description: "Kelola informasi dan status cabang Masterpiece Barber.",
};

export const instant = false;

export default function CabangPage() {
  return <BranchesManagement />;
}
