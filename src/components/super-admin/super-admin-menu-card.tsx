import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { ArrowUpRight } from "lucide-react";

interface SuperAdminMenuCardProps {
  title: string;
  description: string;
  href: string;
  icon: LucideIcon;
}

export default function SuperAdminMenuCard({
  title,
  description,
  href,
  icon: Icon,
}: SuperAdminMenuCardProps) {
  return (
    <Link
      href={href}
      className="group rounded-2xl border border-white/10 bg-white/[0.03] p-5 transition duration-200 hover:-translate-y-1 hover:border-[var(--sa-aksen)]/40 hover:bg-white/[0.06]"
    >
      <div className="flex items-center justify-between">
        <div className="flex size-11 items-center justify-center rounded-xl bg-[var(--sa-aksen)]/10 text-[var(--sa-aksen)]">
          <Icon size={21} />
        </div>

        <ArrowUpRight size={18} className="text-[var(--sa-redup)] transition group-hover:text-[var(--sa-aksen)]" />
      </div>

      <h4 className="mt-5 font-semibold">{title}</h4>

      <p className="mt-2 text-sm leading-6 text-[var(--sa-halus)]">{description}</p>
    </Link>
  );
}
