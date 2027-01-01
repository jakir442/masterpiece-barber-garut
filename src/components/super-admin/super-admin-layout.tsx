import type { ReactNode } from "react";

import SuperAdminSidebar from "@/components/super-admin/super-admin-sidebar";
import "./super-admin.css";

interface SuperAdminLayoutProps {
  name: string;
  children: ReactNode;
}

export default function SuperAdminLayout({ name, children }: SuperAdminLayoutProps) {
  return (
    <div data-tema="malam" className="sa min-h-dvh text-[var(--sa-teks)]">
      <SuperAdminSidebar name={name} />

      <div className="flex min-h-dvh min-w-0 flex-col pb-28 lg:pb-0 lg:pl-[272px]">
        <main className="mx-auto w-full min-w-0 max-w-7xl flex-1 px-4 pb-10 pt-6 sm:px-8 lg:px-10 lg:pt-8">
          {children}
        </main>
        <footer className="mx-4 border-t border-[var(--sa-teks)]/10 py-5 text-xs text-[var(--sa-redup)] sm:mx-8 lg:mx-10">
          Masterpiece Barber Studio · Ruang kerja owner
        </footer>
      </div>
    </div>
  );
}
