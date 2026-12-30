"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowUpRight,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Menu,
  Scissors,
  Star,
  UserRound,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";

import LogoutButton from "@/components/auth/logout-button";

interface KaryawanSidebarProps {
  name: string;
  employeeId: string;
  branchName: string;
  branchSlug: string;
}

export default function KaryawanSidebar({
  name,
  employeeId,
  branchName,
  branchSlug,
}: KaryawanSidebarProps) {
  const pathname = usePathname();
  const [showMore, setShowMore] = useState(false);

  const isGraphite = branchSlug === "cabang-2";
  const dashboardHref = `/karyawan/${branchSlug}`;
  const initial = name.trim().charAt(0).toUpperCase() || "K";

  const formattedEmployeeId = employeeId.trim();

  const navigation = [
    {
      label: "Beranda",
      description: "Ringkasan aktivitas",
      href: dashboardHref,
      icon: LayoutDashboard,
    },
    {
      label: "Booking Saya",
      description: "Jadwal dan pelanggan",
      href: "/karyawan/booking",
      icon: CalendarDays,
    },
    {
      label: "Ulasan Saya",
      description: "Penilaian pelanggan",
      href: "/karyawan/ulasan",
      icon: Star,
    },
    {
      label: "Profil Saya",
      description: "Informasi akun",
      href: "/karyawan/profile",
      icon: UserRound,
    },
  ];

  const isActive = (href: string) => {
    if (href === dashboardHref) {
      return pathname === href;
    }

    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const closeMore = () => setShowMore(false);

  return (
    <>
      {/* Desktop workspace sidebar */}
      <aside
        className="ky-sidebar fixed inset-y-0 left-0 z-40 hidden w-[288px] flex-col border-r lg:flex"
        aria-label="Navigasi ruang kerja karyawan"
      >
        {/* Brand */}
        <div className="ky-sidebar-brand px-6 pb-6 pt-7">
          <Link
            href={dashboardHref}
            className="inline-flex items-center rounded-lg transition-opacity hover:opacity-80"
          >
            <Image
              src="/logo/logo-horizontal-white.svg"
              alt="Masterpiece Barber Studio"
              width={205}
              height={52}
              priority
              className={`h-auto w-[190px] object-contain ${isGraphite ? "" : "brightness-0"}`}
            />
          </Link>

          <div className="ky-workspace-label mt-7 flex items-center gap-2">
            <span className="ky-workspace-line" />
            <span>PERSONAL WORKSPACE</span>
          </div>
        </div>

        {/* Employee identity */}
        <div className="px-5">
          <div className="ky-identity-card relative overflow-hidden rounded-2xl border p-4">
            <div className="ky-identity-decoration" />

            <div className="relative flex items-center gap-3">
              <div className="ky-avatar flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-lg font-bold">
                {initial}
              </div>

              <div className="min-w-0 flex-1">
                <p className="ky-overline">RUANG KERJA</p>

                <h2 className="ky-employee-name mt-1 truncate text-sm font-bold">{name}</h2>

                <p className="ky-employee-id mt-1 truncate text-xs">
                  {formattedEmployeeId ? `ID ${formattedEmployeeId}` : "ID belum tersedia"}
                </p>
              </div>
            </div>

            <div className="ky-identity-divider my-4" />

            <div className="flex items-center justify-between gap-2">
              <span className="ky-branch-label flex min-w-0 items-center gap-2 text-xs">
                <Scissors size={14} className="shrink-0" />
                <span className="truncate">{branchName}</span>
              </span>

              <span className="ky-status-dot shrink-0" title="Portal karyawan aktif" />
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="ky-navigation flex-1 overflow-y-auto px-5 py-7">
          <div className="mb-4 flex items-center justify-between px-2">
            <p className="ky-section-label">MENU UTAMA</p>
            <span className="ky-menu-count">04</span>
          </div>

          <div className="space-y-2">
            {navigation.map((item, index) => {
              const active = isActive(item.href);
              const Icon = item.icon;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`ky-nav-item group relative flex items-center gap-3 rounded-xl px-3 py-3.5 ${
                    active ? "is-active" : ""
                  }`}
                >
                  <span className="ky-nav-index">{String(index + 1).padStart(2, "0")}</span>

                  <span className="ky-nav-icon flex h-10 w-10 shrink-0 items-center justify-center rounded-xl">
                    <Icon size={19} strokeWidth={active ? 2.2 : 1.7} />
                  </span>

                  <span className="min-w-0 flex-1">
                    <span className="ky-nav-title block text-sm font-semibold">{item.label}</span>

                    <span className="ky-nav-description mt-1 block truncate text-[11px]">
                      {item.description}
                    </span>
                  </span>

                  {active && <ChevronRight size={17} className="ky-nav-chevron shrink-0" />}
                </Link>
              );
            })}
          </div>

          <div className="ky-work-note mt-7 rounded-xl border p-4">
            <div className="flex items-center gap-2">
              <CheckCircle2 size={16} className="ky-note-icon" />
              <span className="ky-note-title text-xs font-semibold">Workspace aktif</span>
            </div>

            <p className="ky-note-description mt-2 text-xs leading-relaxed">
              Gunakan ruang kerja ini untuk memantau jadwal dan informasi pekerjaan Anda.
            </p>
          </div>
        </nav>

        {/* Footer actions */}
        <div className="ky-sidebar-footer border-t px-5 py-5">
          <Link
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="ky-website-link group flex items-center gap-3 rounded-xl px-3 py-3"
          >
            <span className="ky-footer-icon flex h-9 w-9 items-center justify-center rounded-lg">
              <ExternalLink size={17} />
            </span>

            <span className="flex-1">
              <span className="block text-sm font-semibold">Website publik</span>

              <span className="ky-footer-caption mt-1 block text-[11px]">Lihat halaman utama</span>
            </span>

            <ArrowUpRight
              size={16}
              className="ky-external-arrow transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            />
          </Link>

          <div className="ky-logout-area mt-3 rounded-xl border p-2">
            <div className="flex items-center gap-2 px-2 pb-2 pt-1">
              <LogOut size={14} className="text-red-500" />
              <span className="text-xs font-semibold text-red-500">Keluar dari akun</span>
            </div>

            <div className="ky-logout-button">
              <LogoutButton />
            </div>
          </div>

          <p className="ky-copyright mt-4 text-center text-[10px]">
            MASTERPIECE BARBER STUDIO · STAFF
          </p>
        </div>
      </aside>

      {/* Mobile header */}
      <header className="ky-mobile-header fixed inset-x-0 top-0 z-40 flex items-center justify-between border-b px-4 py-3 lg:hidden">
        <Link href={dashboardHref} className="flex min-w-0 items-center gap-3">
          <span className="ky-mobile-mark flex h-10 w-10 shrink-0 items-center justify-center rounded-xl">
            <Scissors size={20} />
          </span>

          <span className="min-w-0">
            <span className="ky-mobile-title block truncate text-sm font-bold">Ruang Kerja</span>

            <span className="ky-mobile-subtitle mt-0.5 block truncate text-[11px]">
              {branchName}
            </span>
          </span>
        </Link>

        <button
          type="button"
          onClick={() => setShowMore((current) => !current)}
          aria-expanded={showMore}
          aria-label={showMore ? "Tutup menu" : "Buka menu"}
          className="ky-mobile-menu flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border"
        >
          {showMore ? <X size={19} /> : <Menu size={19} />}
        </button>
      </header>

      {/* Mobile bottom navigation */}
      <nav
        className="ky-mobile-bottom fixed inset-x-0 bottom-0 z-40 grid grid-cols-4 gap-1 border-t px-2 pb-[calc(env(safe-area-inset-bottom)+0.45rem)] pt-2 lg:hidden"
        aria-label="Navigasi karyawan"
      >
        {navigation.map((item) => {
          const active = isActive(item.href);
          const Icon = item.icon;

          const shortLabel =
            item.href === dashboardHref
              ? "Beranda"
              : item.href === "/karyawan/booking"
                ? "Booking"
                : item.href === "/karyawan/ulasan"
                  ? "Ulasan"
                  : "Profil";

          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={`ky-mobile-nav-item flex min-h-[54px] flex-col items-center justify-center gap-1 rounded-xl px-1 ${
                active ? "is-active" : ""
              }`}
            >
              <Icon size={19} strokeWidth={active ? 2.3 : 1.8} />
              <span className="text-[10px] font-medium">{shortLabel}</span>
            </Link>
          );
        })}
      </nav>

      {/* Mobile account sheet */}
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
              className="absolute inset-0 bg-black/60 backdrop-blur-[2px]"
              onClick={closeMore}
            />

            <motion.div
              className="ky-mobile-sheet absolute inset-x-0 bottom-0 rounded-t-3xl border-t p-5 pb-[calc(env(safe-area-inset-bottom)+1.25rem)] shadow-2xl"
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ duration: 0.24, ease: "easeOut" }}
            >
              <div className="mx-auto mb-5 h-1 w-10 rounded-full bg-current opacity-20" />

              <div className="mb-5 flex items-center justify-between">
                <div>
                  <p className="ky-section-label">AKUN KARYAWAN</p>
                  <h2 className="ky-sheet-title mt-1 text-lg font-bold">Pengaturan akun</h2>
                </div>

                <button
                  type="button"
                  onClick={closeMore}
                  aria-label="Tutup menu"
                  className="ky-mobile-menu flex h-10 w-10 items-center justify-center rounded-xl border"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="ky-sheet-identity mb-4 flex items-center gap-3 rounded-2xl border p-4">
                <div className="ky-avatar flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-lg font-bold">
                  {initial}
                </div>

                <div className="min-w-0 flex-1">
                  <p className="ky-sheet-title truncate text-sm font-bold">{name}</p>

                  <p className="ky-employee-id mt-1 truncate text-xs">
                    {formattedEmployeeId ? `ID ${formattedEmployeeId}` : "ID belum tersedia"}
                  </p>

                  <p className="ky-employee-id mt-1 truncate text-xs">{branchName}</p>
                </div>
              </div>

              <Link
                href="/"
                target="_blank"
                rel="noopener noreferrer"
                onClick={closeMore}
                className="ky-sheet-link flex items-center gap-3 rounded-xl px-3 py-3.5 text-sm font-medium"
              >
                <ExternalLink size={18} />
                <span className="flex-1">Lihat website publik</span>
                <ArrowUpRight size={16} />
              </Link>

              <div className="ky-logout-area mt-4 rounded-xl border p-3">
                <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-red-500">
                  <LogOut size={15} />
                  Keluar dari akun
                </div>

                <div className="ky-logout-button">
                  <LogoutButton />
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Theme-specific styles */}
      <style jsx global>{`
        .ky-sidebar {
          background: var(--ky-samping);
          border-color: var(--ky-batas);
        }

        .ky-sidebar-brand {
          border-bottom: 1px solid var(--ky-batas);
        }

        .ky-workspace-label,
        .ky-section-label {
          color: var(--ky-redup);
          font-size: 9px;
          font-weight: 800;
          letter-spacing: 0.17em;
        }

        .ky-workspace-line {
          width: 20px;
          height: 2px;
          border-radius: 99px;
          background: var(--ky-aksen);
        }

        .ky-identity-card {
          background: var(--ky-permukaan);
          border-color: var(--ky-batas);
        }

        .ky-identity-decoration {
          position: absolute;
          top: -38px;
          right: -32px;
          width: 100px;
          height: 100px;
          border: 1px solid var(--ky-batas);
          border-radius: 50%;
          pointer-events: none;
        }

        .ky-avatar {
          background: var(--ky-aksen);
          color: var(--ky-di-aksen);
        }

        .ky-overline {
          color: var(--ky-redup);
          font-size: 9px;
          font-weight: 800;
          letter-spacing: 0.13em;
        }

        .ky-employee-name,
        .ky-sheet-title {
          color: var(--ky-teks);
        }

        .ky-employee-id {
          color: var(--ky-redup);
          font-variant-numeric: tabular-nums;
          letter-spacing: 0.04em;
        }

        .ky-identity-divider {
          height: 1px;
          background: var(--ky-batas);
        }

        .ky-branch-label {
          color: var(--ky-halus);
        }

        .ky-status-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: #22a06b;
          box-shadow: 0 0 0 3px rgb(34 160 107 / 12%);
        }

        .ky-menu-count {
          color: var(--ky-redup);
          font-size: 10px;
          font-weight: 700;
          font-variant-numeric: tabular-nums;
        }

        .ky-nav-item {
          color: var(--ky-halus);
          transition:
            background 180ms ease,
            color 180ms ease,
            transform 180ms ease;
        }

        .ky-nav-item:hover:not(.is-active) {
          background: var(--ky-permukaan-hover);
          color: var(--ky-teks);
          transform: translateX(2px);
        }

        .ky-nav-item.is-active {
          background: var(--ky-aksen);
          color: var(--ky-di-aksen);
        }

        .ky-nav-index {
          width: 17px;
          color: var(--ky-redup);
          font-size: 9px;
          font-weight: 700;
          font-variant-numeric: tabular-nums;
        }

        .ky-nav-item.is-active .ky-nav-index {
          color: var(--ky-di-aksen);
          opacity: 0.65;
        }

        .ky-nav-icon {
          background: var(--ky-permukaan-hover);
          color: var(--ky-halus);
        }

        .ky-nav-item.is-active .ky-nav-icon {
          background: rgb(255 255 255 / 22%);
          color: var(--ky-di-aksen);
        }

        .ky-nav-title {
          color: inherit;
        }

        .ky-nav-description {
          color: var(--ky-redup);
        }

        .ky-nav-item.is-active .ky-nav-description {
          color: var(--ky-di-aksen);
          opacity: 0.72;
        }

        .ky-nav-chevron {
          opacity: 0.7;
        }

        .ky-work-note {
          border-color: var(--ky-batas);
          background: var(--ky-permukaan);
        }

        .ky-note-icon {
          color: var(--ky-aksen);
        }

        .ky-note-title {
          color: var(--ky-teks);
        }

        .ky-note-description {
          color: var(--ky-redup);
        }

        .ky-sidebar-footer {
          border-color: var(--ky-batas);
        }

        .ky-website-link {
          color: var(--ky-halus);
          transition:
            background 180ms ease,
            color 180ms ease;
        }

        .ky-website-link:hover {
          background: var(--ky-permukaan-hover);
          color: var(--ky-teks);
        }

        .ky-footer-icon {
          background: var(--ky-permukaan-hover);
        }

        .ky-footer-caption,
        .ky-copyright {
          color: var(--ky-redup);
        }

        .ky-external-arrow {
          color: var(--ky-redup);
        }

        .ky-logout-area {
          border-color: rgb(239 68 68 / 28%);
          background: rgb(239 68 68 / 4%);
        }

        .ky-logout-button button {
          display: flex !important;
          width: 100% !important;
          min-height: 40px !important;
          align-items: center !important;
          justify-content: center !important;
          gap: 8px !important;
          border: 1px solid rgb(239 68 68 / 30%) !important;
          border-radius: 9px !important;
          background: rgb(239 68 68 / 7%) !important;
          padding: 9px 12px !important;
          color: #dc4242 !important;
          font-size: 12px !important;
          font-weight: 700 !important;
          box-shadow: none !important;
          transition: background 160ms ease !important;
        }

        .ky-logout-button button:hover {
          background: rgb(239 68 68 / 14%) !important;
        }

        .ky-mobile-header,
        .ky-mobile-bottom,
        .ky-mobile-sheet {
          background: var(--ky-samping);
          border-color: var(--ky-batas);
        }

        .ky-mobile-title {
          color: var(--ky-teks);
        }

        .ky-mobile-subtitle {
          color: var(--ky-redup);
        }

        .ky-mobile-mark {
          background: var(--ky-aksen);
          color: var(--ky-di-aksen);
        }

        .ky-mobile-menu {
          border-color: var(--ky-batas);
          color: var(--ky-teks);
          transition: background 160ms ease;
        }

        .ky-mobile-menu:hover {
          background: var(--ky-permukaan-hover);
        }

        .ky-mobile-nav-item {
          color: var(--ky-redup);
          transition:
            background 160ms ease,
            color 160ms ease;
        }

        .ky-mobile-nav-item.is-active {
          background: var(--ky-aksen);
          color: var(--ky-di-aksen);
        }

        .ky-mobile-nav-item:not(.is-active):hover {
          background: var(--ky-permukaan-hover);
          color: var(--ky-teks);
        }

        .ky-sheet-identity {
          background: var(--ky-permukaan);
          border-color: var(--ky-batas);
        }

        .ky-sheet-link {
          color: var(--ky-teks);
          transition: background 160ms ease;
        }

        .ky-sheet-link:hover {
          background: var(--ky-permukaan-hover);
        }

        .ky-navigation,
        .ky-mobile-sheet {
          scrollbar-width: thin;
          scrollbar-color: var(--ky-scroll-thumb) var(--ky-scroll-track);
        }

        .ky-navigation::-webkit-scrollbar,
        .ky-mobile-sheet::-webkit-scrollbar {
          width: 8px;
        }

        .ky-navigation::-webkit-scrollbar-track,
        .ky-mobile-sheet::-webkit-scrollbar-track {
          background: var(--ky-scroll-track);
        }

        .ky-navigation::-webkit-scrollbar-thumb,
        .ky-mobile-sheet::-webkit-scrollbar-thumb {
          border: 2px solid var(--ky-scroll-track);
          border-radius: 999px;
          background: var(--ky-scroll-thumb);
        }

        .ky-navigation::-webkit-scrollbar-thumb:hover,
        .ky-mobile-sheet::-webkit-scrollbar-thumb:hover {
          background: var(--ky-scroll-hover);
        }

        @media (prefers-reduced-motion: reduce) {
          .ky-sidebar *,
          .ky-mobile-header *,
          .ky-mobile-bottom *,
          .ky-mobile-sheet * {
            scroll-behavior: auto !important;
            animation-duration: 0.01ms !important;
            animation-iteration-count: 1 !important;
            transition-duration: 0.01ms !important;
          }
        }
      `}</style>
    </>
  );
}
