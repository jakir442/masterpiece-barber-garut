import { Suspense } from "react";

import BranchDashboard from "@/components/admin/branch-dashboard";

export const instant = false;

function BranchDashboardFallback() {
  return (
    <main className="min-h-screen animate-pulse bg-[var(--ad-latar)] p-6">
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="h-8 w-64 rounded-lg bg-black/10" />
        <div className="h-4 w-96 max-w-full rounded-lg bg-black/10" />
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }, (_, index) => (
            <div key={index} className="h-32 rounded-2xl bg-black/10" />
          ))}
        </div>
        <div className="h-64 rounded-2xl bg-black/10" />
      </div>
    </main>
  );
}

export default function CabangSatuPage() {
  return (
    <Suspense fallback={<BranchDashboardFallback />}>
      <BranchDashboard slug="cabang-1" />
    </Suspense>
  );
}
