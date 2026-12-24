import { ShieldCheck } from "lucide-react";

import LogoutButton from "@/components/auth/logout-button";

interface SuperAdminHeaderProps {
  name: string;
}

export default function SuperAdminHeader({ name }: SuperAdminHeaderProps) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6">
      <div>
        <p className="text-xs font-semibold tracking-[0.25em] text-[var(--sa-aksen)]">
          MASTERPIECE BARBER STUDIO
        </p>
        <h1 className="mt-2 text-2xl font-bold sm:text-3xl">Super Admin</h1>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-3 rounded-2xl border border-[var(--sa-aksen)]/20 bg-[var(--sa-aksen)]/[0.06] px-4 py-3">
          <div className="flex size-10 items-center justify-center rounded-xl bg-[var(--sa-aksen)]/15 text-[var(--sa-aksen)]">
            <ShieldCheck size={21} />
          </div>

          <div>
            <p className="text-sm font-semibold">{name}</p>
            <p className="text-xs text-[var(--sa-aksen)]">Owner · Full Access</p>
          </div>
        </div>

        <LogoutButton />
      </div>
    </header>
  );
}
