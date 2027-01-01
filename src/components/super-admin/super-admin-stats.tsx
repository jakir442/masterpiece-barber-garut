import { Building2, CalendarDays, Users, Wallet } from "lucide-react";

const stats = [
  {
    title: "Total Cabang",
    value: "2",
    description: "Cabang terdaftar",
    icon: Building2,
  },
  {
    title: "Total Staf",
    value: "—",
    description: "Admin dan karyawan",
    icon: Users,
  },
  {
    title: "Booking Hari Ini",
    value: "—",
    description: "Seluruh cabang",
    icon: CalendarDays,
  },
  {
    title: "Pendapatan Hari Ini",
    value: "—",
    description: "Seluruh cabang",
    icon: Wallet,
  },
];

export default function SuperAdminStats() {
  return (
    <section className="mt-8">
      <div className="mb-5">
        <h3 className="text-lg font-bold">Ringkasan Bisnis</h3>
        <p className="mt-1 text-sm text-[var(--sa-halus)]">
          Gambaran umum operasional Masterpiece Barber Studio.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <article
              key={stat.title}
              className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 transition hover:border-[var(--sa-aksen)]/30"
            >
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm text-[var(--sa-halus)]">{stat.title}</p>

                <div className="flex size-10 items-center justify-center rounded-xl bg-[var(--sa-aksen)]/10 text-[var(--sa-aksen)]">
                  <Icon size={20} />
                </div>
              </div>

              <p className="mt-5 text-3xl font-bold">{stat.value}</p>

              <p className="mt-1 text-xs text-[var(--sa-redup)]">{stat.description}</p>
            </article>
          );
        })}
      </div>
    </section>
  );
}
