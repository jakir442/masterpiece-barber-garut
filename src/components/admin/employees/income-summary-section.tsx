"use client";

import {
  Banknote,
  CalendarDays,
  CircleDollarSign,
  Clock3,
  Percent,
  RefreshCw,
  Scissors,
  Settings2,
} from "lucide-react";

import type { IncomeSettings, IncomeSummary } from "./types";
import { StatCard, secondaryButton } from "./shared";
import { formatCurrency } from "./utils";

type IncomeSummarySectionProps = {
  month: string;
  onMonthChange: (value: string) => void;
  summary: IncomeSummary;
  settings: IncomeSettings;
  loading: boolean;
  onRefresh: () => void;
  onOpenSettings: () => void;
};

export default function IncomeSummarySection({
  month,
  onMonthChange,
  summary,
  settings,
  loading,
  onRefresh,
  onOpenSettings,
}: IncomeSummarySectionProps) {
  return (
    <section className="space-y-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-lg font-bold">Ringkasan Pendapatan</h2>
          <p className="mt-1 text-sm text-[var(--ad-redup)]">
            Pantau omzet, komisi, dan pembayaran pendapatan karyawan.
          </p>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
          <div>
            <label htmlFor="income-month" className="mb-2 block text-sm font-medium">
              Periode bulan
            </label>
            <input
              id="income-month"
              type="month"
              value={month}
              onChange={(event) => onMonthChange(event.target.value)}
              className="min-h-11 w-full rounded-xl border border-[var(--ad-batas)] bg-[var(--ad-permukaan)] px-3 text-sm outline-none focus:border-[var(--ad-aksen)] sm:w-auto"
            />
          </div>

          <button type="button" onClick={onRefresh} disabled={loading} className={secondaryButton}>
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
            Perbarui
          </button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Omzet"
          value={formatCurrency(summary.totalRevenue)}
          description="Total nilai layanan pada periode ini"
          icon={<Banknote size={20} />}
        />

        <StatCard
          label="Total Pendapatan"
          value={formatCurrency(summary.totalEarnings)}
          description="Total komisi yang menjadi hak karyawan"
          icon={<CircleDollarSign size={20} />}
        />

        <StatCard
          label="Sudah Dibayar"
          value={formatCurrency(summary.totalPaid)}
          description="Pendapatan yang sudah dibayarkan"
          icon={<CalendarDays size={20} />}
        />

        <StatCard
          label="Belum Dibayar"
          value={formatCurrency(summary.totalUnpaid)}
          description="Sisa pendapatan yang belum dibayarkan"
          icon={<Clock3 size={20} />}
        />
      </div>

      <div className="flex flex-col gap-4 rounded-2xl border border-[var(--ad-batas)] bg-[var(--ad-permukaan)] p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[var(--ad-latar)] text-[var(--ad-aksen)]">
            <Percent size={20} />
          </div>

          <div>
            <p className="font-semibold">Pengaturan Komisi</p>
            <p className="mt-1 text-sm text-[var(--ad-redup)]">
              Tarif komisi saat ini{" "}
              <strong className="text-[var(--ad-teks)]">{settings.commissionRate}%</strong>. Periode
              pengaturan:{" "}
              <strong className="text-[var(--ad-teks)]">
                {settings.period === "harian"
                  ? "Harian"
                  : settings.period === "mingguan"
                    ? "Mingguan"
                    : "Bulanan"}
              </strong>
              .
            </p>
          </div>
        </div>

        <button type="button" onClick={onOpenSettings} className={secondaryButton}>
          <Settings2 size={17} />
          Atur Komisi
        </button>
      </div>

      <div className="flex items-center gap-2 text-xs text-[var(--ad-redup)]">
        <Scissors size={14} />
        <span>
          Total layanan tercatat:{" "}
          <strong className="text-[var(--ad-teks)]">{summary.totalServices}</strong>
        </span>
      </div>
    </section>
  );
}
