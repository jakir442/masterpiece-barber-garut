"use client";

import { CheckCircle2, LoaderCircle, Search, Percent } from "lucide-react";
import type { FormEvent } from "react";

import type {
  BarberIncome,
  EmployeeLookup,
  IncomePeriod,
  IncomeSettings,
  ManualIncome,
  ManualIncomeForm,
  PaymentMethod,
} from "./types";
import { AlertMessage, Field, ModalActions, ModalShell, SummaryLine, inputClass } from "./shared";
import { formatCurrency } from "./utils";

type ManualIncomeModalProps = {
  open: boolean;
  editing: ManualIncome | null;
  form: ManualIncomeForm;
  employee: EmployeeLookup | null;
  lookupLoading: boolean;
  saving: boolean;
  error: string;
  onClose: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onChange: (field: keyof ManualIncomeForm, value: string) => void;
  onLookup: () => void;
};

type IncomeSettingsModalProps = {
  open: boolean;
  settings: IncomeSettings;
  saving: boolean;
  error: string;
  onClose: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onCommissionRateChange: (value: number) => void;
  onPeriodChange: (value: IncomePeriod) => void;
};

type PaymentModalProps = {
  barber: BarberIncome | null;
  amount: string;
  method: PaymentMethod;
  note: string;
  saving: boolean;
  error: string;
  onClose: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onAmountChange: (value: string) => void;
  onMethodChange: (value: PaymentMethod) => void;
  onNoteChange: (value: string) => void;
};

