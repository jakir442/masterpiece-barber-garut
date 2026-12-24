import Link from "next/link";
import { ArrowUpRight, Building2, MapPin, Settings2 } from "lucide-react";

const branches = [
  {
    name: "Cisurupan",
    slug: "cabang-1",
    number: "CABANG 01",
    dashboardHref: "/admin/cabang-1",
    settingsHref: "/super-admin/cabang/cabang-1",
  },
  {
    name: "Tarogong Kidul",
    slug: "cabang-2",
    number: "CABANG 02",
    dashboardHref: "/admin/cabang-2",
    settingsHref: "/super-admin/cabang/cabang-2",
  },
];

export default function SuperAdminBranchOverview() {
  return (
    <section className="mt-10">
      <div className="mb-5">
        <h3 className="text-lg font-bold">Manajemen Cabang</h3>
        <p className="mt-1 text-sm text-[var(--sa-halus)]">
          Pilih cabang untuk mengelola informasi atau melihat dashboard operasionalnya.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {branches.map((branch) => (
          <article
            key={branch.slug}
            className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 transition hover:border-[var(--sa-aksen)]/30"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex size-12 items-center justify-center rounded-xl bg-[var(--sa-aksen)]/10 text-[var(--sa-aksen)]">
                <Building2 size={23} />
              </div>

              <span className="rounded-full border border-white/10 px-3 py-1 text-[10px] font-semibold tracking-wider text-[var(--sa-halus)]">
                {branch.number}
              </span>
            </div>

            <h4 className="mt-5 text-xl font-semibold">{branch.name}</h4>

            <p className="mt-2 flex items-center gap-2 text-sm text-[var(--sa-halus)]">
              <MapPin size={15} className="text-[var(--sa-aksen)]" />
              Masterpiece Barber Studio
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href={branch.settingsHref}
                className="inline-flex items-center gap-2 rounded-xl bg-[var(--sa-aksen)] px-4 py-2.5 text-sm font-semibold text-[var(--sa-di-aksen)] transition hover:bg-[var(--sa-aksen2)]"
              >
                <Settings2 size={16} />
                Pengaturan Cabang
              </Link>

              <Link
                href={branch.dashboardHref}
                className="inline-flex items-center gap-2 rounded-xl border border-white/10 px-4 py-2.5 text-sm font-medium text-[var(--sa-teks)] transition hover:border-[var(--sa-aksen)]/40 hover:text-[var(--sa-aksen)]"
              >
                Dashboard Admin
                <ArrowUpRight size={16} />
              </Link>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
