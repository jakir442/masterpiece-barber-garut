import { BarChart3, CalendarDays, Scissors, Settings, Users } from "lucide-react";

import SuperAdminMenuCard from "@/components/super-admin/super-admin-menu-card";

const menu = [
  {
    title: "Manajemen Akun",
    description: "Buat akun admin dan karyawan, tentukan cabang, dan kelola akses.",
    icon: Users,
    href: "/super-admin/karyawan",
  },
  {
    title: "Booking",
    description: "Pantau reservasi dan jadwal pelanggan dari seluruh cabang.",
    icon: CalendarDays,
    href: "/super-admin/booking",
  },
  {
    title: "Laporan Bisnis",
    description: "Tinjau performa cabang dan laporan pendapatan bisnis.",
    icon: BarChart3,
    href: "/super-admin/laporan",
  },
  {
    title: "Layanan & Harga",
    description: "Kelola layanan barber, harga, dan durasi pelayanan.",
    icon: Scissors,
    href: "/super-admin/layanan",
  },
  {
    title: "Pengaturan Sistem",
    description: "Kelola konfigurasi umum dan keamanan sistem.",
    icon: Settings,
    href: "/super-admin/pengaturan",
  },
];

export default function SuperAdminMenu() {
  return (
    <section className="mt-10">
      <div className="mb-5">
        <h3 className="text-lg font-bold">Pusat Manajemen</h3>
        <p className="mt-1 text-sm text-[var(--sa-halus)]">
          Akses fitur pengelolaan bisnis dan operasional.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {menu.map((item) => (
          <SuperAdminMenuCard key={item.title} {...item} />
        ))}
      </div>
    </section>
  );
}
