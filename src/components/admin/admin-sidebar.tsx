"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowLeft,
  Building2,
  CalendarDays,
  ChevronRight,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings2,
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
  mode?: "admin" | "super_admin";
}

interface SidebarActionProps {
  mobile?: boolean;
  onNavigate?: () => void;
}

const adminNavigation = [
  { label: "Dashboard", href: "/admin", icon: LayoutDashboard },
  { label: "Booking", href: "/admin/booking", icon: CalendarDays },
  { label: "Layanan", href: "/admin/layanan", icon: Scissors },
  { label: "Laporan", href: "/admin/laporan", icon: TrendingUp },
  { label: "Pengaturan", href: "/admin/pengaturan", icon: Settings2 },
];

const superAdminNavigation = [
  { label: "Dashboard", href: "/super-admin", icon: LayoutDashboard },
  { label: "Cabang", href: "/super-admin/cabang", icon: Building2 },
  { label: "Karyawan", href: "/super-admin/karyawan", icon: Users },
  { label: "Booking", href: "/super-admin/booking", icon: CalendarDays },
  { label: "Layanan", href: "/super-admin/layanan", icon: Scissors },
  { label: "Laporan", href: "/super-admin/laporan", icon: TrendingUp },
  { label: "Pengaturan", href: "/super-admin/pengaturan", icon: Settings2 },
];

function ReturnToSuperAdmin({ mobile = false, onNavigate }: SidebarActionProps) {
  return (
    <Link
      href="/super-admin"
      onClick={onNavigate}
      className={`group flex w-full items-center justify-center gap-2.5 rounded-xl border-2 border-[#C9A23F] bg-[#C9A23F] font-bold text-[#18191B] shadow-[0_4px_14px_rgba(201,162,63,0.18)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#E5BF5B] hover:bg-[#E5BF5B] hover:shadow-[0_6px_20px_rgba(201,162,63,0.3)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A23F] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--ad-samping)] ${
        mobile ? "min-h-12 px-4 py-3 text-sm" : "min-h-11 px-3 py-2.5 text-xs"
      }`}
    >
      <ArrowLeft
        size={mobile ? 19 : 17}
        strokeWidth={2.5}
        className="shrink-0 transition-transform group-hover:-translate-x-0.5"
      />
      <span>Kembali ke Super Admin</span>
    </Link>
  );
}

function BranchLogout({ mobile = false }: SidebarActionProps) {
  return (
    <div
      className={`rounded-xl border border-red-500/40 bg-red-500/10 ${mobile ? "p-2" : "p-1.5"}`}
    >
      <div
        className={`mb-2 flex items-center gap-2 px-2 font-bold uppercase tracking-[0.12em] text-red-600 dark:text-red-400 ${
          mobile ? "pt-1 text-[10px]" : "pt-0.5 text-[9px]"
        }`}
      >
        <LogOut size={14} />
        <span>Akhiri sesi akun</span>
      </div>

      <div
        className={`[&_button]:!flex [&_button]:!min-h-11 [&_button]:!w-full [&_button]:!items-center [&_button]:!justify-center [&_button]:!gap-2.5 [&_button]:!rounded-lg [&_button]:!border [&_button]:!border-red-600 [&_button]:!bg-red-600 [&_button]:!px-3 [&_button]:!py-2.5 [&_button]:!font-bold [&_button]:!text-white [&_button]:!shadow-none [&_button]:!transition-colors hover:[&_button]:!border-red-700 hover:[&_button]:!bg-red-700 focus-within:[&_button]:!ring-2 focus-within:[&_button]:!ring-red-400 [&_button]:!disabled:cursor-not-allowed [&_button]:!disabled:opacity-60 [&_button_svg]:!h-4 [&_button_svg]:!w-4 ${
          mobile ? "[&_button]:!text-sm" : "[&_button]:!text-xs"
        }`}
      >
        <LogoutButton />
      </div>
    </div>
  );
}

