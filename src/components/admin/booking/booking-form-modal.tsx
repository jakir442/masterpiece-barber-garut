"use client";

import { LoaderCircle, X } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";

import { readApiResponse } from "@/lib/api-response";

export type BookingStatus = "pending" | "confirmed" | "completed" | "cancelled";

export interface BookingBranch {
  _id: string;
  slug: string;
  nama: string;
}

export interface BookingEmployee {
  _id: string;
  employeeId: string;
  name: string;
}

export interface BookingFormData {
  namaPelanggan: string;
  whatsappPelanggan: string;
  branchId: string;
  barberId: string;
  layanan: string;
  harga: number;
  tanggal: string;
  jam: string;
  catatan: string;
}

export interface BookingFormItem extends BookingFormData {
  _id: string;
  kodeBooking: string;
  namaBarber: string;
  employeeId?: string;
  status: BookingStatus;
  createdAt?: string;
}

type BookingFormModalProps = {
  booking: BookingFormItem | null;
  saving: boolean;
  onClose: () => void;
  onSubmit: (data: BookingFormData) => Promise<void>;
};

const emptyForm: BookingFormData = {
  namaPelanggan: "",
  whatsappPelanggan: "",
  branchId: "",
  barberId: "",
  layanan: "",
  harga: 0,
  tanggal: "",
  jam: "",
  catatan: "",
};

const inputClass =
  "min-h-11 w-full rounded-xl border border-[var(--ad-batas)] bg-[var(--ad-latar)] px-3 text-sm text-[var(--ad-teks)] outline-none transition focus:border-[var(--ad-aksen)] disabled:cursor-not-allowed disabled:opacity-60";

function getInitialForm(booking: BookingFormItem | null): BookingFormData {
  if (!booking) {
    return { ...emptyForm };
  }

  const date = booking.tanggal ? new Date(booking.tanggal) : null;

  const tanggal =
    date && !Number.isNaN(date.getTime())
      ? [
          date.getFullYear(),
          String(date.getMonth() + 1).padStart(2, "0"),
          String(date.getDate()).padStart(2, "0"),
        ].join("-")
      : "";

  return {
    namaPelanggan: booking.namaPelanggan ?? "",
    whatsappPelanggan: booking.whatsappPelanggan ?? "",
    branchId: booking.branchId ?? "",
    barberId: booking.barberId ?? "",
    layanan: booking.layanan ?? "",
    harga: booking.harga ?? 0,
    tanggal,
    jam: booking.jam ?? "",
    catatan: booking.catatan ?? "",
  };
}

function formatPrice(value: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);
}

function normalizeBranches(value: unknown): BookingBranch[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .filter(
      (item): item is Record<string, unknown> =>
        typeof item === "object" &&
        item !== null &&
        typeof (item as Record<string, unknown>)._id === "string",
    )
    .map((item) => ({
      _id: String(item._id),
      slug: String(item.slug ?? ""),
      nama: String(item.nama ?? item.namaCabang ?? item.name ?? ""),
    }))
    .filter((item) => item.nama.length > 0);
}

function normalizeEmployees(value: unknown): BookingEmployee[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .filter(
      (item): item is Record<string, unknown> =>
        typeof item === "object" &&
        item !== null &&
        typeof (item as Record<string, unknown>)._id === "string",
    )
    .map((item) => ({
      _id: String(item._id),
      employeeId: String(item.employeeId ?? ""),
      name: String(item.name ?? ""),
    }))
    .filter((item) => /^\d{6}$/.test(item.employeeId) && item.name.length > 0);
}

