"use client";

import { Banknote, CalendarDays, CreditCard, ReceiptText } from "lucide-react";

import type { PaymentHistory } from "./types";
import { formatCurrency, formatDate, formatPaymentMethod } from "./utils";

type PaymentHistorySectionProps = {
  payments: PaymentHistory[];
  loading: boolean;
};

export default function PaymentHistorySection({ payments, loading }: PaymentHistorySectionProps) {
  return (
    <section className="rounded-2xl border border-[var(--ad-batas)] bg-[var(--ad-permukaan)] p-5 sm:p-6">
      <div className="mb-5 flex items-start gap-3">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[var(--ad-latar)] text-[var(--ad-aksen)]">
          <ReceiptText size={20} />
        </div>

        <div>
          <h2 className="text-lg font-bold">Riwayat Pembayaran</h2>
          <p className="mt-1 text-sm text-[var(--ad-redup)]">
            Daftar transaksi pembayaran pendapatan karyawan.
          </p>
        </div>
      </div>

      {loading ? (
        <div className="py-10 text-center text-sm text-[var(--ad-redup)]">
          Memuat riwayat pembayaran...
        </div>
      ) : payments.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[var(--ad-batas)] px-4 py-10 text-center">
          <ReceiptText size={30} className="mx-auto text-[var(--ad-redup)]" />
          <p className="mt-3 text-sm text-[var(--ad-redup)]">
            Belum ada riwayat pembayaran pada periode ini.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {payments.map((payment) => (
            <article
              key={payment._id}
              className="flex flex-col gap-3 rounded-xl border border-[var(--ad-batas)] p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex min-w-0 items-start gap-3">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-[var(--ad-latar)] text-[var(--ad-aksen)]">
                  {payment.method === "transfer" ? (
                    <CreditCard size={18} />
                  ) : (
                    <Banknote size={18} />
                  )}
                </div>

                <div className="min-w-0">
                  <p className="break-words font-semibold">{payment.barberName}</p>
                  <p className="mt-1 text-sm text-[var(--ad-redup)]">
                    {formatPaymentMethod(payment.method)}
                    {payment.note ? ` · ${payment.note}` : ""}
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[var(--ad-redup)]">
                    <span className="inline-flex items-center gap-1">
                      <CalendarDays size={13} />
                      {formatDate(payment.paidAt)}
                    </span>
                    <span>Periode: {payment.periodKey || "—"}</span>
                  </div>
                </div>
              </div>

              <p className="shrink-0 font-bold text-emerald-600 sm:text-right">
                {formatCurrency(payment.amount)}
              </p>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