export default function AdminSidebar({
  name,
  branchName,
  branchSlug,
  mode = "admin",
}: AdminSidebarProps) {
  const pathname = usePathname();
  const [showMore, setShowMore] = useState(false);

  const isSuperAdmin = mode === "super_admin";
  const isGraphite = branchSlug === "cabang-2";

  // Tombol kembali hanya ditampilkan jika pengguna adalah
  // superadmin yang sedang berada di area dashboard admin cabang.
  const showReturnToSuperAdmin =
    isSuperAdmin && (pathname === "/admin" || pathname.startsWith("/admin/"));

  const navigation = isSuperAdmin ? superAdminNavigation : adminNavigation;

  const dashboardHref = isSuperAdmin ? "/super-admin" : "/admin";

  const accountLabel = isSuperAdmin ? "Super Admin" : "Admin cabang";

  const isActive = (href: string) => {
    if (href === "/admin" || href === "/super-admin") {
      return pathname === href;
    }

    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const closeMore = () => setShowMore(false);

  return (
    <>
      {/* Sidebar desktop */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden h-dvh w-[248px] flex-col overflow-hidden border-r border-[var(--ad-batas)] bg-[var(--ad-samping)] lg:flex">
        <div className="shrink-0 border-b border-[var(--ad-batas)] px-4 py-4">
          <Link href={dashboardHref} className="inline-flex max-w-full items-center">
            <Image
              src="/logo/logo-horizontal-white.svg"
              alt="Masterpiece Barber Studio"
              width={190}
              height={48}
              priority
              className={`h-auto max-h-10 w-[170px] object-contain ${
                isGraphite ? "" : "brightness-0"
              }`}
            />
          </Link>

          <div className="mt-4 rounded-xl border border-[var(--ad-batas)] bg-[var(--ad-permukaan)] p-3">
            <p className="text-[9px] font-semibold uppercase tracking-[0.15em] text-[var(--ad-redup)]">
              {isSuperAdmin ? "Akses sistem" : "Cabang aktif"}
            </p>

            <p className="mt-1.5 line-clamp-2 text-sm font-semibold leading-5 text-[var(--ad-teks)]">
              {isSuperAdmin ? "Seluruh Cabang" : branchName}
            </p>

            <div className="mt-2 flex items-center gap-2">
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
              <span className="truncate text-[11px] text-[var(--ad-redup)]">{accountLabel}</span>
            </div>
          </div>
        </div>

        {/* Hanya daftar menu yang bisa di-scroll */}
        <div className="min-h-0 flex-1 overflow-hidden">
          <nav
            aria-label="Navigasi dashboard"
            className="h-full overflow-x-hidden overflow-y-auto overscroll-contain px-3 py-3 [scrollbar-color:var(--ad-batas)_transparent] [scrollbar-width:thin]"
          >
            <p className="mb-2 px-3 text-[9px] font-semibold uppercase tracking-[0.15em] text-[var(--ad-redup)]">
              Menu utama
            </p>

            <div className="space-y-1">
              {navigation.map((item) => {
                const active = isActive(item.href);
                const Icon = item.icon;

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    onClick={closeMore}
                    className={`group flex min-h-10 items-center gap-3 rounded-lg px-3 py-2 text-[13px] transition-colors ${
                      active
                        ? "bg-[var(--ad-aksen)] font-semibold text-[var(--ad-di-aksen)]"
                        : "text-[var(--ad-halus)] hover:bg-[var(--ad-permukaan)] hover:text-[var(--ad-teks)]"
                    }`}
                  >
                    <Icon size={17} strokeWidth={active ? 2.2 : 1.8} className="shrink-0" />

                    <span className="min-w-0 flex-1 truncate">{item.label}</span>

                    {active && <ChevronRight size={15} className="shrink-0 opacity-70" />}
                  </Link>
                );
              })}
            </div>
          </nav>
        </div>

        {/* Footer desktop */}
        <div className="z-10 shrink-0 space-y-2 border-t border-[var(--ad-batas)] bg-[var(--ad-samping)] p-3">
          <Link
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-9 items-center gap-3 rounded-lg px-3 py-2 text-[12px] text-[var(--ad-halus)] transition-colors hover:bg-[var(--ad-permukaan)] hover:text-[var(--ad-teks)]"
          >
            <ExternalLink size={15} className="shrink-0" />
            <span className="min-w-0 flex-1 truncate">Lihat website</span>
          </Link>

          <div className="flex min-w-0 items-center gap-2.5 rounded-xl border border-[var(--ad-batas)] bg-[var(--ad-permukaan)] p-2">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--ad-aksen)] text-sm font-bold text-[var(--ad-di-aksen)]">
              {name.trim().charAt(0).toUpperCase() || "A"}
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate text-[12px] font-semibold text-[var(--ad-teks)]">{name}</p>
              <p className="truncate text-[10px] text-[var(--ad-redup)]">{accountLabel}</p>
            </div>
          </div>

          {showReturnToSuperAdmin ? <ReturnToSuperAdmin /> : <BranchLogout />}
        </div>
      </aside>

      {/* Navigasi mobile */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-[var(--ad-batas)] bg-[var(--ad-samping)]/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl lg:hidden">
        <nav className="grid grid-cols-5 gap-1 px-2 pb-1.5 pt-2">
          {navigation.slice(0, 5).map((item) => {
            const active = isActive(item.href);
            const Icon = item.icon;

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                onClick={closeMore}
                className={`flex min-h-[52px] min-w-0 flex-col items-center justify-center gap-1 rounded-lg px-1 text-[9px] transition-colors ${
                  active
                    ? "bg-[var(--ad-aksen)] font-semibold text-[var(--ad-di-aksen)]"
                    : "text-[var(--ad-redup)] hover:bg-[var(--ad-permukaan)]"
                }`}
              >
                <Icon size={18} />
                <span className="max-w-full truncate">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center justify-between gap-3 border-t border-[var(--ad-batas)] px-3 py-2">
          <div className="flex min-w-0 flex-1 items-center gap-2">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--ad-aksen)] text-xs font-bold text-[var(--ad-di-aksen)]">
              {name.trim().charAt(0).toUpperCase() || "A"}
            </div>

            <div className="min-w-0">
              <p className="truncate text-[11px] font-semibold text-[var(--ad-teks)]">{name}</p>
              <p className="truncate text-[10px] text-[var(--ad-redup)]">
                {isSuperAdmin ? "Seluruh cabang" : branchName}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowMore((current) => !current)}
            aria-expanded={showMore}
            aria-label={showMore ? "Tutup menu" : "Buka menu"}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[var(--ad-batas)] text-[var(--ad-teks)] transition-colors hover:bg-[var(--ad-permukaan)]"
          >
            {showMore ? <X size={18} /> : <Menu size={18} />}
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
              onClick={closeMore}
            />

            <motion.div
              className="absolute inset-x-0 bottom-0 max-h-[85dvh] overflow-y-auto overscroll-contain rounded-t-3xl border-t border-[var(--ad-batas)] bg-[var(--ad-samping)] p-4 pb-[calc(env(safe-area-inset-bottom)+1rem)] shadow-2xl"
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ duration: 0.22 }}
            >
              <div className="mb-4 flex items-center justify-between">
                <div className="min-w-0">
                  <h2 className="text-sm font-semibold text-[var(--ad-teks)]">Menu lainnya</h2>
                  <p className="mt-1 truncate text-xs text-[var(--ad-redup)]">
                    {isSuperAdmin ? "Panel Super Admin" : branchName}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={closeMore}
                  aria-label="Tutup menu"
                  className="rounded-lg border border-[var(--ad-batas)] p-2 text-[var(--ad-teks)] transition-colors hover:bg-[var(--ad-permukaan)]"
                >
                  <X size={17} />
                </button>
              </div>

              <div className="space-y-1">
                {navigation.slice(5).map((item) => {
                  const active = isActive(item.href);
                  const Icon = item.icon;

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={closeMore}
                      aria-current={active ? "page" : undefined}
                      className={`flex min-h-11 items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors ${
                        active
                          ? "bg-[var(--ad-aksen)] font-semibold text-[var(--ad-di-aksen)]"
                          : "text-[var(--ad-teks)] hover:bg-[var(--ad-permukaan)]"
                      }`}
                    >
                      <Icon size={17} />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </div>

              <Link
                href="/"
                target="_blank"
                rel="noopener noreferrer"
                onClick={closeMore}
                className="mt-3 flex min-h-11 items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-[var(--ad-teks)] transition-colors hover:bg-[var(--ad-permukaan)]"
              >
                <ExternalLink size={17} />
                Lihat website publik
              </Link>

              <div className="mt-4">
                {showReturnToSuperAdmin ? (
                  <ReturnToSuperAdmin mobile onNavigate={closeMore} />
                ) : (
                  <BranchLogout mobile />
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