export function ManualIncomeModal({
  open,
  editing,
  form,
  employee,
  lookupLoading,
  saving,
  error,
  onClose,
  onSubmit,
  onChange,
  onLookup,
}: ManualIncomeModalProps) {
  if (!open) return null;

  const validEmployeeId = /^\d{6}$/.test(form.employeeId);
  const canSubmit = Boolean(employee) && employee?._id === form.barberId && validEmployeeId;

  return (
    <ModalShell
      title={editing ? "Edit Pendapatan Manual" : "Tambah Pendapatan Manual"}
      description="Cari karyawan menggunakan ID sebelum mencatat pendapatan tambahan."
      onClose={onClose}
    >
      <form onSubmit={onSubmit} className="mt-6 space-y-4">
        <Field label="ID Karyawan">
          <div className="flex gap-2">
            <input
              inputMode="numeric"
              maxLength={6}
              value={form.employeeId}
              onChange={(event) => {
                const value = event.target.value.replace(/\D/g, "").slice(0, 6);
                onChange("employeeId", value);
              }}
              className={`${inputClass} min-w-0 flex-1`}
              placeholder="Masukkan 6 digit ID"
              aria-label="ID karyawan"
              required
            />
            <button
              type="button"
              onClick={onLookup}
              disabled={lookupLoading || !validEmployeeId || saving}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-[var(--ad-batas)] bg-[var(--ad-permukaan)] px-3 text-sm font-semibold transition hover:border-[var(--ad-aksen)] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {lookupLoading ? (
                <LoaderCircle size={16} className="animate-spin" />
              ) : (
                <Search size={16} />
              )}
              Cari
            </button>
          </div>
          <p className="mt-1.5 text-xs text-[var(--ad-redup)]">
            Hanya karyawan aktif di cabang akun Anda yang dapat dipilih.
          </p>
        </Field>

        {employee && employee._id === form.barberId && (
          <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-4">
            <div className="flex items-start gap-3">
              {employee.profileImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={employee.profileImage}
                  alt={employee.name}
                  className="size-14 shrink-0 rounded-full border border-[var(--ad-batas)] object-cover"
                />
              ) : (
                <div className="flex size-14 shrink-0 items-center justify-center rounded-full bg-[var(--ad-permukaan)] text-xl font-bold">
                  {employee.name.charAt(0).toUpperCase()}
                </div>
              )}

              <div className="min-w-0 flex-1">
                <p className="font-semibold">{employee.name}</p>
                <p className="mt-1 text-sm text-[var(--ad-redup)]">
                  ID Karyawan: {employee.employeeId}
                </p>

                <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <div className="rounded-lg border border-[var(--ad-batas)] bg-[var(--ad-permukaan)] p-3">
                    <p className="text-xs text-[var(--ad-redup)]">Cabang</p>
                    <p className="mt-1 text-sm font-semibold">{employee.branchNumber}</p>
                    <p className="mt-1 text-xs text-[var(--ad-redup)]">{employee.branchName}</p>
                  </div>

                  <div className="rounded-lg border border-[var(--ad-batas)] bg-[var(--ad-permukaan)] p-3">
                    <p className="text-xs text-[var(--ad-redup)]">Tahun Masuk</p>
                    <p className="mt-1 text-sm font-semibold">
                      {employee.employmentStartYear ?? "Belum diatur"}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        <Field label="Nama Karyawan">
          <input
            value={employee && employee._id === form.barberId ? employee.name : form.barberName}
            className={`${inputClass} cursor-not-allowed bg-[var(--ad-latar)] opacity-75`}
            placeholder="Nama otomatis terisi setelah ID ditemukan"
            disabled
          />
        </Field>

        <Field label="Nominal Pendapatan (Rp)">
          <input
            type="number"
            min="1"
            step="1"
            value={form.amount}
            onChange={(event) => onChange("amount", event.target.value)}
            className={inputClass}
            placeholder="Contoh: 50000"
            required
          />
        </Field>

        <Field label="Tanggal Pendapatan">
          <input
            type="date"
            value={form.date}
            onChange={(event) => onChange("date", event.target.value)}
            className={inputClass}
            required
          />
        </Field>

        <Field label="Keterangan">
          <textarea
            value={form.description}
            onChange={(event) => onChange("description", event.target.value)}
            className={`${inputClass} min-h-24 resize-y`}
            placeholder="Contoh: bonus, tip, atau pendapatan tambahan"
            rows={3}
            maxLength={500}
            required
          />
        </Field>

        {error && <AlertMessage message={error} />}

        <ModalActions
          busy={saving}
          onCancel={onClose}
          submitLabel={editing ? "Simpan Perubahan" : "Simpan Pendapatan"}
        />

        {!canSubmit && (
          <p className="text-xs text-[var(--ad-redup)]">
            Cari dan pilih karyawan berdasarkan ID sebelum menyimpan pendapatan.
          </p>
        )}
      </form>
    </ModalShell>
  );
}

export function IncomeSettingsModal({
  open,
  settings,
  saving,
  error,
  onClose,
  onSubmit,
  onCommissionRateChange,
  onPeriodChange,
}: IncomeSettingsModalProps) {
  if (!open) return null;

  return (
    <ModalShell
      title="Pengaturan Komisi"
      description="Tentukan persentase komisi dan periode pengelolaan pendapatan."
      onClose={onClose}
    >
      <form onSubmit={onSubmit} className="mt-6 space-y-5">
        <div className="flex items-center gap-3 rounded-xl border border-[var(--ad-batas)] bg-[var(--ad-latar)] p-4">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[var(--ad-permukaan)] text-[var(--ad-aksen)]">
            <Percent size={21} />
          </div>
          <div>
            <p className="text-sm text-[var(--ad-redup)]">Persentase komisi</p>
            <p className="text-2xl font-bold">{settings.commissionRate}%</p>
          </div>
        </div>

        <Field label="Persentase Komisi (%)">
          <input
            type="number"
            min="0"
            max="100"
            step="0.01"
            value={settings.commissionRate}
            onChange={(event) => onCommissionRateChange(Number(event.target.value))}
            className={inputClass}
            required
          />
          <p className="mt-2 text-xs text-[var(--ad-redup)]">Masukkan nilai dari 0 sampai 100.</p>
        </Field>

        <Field label="Periode Pendapatan">
          <select
            value={settings.period}
            onChange={(event) => onPeriodChange(event.target.value as IncomePeriod)}
            className={inputClass}
          >
            <option value="harian">Harian</option>
            <option value="mingguan">Mingguan</option>
            <option value="bulanan">Bulanan</option>
          </select>
        </Field>

        {error && <AlertMessage message={error} />}

        <ModalActions busy={saving} onCancel={onClose} submitLabel="Simpan Pengaturan" />
      </form>
    </ModalShell>
  );
}

export function PaymentModal({
  barber,
  amount,
  method,
  note,
  saving,
  error,
  onClose,
  onSubmit,
  onAmountChange,
  onMethodChange,
  onNoteChange,
}: PaymentModalProps) {
  if (!barber) return null;

  const numericAmount = Number(amount);
  const isValidAmount =
    Number.isFinite(numericAmount) && numericAmount > 0 && numericAmount <= barber.unpaid;

  return (
    <ModalShell
      title="Pembayaran Pendapatan"
      description={`Catat pembayaran pendapatan untuk ${barber.barberName}.`}
      onClose={onClose}
    >
      <form onSubmit={onSubmit} className="mt-6 space-y-5">
        <div className="space-y-3 rounded-xl border border-[var(--ad-batas)] bg-[var(--ad-latar)] p-4">
          <SummaryLine label="Total pendapatan" value={formatCurrency(barber.earnings)} />
          <SummaryLine label="Sudah dibayar" value={formatCurrency(barber.paid)} />
          <SummaryLine label="Sisa belum dibayar" value={formatCurrency(barber.unpaid)} />
        </div>

        <Field label="Nominal Pembayaran (Rp)">
          <input
            type="number"
            min="1"
            max={barber.unpaid}
            step="1"
            value={amount}
            onChange={(event) => onAmountChange(event.target.value)}
            className={inputClass}
            placeholder="Masukkan nominal pembayaran"
            required
          />
          <p className="mt-2 text-xs text-[var(--ad-redup)]">
            Maksimal pembayaran: {formatCurrency(barber.unpaid)}.
          </p>
        </Field>

        <Field label="Metode Pembayaran">
          <select
            value={method}
            onChange={(event) => onMethodChange(event.target.value as PaymentMethod)}
            className={inputClass}
            required
          >
            <option value="cash">Tunai</option>
            <option value="transfer">Transfer</option>
            <option value="other">Lainnya</option>
          </select>
        </Field>

        <Field label="Catatan (Opsional)">
          <textarea
            value={note}
            onChange={(event) => onNoteChange(event.target.value)}
            className={`${inputClass} min-h-20 resize-y`}
            placeholder="Catatan transaksi pembayaran"
            rows={2}
          />
        </Field>

        {error && <AlertMessage message={error} />}

        {!isValidAmount && amount !== "" && (
          <p className="text-sm text-red-500">
            Nominal harus lebih dari Rp0 dan tidak melebihi sisa pendapatan.
          </p>
        )}

        <ModalActions busy={saving} onCancel={onClose} submitLabel="Simpan Pembayaran" />
      </form>
    </ModalShell>
  );
}

export default function IncomeModals({
  manual,
  settings,
  payment,
}: {
  manual: ManualIncomeModalProps;
  settings: IncomeSettingsModalProps;
  payment: PaymentModalProps;
}) {
  return (
    <>
      <ManualIncomeModal {...manual} />
      <IncomeSettingsModal {...settings} />
      <PaymentModal {...payment} />
    </>
  );
}
