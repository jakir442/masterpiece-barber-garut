"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { BarChart3, Building2, CalendarDays, LayoutDashboard, Menu, Scissors, Settings, Users, X } from "lucide-react";
import { AnimatePresence, motion, MotionConfig } from "motion/react";

import LogoutButton from "@/components/auth/logout-button";

const menu = [
  { label: "Beranda", href: "/super-admin", icon: LayoutDashboard },
  { label: "Booking", href: "/super-admin/booking", icon: CalendarDays },
  { label: "Cabang", href: "/super-admin/cabang", icon: Building2 },
  { label: "Akun", href: "/super-admin/karyawan", icon: Users },
  { label: "Laporan", href: "/super-admin/laporan", icon: BarChart3 },
  { label: "Layanan & Harga", href: "/super-admin/layanan", icon: Scissors },
  { label: "Pengaturan", href: "/super-admin/pengaturan", icon: Settings },
];

export default function SuperAdminSidebar({ name }: { name: string }) {
  const pathname = usePathname();
  const [terbuka, setTerbuka] = useState(false);
  const firstName = name.trim().split(/\s+/)[0] || "Owner";

  const aktif = (href: string) =>
    href === "/super-admin" ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);

  const daftar = (id: string) => (
    <nav aria-label="Menu owner" className="space-y-1">
      {menu.map(({ label, href, icon: Icon }) => (
        <Link
          key={href}
          href={href}
          onClick={() => setTerbuka(false)}
          aria-current={aktif(href) ? "page" : undefined}
          className={`relative flex min-h-12 items-center gap-3 rounded-2xl px-4 text-sm font-semibold transition-colors ${
            aktif(href) ? "text-[var(--sa-di-aksen)]" : "text-[var(--sa-halus)] hover:bg-[var(--sa-teks)]/10"
          }`}
        >
          {aktif(href) && (
            <motion.span layoutId={id} className="absolute inset-0 rounded-2xl bg-[var(--sa-aksen)]" />
          )}
          <Icon aria-hidden="true" size={20} className="relative" />
          <span className="relative">{label}</span>
        </Link>
      ))}
    </nav>
  );

  const akun = (
    <div className="keluar mt-4 space-y-3 border-t border-[var(--sa-teks)]/10 pt-4">
      <p className="px-2 text-sm font-semibold">
        {firstName}
        <span className="block text-xs font-normal text-[var(--sa-aksen2)]">Owner</span>
      </p>
      <LogoutButton />
    </div>
  );

  return (
    <MotionConfig reducedMotion="user">
      {/* Laptop */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[272px] flex-col overflow-y-auto border-r border-[var(--sa-aksen)]/20 bg-[var(--sa-samping)] p-4 lg:flex">
        <Image src="/logo/logo-mono-white.svg" alt="Masterpiece Barber Studio" width={600} height={526} priority className="mx-auto mb-6 mt-2 h-auto w-32 shrink-0" />
        <div className="flex-1">{daftar("aktif-samping")}</div>
        {akun}
      </aside>

      {/* HP dan tablet: menu di bawah, mudah dijangkau jempol */}
      <nav aria-label="Menu cepat" className="fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-40 mx-auto grid max-w-md grid-cols-5 gap-1 rounded-[1.75rem] border border-[var(--sa-aksen)]/30 bg-[var(--sa-samping)]/90 p-1.5 shadow-2xl shadow-black/60 backdrop-blur-xl lg:hidden">
        {[...menu.slice(0, 4), { label: "Lainnya", href: "", icon: Menu }].map(({ label, href, icon: Icon }) => {
          // Menyala juga bila halaman aktif ada di dalam "Lainnya"
          const nyala = href ? aktif(href) : menu.slice(4).some((m) => aktif(m.href));
          const isi = (
            <>
              {nyala && (
                <motion.span layoutId="aktif-bawah" className="absolute inset-0 rounded-[1.4rem] bg-gradient-to-b from-[var(--sa-aksen2)] to-[var(--sa-aksen)] shadow-lg" />
              )}
              <Icon aria-hidden="true" size={21} className="relative" />
              <span className="relative">{label}</span>
            </>
          );
          const gaya = `relative flex min-h-[3.75rem] flex-col items-center justify-center gap-1 rounded-[1.4rem] text-[11px] font-semibold transition-transform active:scale-90 ${nyala ? "text-[var(--sa-di-aksen)]" : "text-[var(--sa-redup)]"}`;

          return href ? (
            <Link key={label} href={href} aria-current={nyala ? "page" : undefined} className={gaya}>
              {isi}
            </Link>
          ) : (
            <button key={label} type="button" onClick={() => setTerbuka(true)} aria-expanded={terbuka} className={gaya}>
              {isi}
            </button>
          );
        })}
      </nav>

      <AnimatePresence>
        {terbuka && (
          <motion.div
            className="fixed inset-0 z-50 flex items-end bg-[#000000]/70 lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={(e) => e.target === e.currentTarget && setTerbuka(false)}
            onKeyDown={(e) => e.key === "Escape" && setTerbuka(false)}
          >
            <motion.div
              role="dialog"
              aria-label="Semua menu"
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "tween", duration: 0.28 }}
              className="max-h-[88dvh] w-full overflow-y-auto rounded-t-3xl bg-[var(--sa-dasar)] p-4 pb-[max(1rem,env(safe-area-inset-bottom))]"
            >
              <div className="mb-3 flex items-center justify-between">
                <p className="px-2 font-display text-2xl font-bold">Semua menu</p>
                <button type="button" autoFocus onClick={() => setTerbuka(false)} aria-label="Tutup menu" className="flex size-11 items-center justify-center rounded-full bg-[var(--sa-teks)]/10">
                  <X aria-hidden="true" size={20} />
                </button>
              </div>
              {daftar("aktif-lembar")}
              {akun}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}
