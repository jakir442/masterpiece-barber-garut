"use client";

import { Banknote, Search } from "lucide-react";

import type { BarberIncome, PaymentFilter } from "./types";
import { inputClass, primaryButton } from "./shared";
import { formatCurrency } from "./utils";

type CommissionSectionProps = {
  data: BarberIncome[];
  loading: boolean;
  search: string;
  paymentFilter: PaymentFilter;
  onSearchChange: (value: string) => void;
  onPaymentFilterChange: (value: PaymentFilter) => void;
  onOpenPayment: (barber: BarberIncome) => void;
};

export default function CommissionSection({
  data,
  loading,
  search,
  paymentFilter,
  onSearchChange,
  onPaymentFilterChange,
  onOpenPayment,
}: CommissionSectionProps) {
  const filteredData = data.filter((barber) => {
    const matchesSearch = barber.barberName.toLowerCase().includes(search.trim().toLowerCase());

    const matchesStatus =
      paymentFilter === "semua" ||
      (paymentFilter === "belum_dibayar" && barber.unpaid > 0) ||
      (paymentFilter === "dibayar" && barber.unpaid <= 0 && barber.paid > 0);

    return matchesSearch && matchesStatus;
  });

  return (
    <section className="rounded-2xl border border-[var(--ad-batas)] bg-[var(--ad-permukaan)] p-5 sm:p-6">
      <div className="mb-5">
        <h2 className="text-lg font-bold">Pendapatan Komisi Barber</h2>
        <p className="mt-1 text-sm text-[var(--ad-redup)]">
          Kelola komisi berdasarkan layanan dan pembayaran setiap barber.
        </p>
      </div>

      <div className="mb-5 grid gap-3 sm:grid-cols-[minmax(0,1fr)_220px]">
        <div className="relative">
          <Search
            size={17}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--ad-redup)]"
          />
          <input
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Cari nama barber..."
            className={`${inputClass} pl-10`}
            aria-label="Cari nama barber"
          />
        </div>

        <select
          value={paymentFilter}
          onChange={(event) => onPaymentFilterChange(event.target.value as PaymentFilter)}
          className={inputClass}
          aria-label="Filter status pembayaran"
        >
          <option value="semua">Semua status</option>
          <option value="belum_dibayar">Belum dibayar</option>
          <option value="dibayar">Sudah dibayar</option>
        </select>
      </div>

      {loading ? (
        <div className="py-10 text-center text-sm text-[var(--ad-redup)]">
          Memuat data pendapatan...
        </div>
      ) : filteredData.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[var(--ad-batas)] px-4 py-10 text-center text-sm text-[var(--ad-redup)]">
          Tidak ada data komisi yang sesuai.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-[var(--ad-batas)]">
          <table className="w-full min-w-[850px] text-left text-sm">
            <thead className="bg-[var(--ad-latar)] text-xs uppercase tracking-wide text-[var(--ad-redup)]">
              <tr>
                <th className="px-4 py-3.5 font-semibold">Barber</th>
                <th className="px-4 py-3.5 text-center font-semibold">Layanan</th>
                <th className="px-4 py-3.5 font-semibold">Omzet</th>
                <th className="px-4 py-3.5 text-center font-semibold">Komisi</th>
                <th className="px-4 py-3.5 font-semibold">Pendapatan</th>
                <th className="px-4 py-3.5 font-semibold">Belum Dibayar</th>
                <th className="px-4 py-3.5 text-right font-semibold">Aksi</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-[var(--ad-batas)]">
              {filteredData.map((barber) => (
                <tr key={barber.barberId} className="transition hover:bg-[var(--ad-latar)]/70">
                  <td className="px-4 py-4">
                    <p className="font-semibold">{barber.barberName}</p>
                    <p className="mt-1 text-xs text-[var(--ad-redup)]">
                      Sudah dibayar: {formatCurrency(barber.paid)}
                    </p>
                  </td>

                  <td className="px-4 py-4 text-center">{barber.serviceCount}</td>

                  <td className="whitespace-nowrap px-4 py-4">{formatCurrency(barber.revenue)}</td>

                  <td className="px-4 py-4 text-center">{barber.commissionRate}%</td>

                  <td className="whitespace-nowrap px-4 py-4 font-semibold">
                    {formatCurrency(barber.earnings)}
                  </td>

                  <td className="whitespace-nowrap px-4 py-4">
                    <span
                      className={
                        barber.unpaid > 0 ? "font-semibold text-amber-600" : "text-emerald-600"
                      }
                    >
                      {formatCurrency(barber.unpaid)}
                    </span>
                  </td>

                  <td className="px-4 py-4 text-right">
                    <button
                      type="button"
                      disabled={barber.unpaid <= 0}
                      onClick={() => onOpenPayment(barber)}
                      className={primaryButton}
                    >
                      <Banknote size={16} />
                      Bayar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
