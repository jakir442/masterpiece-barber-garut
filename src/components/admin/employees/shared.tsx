import type { ReactNode } from "react";
import { AlertCircle, Check, LoaderCircle, X } from "lucide-react";

export const inputClass =
  "min-h-11 w-full rounded-xl border border-[var(--ad-batas)] bg-[var(--ad-latar)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--ad-aksen)]";

export const primaryButton =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[var(--ad-aksen)] px-4 py-2.5 text-sm font-semibold text-[var(--ad-di-aksen)] transition hover:opacity-90 disabled:opacity-50";

export const secondaryButton =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[var(--ad-batas)] bg-[var(--ad-permukaan)] px-4 py-2.5 text-sm font-semibold transition hover:border-[var(--ad-aksen)] disabled:opacity-50";

export const iconButton =
  "inline-flex size-9 items-center justify-center rounded-lg border border-[var(--ad-batas)] transition hover:border-[var(--ad-aksen)] hover:text-[var(--ad-aksen)] disabled:opacity-50";

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <label className="mb-2 block text-sm font-medium">{label}</label>
      {children}
    </div>
  );
}

export function StatCard({
  label,
  value,
  description,
  icon,
}: {
  label: string;
  value: string;
  description: string;
  icon: ReactNode;
}) {
  return (
    <article className="rounded-2xl border border-[var(--ad-batas)] bg-[var(--ad-permukaan)] p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-[var(--ad-redup)]">{label}</p>
        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[var(--ad-latar)] text-[var(--ad-aksen)]">
          {icon}
        </div>
      </div>
      <p className="mt-4 text-2xl font-bold tracking-tight sm:text-3xl">{value}</p>
      <p className="mt-2 text-xs text-[var(--ad-redup)]">{description}</p>
    </article>
  );
}

export function ModalShell({
  title,
  description,
  onClose,
  children,
}: {
  title: string;
  description: string;
  onClose: () => void;
  children: ReactNode;
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/60 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="my-auto max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[var(--ad-batas)] bg-[var(--ad-permukaan)] p-5 shadow-2xl sm:p-6"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold">{title}</h2>
            <p className="mt-1 text-sm leading-6 text-[var(--ad-redup)]">{description}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 hover:bg-[var(--ad-latar)]"
            aria-label="Tutup dialog"
          >
            <X size={19} />
          </button>
        </div>
        {children}
      </section>
    </div>
  );
}

export function ModalActions({
  busy,
  onCancel,
  submitLabel,
}: {
  busy: boolean;
  onCancel: () => void;
  submitLabel: string;
}) {
  return (
    <div className="flex flex-col-reverse gap-3 pt-1 sm:flex-row sm:justify-end">
      <button type="button" disabled={busy} onClick={onCancel} className={secondaryButton}>
        Batal
      </button>
      <button type="submit" disabled={busy} className={primaryButton}>
        {busy && <LoaderCircle size={16} className="animate-spin" />}
        {busy ? "Menyimpan..." : submitLabel}
      </button>
    </div>
  );
}

export function AlertMessage({ message }: { message: string }) {
  return (
    <div className="mt-4 flex gap-2 rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-500">
      <AlertCircle size={18} className="shrink-0" />
      <p>{message}</p>
    </div>
  );
}

export function Notice({ message, onClose }: { message: string; onClose: () => void }) {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-4 text-sm text-emerald-600">
      <Check size={18} className="mt-0.5 shrink-0" />
      <p className="flex-1">{message}</p>
      <button type="button" onClick={onClose} aria-label="Tutup notifikasi">
        <X size={16} />
      </button>
    </div>
  );
}

export function SummaryLine({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-[var(--ad-redup)]">{label}</span>
      <strong>{value}</strong>
    </div>
  );
}
