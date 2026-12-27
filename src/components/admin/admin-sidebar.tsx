"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CalendarDays,
  ChevronRight,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Menu,
  Scissors,
  TrendingUp,
  Users,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import LogoutButton from "@/components/auth/logout-button";

interface AdminSidebarProps {
  name: string;
  branchName: string;
  branchSlug: string;
}

const navigation = [
  {
    label: "Dashboard",
    href: "/admin",
    icon: LayoutDashboard,
  },
  {
    label: "Booking",
    href: "/admin/booking",
    icon: CalendarDays,
  },
  {
    label: "Karyawan",
    href: "/admin/karyawan",
    icon: Users,
  },
  {
    label: "Layanan",
    href: "/admin/layanan",
    icon: Scissors,
  },
  {
    label: "Laporan",
    href: "/admin/laporan",
    icon: TrendingUp,
  },
];

export default function AdminSidebar({ name, branchName, branchSlug }: AdminSidebarProps) {
  const pathname = usePathname();
  const [showMore, setShowMore] = useState(false);

  const isGraphite = branchSlug === "cabang-2";

  const isActive = (href: string) => {
    if (href === "/admin") {
      return pathname === "/admin";
    }

    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <>
      {/* Sidebar desktop */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[272px] flex-col border-r border-[var(--ad-batas)] bg-[var(--ad-samping)] lg:flex">
        {/* Brand dan identitas cabang */}
        <div className="border-b border-[var(--ad-batas)] px-6 py-6">
          <Link href="/admin" className="inline-flex items-center">
            <Image
              src="/logo/logo-horizontal-white.svg"
              alt="Masterpiece Barber Studio"
              width={205}
              height={52}
              priority
              className={`h-auto w-[190px] object-contain ${isGraphite ? "" : "brightness-0"}`}
            />
          </Link>

          <div className="mt-6 rounded-xl border border-[var(--ad-batas)] bg-[var(--ad-permukaan)] p-3">
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--ad-redup)]">
              Cabang aktif
            </p>

            <p className="mt-1 text-sm font-semibold text-[var(--ad-teks)]">{branchName}</p>

            <div className="mt-2 flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              <span className="text-xs text-[var(--ad-redup)]">Panel administrasi</span>
            </div>
          </div>
        </div>

        {/* Navigasi */}
        <nav className="flex-1 space-y-1 overflow-y-auto px-4 py-5">
          <p className="mb-3 px-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--ad-redup)]">
            Menu utama
          </p>

          {navigation.map((item) => {
            const active = isActive(item.href);
            const Icon = item.icon;

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`group flex items-center gap-3 rounded-xl px-3 py-3 text-sm transition-colors ${
                  active
                    ? "bg-[var(--ad-aksen)] font-semibold text-[var(--ad-di-aksen)]"
                    : "text-[var(--ad-halus)] hover:bg-[var(--ad-permukaan)] hover:text-[var(--ad-teks)]"
                }`}
              >
                <Icon size={18} strokeWidth={active ? 2.3 : 1.8} />

                <span className="flex-1">{item.label}</span>

                {active && <ChevronRight size={16} className="opacity-70" />}
              </Link>
            );
          })}
        </nav>

        {/* Profil dan aksi desktop */}
        <div className="space-y-3 border-t border-[var(--ad-batas)] p-4">
          <Link
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-[var(--ad-halus)] transition-colors hover:bg-[var(--ad-permukaan)] hover:text-[var(--ad-teks)]"
          >
            <ExternalLink size={17} />
            <span className="flex-1">Lihat website</span>
          </Link>

          <div className="flex items-center gap-3 rounded-xl border border-[var(--ad-batas)] bg-[var(--ad-permukaan)] p-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--ad-aksen)] text-sm font-bold text-[var(--ad-di-aksen)]">
              {name.trim().charAt(0).toUpperCase() || "A"}
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-[var(--ad-teks)]">{name}</p>
              <p className="text-xs text-[var(--ad-redup)]">Admin cabang</p>
            </div>
          </div>

          {/* Tombol keluar desktop */}
          <div className="rounded-xl border border-red-500/40 bg-red-500/10 p-1">
            <div className="mt-1 [&_button]:!flex [&_button]:!min-h-11 [&_button]:!w-full [&_button]:!items-center [&_button]:!justify-start [&_button]:!gap-3 [&_button]:!rounded-lg [&_button]:!border-0 [&_button]:!bg-transparent [&_button]:!px-3 [&_button]:!py-2 [&_button]:!text-sm [&_button]:!font-semibold [&_button]:!text-red-600 [&_button]:!shadow-none [&_button]:!transition-colors hover:[&_button]:!bg-red-500/15 dark:[&_button]:!text-red-400">
              <LogoutButton />
            </div>
          </div>
        </div>
      </aside>

      {/* Navigasi mobile */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-[var(--ad-batas)] bg-[var(--ad-samping)]/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl lg:hidden">
        <nav className="grid grid-cols-5 gap-1 px-2 pb-2 pt-2">
          {navigation.map((item) => {
            const active = isActive(item.href);
            const Icon = item.icon;

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-[58px] flex-col items-center justify-center gap-1 rounded-xl px-1 text-[10px] transition-colors ${
                  active
                    ? "bg-[var(--ad-aksen)] font-semibold text-[var(--ad-di-aksen)]"
                    : "text-[var(--ad-redup)] hover:bg-[var(--ad-permukaan)]"
                }`}
              >
                <Icon size={19} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center justify-between border-t border-[var(--ad-batas)] px-4 py-2">
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold text-[var(--ad-teks)]">{branchName}</p>
            <p className="truncate text-[10px] text-[var(--ad-redup)]">{name} · Admin</p>
          </div>

          <button
            type="button"
            onClick={() => setShowMore((current) => !current)}
            aria-expanded={showMore}
            aria-label={showMore ? "Tutup menu" : "Buka menu"}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--ad-batas)] text-[var(--ad-teks)] transition-colors hover:bg-[var(--ad-permukaan)]"
          >
            {showMore ? <X size={19} /> : <Menu size={19} />}
          </button>
        </div>
      </div>

      {/* Menu tambahan mobile */}
      <AnimatePresence>
        {showMore && (
          <motion.div
            className="fixed inset-0 z-50 lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <button
              type="button"
              aria-label="Tutup menu"
              className="absolute inset-0 bg-black/60"
              onClick={() => setShowMore(false)}
            />

            <motion.div
              className="absolute inset-x-0 bottom-0 rounded-t-3xl border-t border-[var(--ad-batas)] bg-[var(--ad-samping)] p-5 pb-[calc(env(safe-area-inset-bottom)+1.25rem)] shadow-2xl"
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ duration: 0.22 }}
            >
              <div className="mb-5 flex items-center justify-between">
                <div>
                  <h2 className="text-base font-semibold text-[var(--ad-teks)]">Menu lainnya</h2>
                  <p className="mt-1 text-xs text-[var(--ad-redup)]">{branchName}</p>
                </div>

                <button
                  type="button"
                  onClick={() => setShowMore(false)}
                  aria-label="Tutup menu"
                  className="rounded-xl border border-[var(--ad-batas)] p-2 text-[var(--ad-teks)] transition-colors hover:bg-[var(--ad-permukaan)]"
                >
                  <X size={18} />
                </button>
              </div>

              <Link
                href="/"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setShowMore(false)}
                className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm text-[var(--ad-teks)] transition-colors hover:bg-[var(--ad-permukaan)]"
              >
                <ExternalLink size={18} />
                Lihat website publik
              </Link>

              <div className="mt-4 rounded-xl border border-red-500/40 bg-red-500/10 p-3">
                <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-red-600 dark:text-red-400">
                  <LogOut size={15} />
                  <span>Akun</span>
                </div>

                <div className="[&_button]:!flex [&_button]:!min-h-12 [&_button]:!w-full [&_button]:!items-center [&_button]:!justify-center [&_button]:!gap-2 [&_button]:!rounded-lg [&_button]:!border [&_button]:!border-red-500/40 [&_button]:!bg-red-600 [&_button]:!px-4 [&_button]:!py-3 [&_button]:!text-sm [&_button]:!font-bold [&_button]:!text-white [&_button]:!shadow-sm [&_button]:!transition-colors hover:[&_button]:!bg-red-700">
                  <LogoutButton />
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
