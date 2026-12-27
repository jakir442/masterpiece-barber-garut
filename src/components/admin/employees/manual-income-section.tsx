"use client";

import { LoaderCircle, Pencil, Plus, Search, Trash2 } from "lucide-react";

import type { ManualIncome } from "./types";
import { iconButton, inputClass, primaryButton } from "./shared";
import { formatCurrency, formatDate } from "./utils";

type ManualIncomeSectionProps = {
  incomes: ManualIncome[];
  search: string;
  loading: boolean;
  deletingId: string | null;
  onSearchChange: (value: string) => void;
  onCreate: () => void;
  onEdit: (income: ManualIncome) => void;
  onDelete: (income: ManualIncome) => void;
};

export default function ManualIncomeSection({
  incomes,
  search,
  loading,
  deletingId,
  onSearchChange,
  onCreate,
  onEdit,
  onDelete,
}: ManualIncomeSectionProps) {
  return (
    <section className="rounded-2xl border border-[var(--ad-batas)] bg-[var(--ad-permukaan)] p-5 sm:p-6">
      <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-lg font-bold">Pendapatan Manual</h2>
          <p className="mt-1 text-sm leading-6 text-[var(--ad-redup)]">
            Catat pendapatan tambahan di luar perhitungan komisi otomatis.
          </p>
        </div>

        <button type="button" onClick={onCreate} className={primaryButton}>
          <Plus size={17} />
          Tambah Pendapatan
        </button>
      </div>

      <div className="relative mb-5">
        <Search
          size={17}
          className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--ad-redup)]"
        />
        <input
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Cari karyawan atau keterangan..."
          className={`${inputClass} pl-10`}
          aria-label="Cari pendapatan manual"
        />
      </div>

      {loading ? (
        <div className="py-10 text-center text-sm text-[var(--ad-redup)]">
          Memuat pendapatan manual...
        </div>
      ) : incomes.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[var(--ad-batas)] px-4 py-10 text-center">
          <p className="text-sm text-[var(--ad-redup)]">
            Belum ada pendapatan manual untuk periode ini.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-[var(--ad-batas)]">
          <table className="w-full min-w-[740px] text-left text-sm">
            <thead className="bg-[var(--ad-latar)] text-xs uppercase tracking-wide text-[var(--ad-redup)]">
              <tr>
                <th className="px-4 py-3.5 font-semibold">Karyawan</th>
                <th className="px-4 py-3.5 font-semibold">Tanggal</th>
                <th className="px-4 py-3.5 font-semibold">Keterangan</th>
                <th className="px-4 py-3.5 font-semibold">Nominal</th>
                <th className="px-4 py-3.5 text-right font-semibold">Aksi</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-[var(--ad-batas)]">
              {incomes.map((income) => (
                <tr key={income._id} className="transition hover:bg-[var(--ad-latar)]/70">
                  <td className="px-4 py-4">
                    <p className="font-semibold">{income.barberName}</p>
                    <p className="mt-1 text-xs text-[var(--ad-redup)]">
                      ID Karyawan: {income.employeeId || "-"}
                    </p>
                  </td>

                  <td className="whitespace-nowrap px-4 py-4">{formatDate(income.date)}</td>

                  <td className="max-w-xs px-4 py-4">
                    <p className="break-words">{income.description || "—"}</p>
                  </td>

                  <td className="whitespace-nowrap px-4 py-4 font-semibold">
                    {formatCurrency(income.amount)}
                  </td>

                  <td className="px-4 py-4">
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => onEdit(income)}
                        className={iconButton}
                        aria-label={`Edit pendapatan ${income.barberName}`}
                        title="Edit pendapatan"
                      >
                        <Pencil size={16} />
                      </button>

                      <button
                        type="button"
                        onClick={() => onDelete(income)}
                        disabled={deletingId === income._id}
                        className={iconButton}
                        aria-label={`Hapus pendapatan ${income.barberName}`}
                        title="Hapus pendapatan"
                      >
                        {deletingId === income._id ? (
                          <LoaderCircle size={16} className="animate-spin" />
                        ) : (
                          <Trash2 size={16} />
                        )}
                      </button>
                    </div>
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