export default function BookingFormModal({
  booking,
  saving,
  onClose,
  onSubmit,
}: BookingFormModalProps) {
  const [form, setForm] = useState<BookingFormData>(() => getInitialForm(booking));

  const [branches, setBranches] = useState<BookingBranch[]>([]);
  const [employees, setEmployees] = useState<BookingEmployee[]>([]);

  const [loadingBranches, setLoadingBranches] = useState(true);
  const [loadingEmployees, setLoadingEmployees] = useState(false);

  const [branchError, setBranchError] = useState("");
  const [employeeError, setEmployeeError] = useState("");
  const [formError, setFormError] = useState("");

  // Memuat seluruh cabang aktif yang boleh dipilih untuk booking.
  useEffect(() => {
    const controller = new AbortController();

    async function loadBranches() {
      setLoadingBranches(true);
      setBranchError("");

      try {
        const response = await fetch("/api/admin/bookings/branches", {
          method: "GET",
          cache: "no-store",
          signal: controller.signal,
        });

        const result = await readApiResponse(response);

        if (!response.ok) {
          throw new Error(
            result.message || "Gagal mengambil daftar cabang. Periksa API cabang booking.",
          );
        }

        const list = normalizeBranches(result.data);

        if (list.length === 0) {
          throw new Error(
            "Belum ada cabang aktif yang dikembalikan API. Pastikan Cabang 1 dan Cabang 2 tersimpan dengan status aktif.",
          );
        }

        if (controller.signal.aborted) {
          return;
        }

        setBranches(list);

        setForm((current) => {
          const branchExists = list.some((branch) => branch._id === current.branchId);

          // Pertahankan cabang saat mengedit booking.
          if (current.branchId && branchExists) {
            return current;
          }

          // Jangan otomatis memilih cabang untuk booking baru.
          return {
            ...current,
            branchId: "",
            barberId: "",
          };
        });
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") {
          return;
        }

        if (!controller.signal.aborted) {
          setBranchError(error instanceof Error ? error.message : "Gagal mengambil daftar cabang.");
          setBranches([]);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoadingBranches(false);
        }
      }
    }

    void loadBranches();

    return () => controller.abort();
  }, []);

  // Memuat karyawan hanya setelah cabang dipilih.
  useEffect(() => {
    const controller = new AbortController();

    async function loadEmployees() {
      setEmployees([]);
      setEmployeeError("");

      if (!form.branchId) {
        setLoadingEmployees(false);
        return;
      }

      setLoadingEmployees(true);

      try {
        const params = new URLSearchParams({
          branchId: form.branchId,
        });

        const response = await fetch(`/api/admin/bookings/employees?${params.toString()}`, {
          method: "GET",
          cache: "no-store",
          signal: controller.signal,
        });

        const result = await readApiResponse(response);

        if (!response.ok) {
          throw new Error(result.message || "Gagal mengambil karyawan untuk cabang ini.");
        }

        const list = normalizeEmployees(result.data);

        if (controller.signal.aborted) {
          return;
        }

        setEmployees(list);

        setForm((current) => {
          const employeeExists = list.some((employee) => employee._id === current.barberId);

          if (employeeExists) {
            return current;
          }

          return {
            ...current,
            barberId: "",
          };
        });
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") {
          return;
        }

        if (!controller.signal.aborted) {
          setEmployeeError(
            error instanceof Error ? error.message : "Gagal mengambil daftar karyawan.",
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoadingEmployees(false);
        }
      }
    }

    void loadEmployees();

    return () => controller.abort();
  }, [form.branchId]);

  function updateField<K extends keyof BookingFormData>(field: K, value: BookingFormData[K]) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  }

  function selectBranch(branchId: string) {
    setForm((current) => ({
      ...current,
      branchId,
      barberId: "",
    }));

    setEmployees([]);
    setEmployeeError("");
    setFormError("");
  }

  function selectEmployee(barberId: string) {
    setForm((current) => ({
      ...current,
      barberId,
    }));

    setFormError("");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError("");

    const namaPelanggan = form.namaPelanggan.trim();
    const whatsappPelanggan = form.whatsappPelanggan.trim();
    const layanan = form.layanan.trim();
    const catatan = form.catatan.trim();

    if (!form.branchId) {
      setFormError("Silakan pilih cabang terlebih dahulu.");
      return;
    }

    if (
      !namaPelanggan ||
      !whatsappPelanggan ||
      !form.barberId ||
      !layanan ||
      !form.tanggal ||
      !form.jam
    ) {
      setFormError("Lengkapi cabang, pelanggan, WhatsApp, karyawan, layanan, tanggal, dan jam.");
      return;
    }

    if (!Number.isSafeInteger(form.harga) || form.harga < 0) {
      setFormError("Harga harus berupa bilangan bulat nol atau lebih.");
      return;
    }

    const selectedBranch = branches.find((branch) => branch._id === form.branchId);

    if (!selectedBranch) {
      setFormError("Cabang yang dipilih tidak valid. Muat ulang daftar cabang.");
      return;
    }

    const selectedEmployee = employees.find((employee) => employee._id === form.barberId);

    if (!selectedEmployee) {
      setFormError("Pilih karyawan aktif dari cabang yang dipilih.");
      return;
    }

    try {
      await onSubmit({
        ...form,
        namaPelanggan,
        whatsappPelanggan,
        layanan,
        catatan,
      });
    } catch (error) {
      setFormError(error instanceof Error ? error.message : "Gagal menyimpan booking.");
    }
  }

  const selectedBranch = branches.find((branch) => branch._id === form.branchId);

  const canSubmit =
    !saving &&
    !loadingBranches &&
    !loadingEmployees &&
    Boolean(form.branchId) &&
    Boolean(form.barberId) &&
    employees.some((employee) => employee._id === form.barberId);

  return (
    <div
      className="fixed inset-0 z-[70] flex items-end justify-center bg-black/60 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !saving) {
          onClose();
        }
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="booking-form-title"
        className="max-h-[94dvh] w-full max-w-2xl overflow-y-auto rounded-t-3xl border border-[var(--ad-batas)] bg-[var(--ad-permukaan)] p-5 shadow-2xl sm:rounded-3xl sm:p-7"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--ad-aksen)]">
              Operasional booking
            </p>

            <h2
              id="booking-form-title"
              className="mt-2 text-2xl font-semibold text-[var(--ad-teks)]"
            >
              {booking ? "Edit booking" : "Tambah booking"}
            </h2>

            <p className="mt-2 text-sm text-[var(--ad-redup)]">
              Pilih cabang terlebih dahulu. Setelah itu, pilih karyawan dari cabang tersebut.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            aria-label="Tutup formulir"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--ad-batas)] text-[var(--ad-teks)] disabled:opacity-50"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {/* Pilih cabang terlebih dahulu */}
          <div>
            <label
              htmlFor="booking-branch"
              className="mb-1.5 block text-sm font-medium text-[var(--ad-teks)]"
            >
              Cabang *
            </label>

            <select
              id="booking-branch"
              required
              value={form.branchId}
              onChange={(event) => selectBranch(event.target.value)}
              disabled={saving || branches.length === 0}
              className={inputClass}
            >
              <option value="">
                {loadingBranches
                  ? "Memuat daftar cabang..."
                  : branchError
                    ? "Gagal memuat cabang"
                    : branches.length === 0
                      ? "Tidak ada cabang tersedia"
                      : "Pilih cabang booking"}
              </option>

              {branches.map((branch) => (
                <option key={branch._id} value={branch._id}>
                  {branch.nama}
                </option>
              ))}
            </select>

            {branchError && (
              <p role="alert" className="mt-1 text-xs text-red-500">
                {branchError}
              </p>
            )}

            {!loadingBranches && !branchError && branches.length > 0 && (
              <p className="mt-1 text-xs text-[var(--ad-redup)]">
                {branches.length} cabang tersedia untuk booking.
              </p>
            )}
          </div>

          {/* Kolom karyawan baru muncul sesudah cabang dipilih */}
          {form.branchId && (
            <div>
              <label
                htmlFor="booking-employee"
                className="mb-1.5 block text-sm font-medium text-[var(--ad-teks)]"
              >
                Karyawan / Barber *
              </label>

              <select
                id="booking-employee"
                required
                value={form.barberId}
                onChange={(event) => selectEmployee(event.target.value)}
                disabled={loadingEmployees || saving || employees.length === 0}
                className={inputClass}
              >
                <option value="">
                  {loadingEmployees
                    ? "Memuat karyawan..."
                    : employees.length > 0
                      ? "Pilih ID dan nama karyawan"
                      : "Belum ada karyawan aktif di cabang ini"}
                </option>

                {employees.map((employee) => (
                  <option key={employee._id} value={employee._id}>
                    {employee.employeeId} — {employee.name}
                  </option>
                ))}
              </select>

              {employeeError && (
                <p role="alert" className="mt-1 text-xs text-red-500">
                  {employeeError}
                </p>
              )}

              {selectedBranch && (
                <p className="mt-1 text-xs text-[var(--ad-redup)]">
                  Karyawan aktif di {selectedBranch.nama}.
                </p>
              )}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-[var(--ad-teks)]">
                Nama pelanggan *
              </span>

              <input
                required
                maxLength={100}
                value={form.namaPelanggan}
                onChange={(event) => updateField("namaPelanggan", event.target.value)}
                className={inputClass}
                placeholder="Nama lengkap"
                disabled={saving}
              />
            </label>

            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-[var(--ad-teks)]">
                WhatsApp *
              </span>

              <input
                required
                type="tel"
                maxLength={20}
                value={form.whatsappPelanggan}
                onChange={(event) => updateField("whatsappPelanggan", event.target.value)}
                className={inputClass}
                placeholder="08xxxxxxxxxx"
                disabled={saving}
              />
            </label>

            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-[var(--ad-teks)]">
                Nama layanan *
              </span>

              <input
                required
                maxLength={150}
                value={form.layanan}
                onChange={(event) => updateField("layanan", event.target.value)}
                className={inputClass}
                placeholder="Contoh: Wolfcut + Mullet"
                disabled={saving}
              />

              <span className="mt-1 block text-xs text-[var(--ad-redup)]">Diisi manual.</span>
            </label>

            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-[var(--ad-teks)]">
                Harga layanan *
              </span>

              <div className="flex min-h-11 items-center overflow-hidden rounded-xl border border-[var(--ad-batas)] bg-[var(--ad-latar)]">
                <span className="border-r border-[var(--ad-batas)] px-3 text-sm font-semibold text-[var(--ad-redup)]">
                  Rp
                </span>

                <input
                  required
                  type="number"
                  min={0}
                  step={1}
                  value={form.harga}
                  onChange={(event) =>
                    updateField("harga", event.target.value === "" ? 0 : Number(event.target.value))
                  }
                  className="min-w-0 flex-1 bg-transparent px-3 py-2 text-sm text-[var(--ad-teks)] outline-none"
                  placeholder="25000"
                  disabled={saving}
                />
              </div>

              <p className="mt-1 text-sm font-semibold text-[var(--ad-aksen)]">
                {formatPrice(form.harga || 0)}
              </p>
            </label>

            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-[var(--ad-teks)]">
                Tanggal *
              </span>

              <input
                required
                type="date"
                value={form.tanggal}
                onChange={(event) => updateField("tanggal", event.target.value)}
                className={inputClass}
                disabled={saving}
              />
            </label>

            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-[var(--ad-teks)]">Jam *</span>

              <input
                required
                type="time"
                value={form.jam}
                onChange={(event) => updateField("jam", event.target.value)}
                className={inputClass}
                disabled={saving}
              />
            </label>
          </div>

          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-[var(--ad-teks)]">Catatan</span>

            <textarea
              maxLength={1000}
              rows={3}
              value={form.catatan}
              onChange={(event) => updateField("catatan", event.target.value)}
              className={`${inputClass} resize-y py-3`}
              placeholder="Catatan tambahan (opsional)"
              disabled={saving}
            />
          </label>

          {formError && (
            <p
              role="alert"
              className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-700 dark:text-red-300"
            >
              {formError}
            </p>
          )}

          <div className="flex flex-col-reverse gap-2 border-t border-[var(--ad-batas)] pt-4 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="min-h-11 rounded-xl border border-[var(--ad-batas)] px-5 text-sm font-semibold text-[var(--ad-teks)] disabled:opacity-50"
            >
              Batal
            </button>

            <button
              type="submit"
              disabled={!canSubmit}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[var(--ad-aksen)] px-5 text-sm font-semibold text-[var(--ad-di-aksen)] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving && <LoaderCircle size={16} className="animate-spin" />}

              {saving ? "Menyimpan..." : booking ? "Simpan perubahan" : "Buat booking"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
