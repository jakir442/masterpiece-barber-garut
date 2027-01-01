import Link from "next/link";
import { CalendarDays, UserPlus } from "lucide-react";

const tombol =
  "inline-flex min-h-14 items-center justify-center gap-2 rounded-2xl px-6 text-sm font-bold transition hover:-translate-y-0.5";

export default function SuperAdminWelcome({ name }: { name: string }) {
  const firstName = name.trim().split(/\s+/)[0] || "Owner";

  return (
    <section className="relative overflow-hidden rounded-3xl border border-[var(--sa-aksen)]/30 bg-gradient-to-br from-[var(--sa-panel2)] to-[var(--sa-samping)] p-6 sm:p-10">
      <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-16 size-64 animate-pulse rounded-full bg-[var(--sa-aksen)]/15 blur-3xl motion-reduce:animate-none" />
      <p className="relative text-sm font-semibold text-[var(--sa-aksen2)]">Ruang kerja owner</p>
      <h1 className="relative mt-2 font-display text-4xl font-bold sm:text-5xl">Halo, {firstName}.</h1>
      <p className="relative mt-3 max-w-lg leading-7 text-[var(--sa-halus)]">Apa yang ingin Anda lakukan hari ini?</p>
      <div className="relative mt-6 flex flex-col gap-3 sm:flex-row">
        <Link href="/super-admin/booking" className={`${tombol} bg-[var(--sa-aksen)] text-[var(--sa-di-aksen)]`}>
          <CalendarDays aria-hidden="true" size={20} />
          Lihat booking
        </Link>
        <Link href="/super-admin/karyawan" className={`${tombol} border border-[var(--sa-teks)]/25`}>
          <UserPlus aria-hidden="true" size={20} />
          Kelola akun karyawan
        </Link>
      </div>
    </section>
  );
}
