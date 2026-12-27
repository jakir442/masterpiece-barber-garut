"use client";

import { AlertCircle, LoaderCircle, RefreshCw, Wallet } from "lucide-react";

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";

import EmployeeProfileSection from "./employee-profile-section";
import IncomeSummarySection from "./income-summary-section";
import ManualIncomeSection from "./manual-income-section";
import CommissionSection from "./commission-section";
import PaymentHistorySection from "./payment-history-section";
import IncomeModals from "./income-modals";

import type {
  BarberIncome,
  EmployeeLookup,
  EmployeeProfile,
  IncomeResponse,
  IncomeSettings,
  ManualIncome,
  ManualIncomeForm,
  PaymentFilter,
  PaymentHistory,
  PaymentMethod,
  ProfileForm,
} from "./types";

import {
  emptyManualForm,
  emptyProfileForm,
  initialSettings,
  initialSummary,
  readResponse,
  statusMap,
  currentMonth,
} from "./utils";

import { Notice } from "./shared";

export default function EmployeesPage() {
  // Ringkasan dan komisi.
  const [data, setData] = useState<BarberIncome[]>([]);
  const [payments, setPayments] = useState<PaymentHistory[]>([]);
  const [summary, setSummary] = useState(initialSummary);
  const [settings, setSettings] = useState<IncomeSettings>(initialSettings);
  const [draftSettings, setDraftSettings] = useState<IncomeSettings>(initialSettings);

  const [search, setSearch] = useState("");
  const [month, setMonth] = useState(currentMonth());
  const [paymentFilter, setPaymentFilter] = useState<PaymentFilter>("semua");

  // Pendapatan manual.
  const [manualIncomes, setManualIncomes] = useState<ManualIncome[]>([]);
  const [manualSearch, setManualSearch] = useState("");
  const [manualForm, setManualForm] = useState<ManualIncomeForm>(emptyManualForm());
  const [editingManual, setEditingManual] = useState<ManualIncome | null>(null);
  const [manualModalOpen, setManualModalOpen] = useState(false);
  const [savingManual, setSavingManual] = useState(false);
  const [deletingManualId, setDeletingManualId] = useState<string | null>(null);
  const [manualError, setManualError] = useState("");

  // Pembayaran.
  const [selectedBarber, setSelectedBarber] = useState<BarberIncome | null>(null);
  const [paymentAmount, setPaymentAmount] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("cash");
  const [paymentNote, setPaymentNote] = useState("");
  const [savingPayment, setSavingPayment] = useState(false);
  const [paymentError, setPaymentError] = useState("");

  // Pengaturan komisi.
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [savingSettings, setSavingSettings] = useState(false);
  const [settingsError, setSettingsError] = useState("");

  //   Pencarian Karyawan
  const [manualEmployee, setManualEmployee] = useState<EmployeeLookup | null>(null);
  const [lookingUpManualEmployee, setLookingUpManualEmployee] = useState(false);

  // Profil karyawan.
  const [employeeProfile, setEmployeeProfile] = useState<EmployeeProfile | null>(null);
  const [profileForm, setProfileForm] = useState<ProfileForm>(emptyProfileForm());
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileSearched, setProfileSearched] = useState(false);
  const [profileError, setProfileError] = useState("");
  const [profileNotice, setProfileNotice] = useState("");
  const [imageFailed, setImageFailed] = useState(false);

  // Status halaman.
  const [loading, setLoading] = useState(true);
  const [loadingManual, setLoadingManual] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadIncome = useCallback(
    async (signal?: AbortSignal) => {
      const params = new URLSearchParams({
        month,
        status: statusMap[paymentFilter],
        search: search.trim(),
      });

      const response = await fetch(`/api/admin/income?${params.toString()}`, {
        method: "GET",
        cache: "no-store",
        credentials: "same-origin",
        signal,
      });

      const result = (await readResponse(response)) as IncomeResponse;

      setData(Array.isArray(result.data) ? result.data : []);
      setPayments(Array.isArray(result.payments) ? result.payments : []);
      setSummary(result.summary ?? initialSummary);
      setSettings(result.settings ?? initialSettings);
    },
    [month, paymentFilter, search],
  );

  const loadManualIncomes = useCallback(
    async (signal?: AbortSignal) => {
      const params = new URLSearchParams({
        month,
        search: manualSearch.trim(),
      });

      const response = await fetch(`/api/admin/income/manual?${params.toString()}`, {
        method: "GET",
        cache: "no-store",
        credentials: "same-origin",
        signal,
      });

      const result = await readResponse(response);
      const incomes = Array.isArray(result.data)
        ? result.data
        : Array.isArray(result.incomes)
          ? result.incomes
          : [];

      setManualIncomes(incomes);
    },
    [month, manualSearch],
  );

  useEffect(() => {
    const controller = new AbortController();
    const timeout = window.setTimeout(
      () => {
        setLoading(true);
        setError("");

        loadIncome(controller.signal)
          .catch((cause: unknown) => {
            if (cause instanceof Error && cause.name === "AbortError") return;
            setError(cause instanceof Error ? cause.message : "Gagal memuat data pendapatan.");
          })
          .finally(() => {
            if (!controller.signal.aborted) setLoading(false);
          });
      },
      search.trim() ? 300 : 0,
    );

    return () => {
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [loadIncome, search]);

  useEffect(() => {
    const controller = new AbortController();
    const timeout = window.setTimeout(
      () => {
        setLoadingManual(true);

        loadManualIncomes(controller.signal)
          .catch((cause: unknown) => {
            if (cause instanceof Error && cause.name === "AbortError") return;

            setError(cause instanceof Error ? cause.message : "Gagal memuat pendapatan manual.");
          })
          .finally(() => {
            if (!controller.signal.aborted) setLoadingManual(false);
          });
      },
      manualSearch.trim() ? 300 : 0,
    );

    return () => {
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [loadManualIncomes, manualSearch]);

  const profileImagePreview = useMemo(() => {
    if (profileForm.photo) {
      return URL.createObjectURL(profileForm.photo);
    }

    if (profileForm.removePhoto) {
      return "";
    }

    return employeeProfile?.profileImage ?? "";
  }, [profileForm.photo, profileForm.removePhoto, employeeProfile?.profileImage]);

  useEffect(() => {
    if (!profileForm.photo || !profileImagePreview.startsWith("blob:")) {
      return;
    }

    const objectUrl = profileImagePreview;

    return () => {
      URL.revokeObjectURL(objectUrl);
    };
  }, [profileForm.photo, profileImagePreview]);

  const refreshAll = useCallback(async () => {
    setError("");
    setLoading(true);
    setLoadingManual(true);

    const results = await Promise.allSettled([loadIncome(), loadManualIncomes()]);

    const failures = results.filter((result) => result.status === "rejected");

    if (failures.length > 0) {
      const firstFailure = failures[0];

      setError(
        firstFailure.status === "rejected" && firstFailure.reason instanceof Error
          ? firstFailure.reason.message
          : "Sebagian data gagal diperbarui.",
      );
    }

    setLoading(false);
    setLoadingManual(false);
  }, [loadIncome, loadManualIncomes]);

  // Pencarian profil karyawan berdasarkan email.
  const handleFindEmployee = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const email = profileForm.email.trim();

    if (!email) {
      setProfileError("Masukkan email karyawan terlebih dahulu.");
      return;
    }

    setProfileLoading(true);
    setProfileError("");
    setProfileNotice("");
    setProfileSearched(false);
    setEmployeeProfile(null);

    try {
      const params = new URLSearchParams({ email });
      const response = await fetch(`/api/admin/employees/profile?${params.toString()}`, {
        method: "GET",
        cache: "no-store",
        credentials: "same-origin",
      });

      const result = await readResponse(response);
      const profile = (result.data ?? result.employee) as EmployeeProfile | undefined;

      if (!profile) {
        throw new Error("Data karyawan tidak ditemukan.");
      }

      setEmployeeProfile(profile);
      setProfileForm({
        email: profile.email ?? "",
        address: profile.address ?? "",
        dateOfBirth: profile.dateOfBirth ? profile.dateOfBirth.slice(0, 10) : "",
        photo: null,
        removePhoto: false,
      });
      setProfileSearched(true);
    } catch (cause) {
      setProfileError(cause instanceof Error ? cause.message : "Gagal mencari karyawan.");
      setProfileSearched(true);
    } finally {
      setProfileLoading(false);
    }
  };

  const handleChoosePhoto = (file: File | null) => {
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setProfileError("File yang dipilih harus berupa gambar.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setProfileError("Ukuran foto maksimal 5 MB.");
      return;
    }

    setProfileError("");
    setProfileForm((previous) => ({
      ...previous,
      photo: file,
      removePhoto: false,
    }));
  };

  const handleRemovePhoto = () => {
    setProfileForm((previous) => ({
      ...previous,
      photo: null,
      removePhoto: true,
    }));
    setImageFailed(false);
  };

  const handleSaveProfile = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!employeeProfile) return;

    setProfileSaving(true);
    setProfileError("");
    setProfileNotice("");

    try {
      const formData = new FormData();
      formData.set("email", profileForm.email.trim());
      formData.set("address", profileForm.address);
      formData.set("dateOfBirth", profileForm.dateOfBirth);

      if (profileForm.photo) {
        formData.set("photo", profileForm.photo);
      }

      if (profileForm.removePhoto) {
        formData.set("removePhoto", "true");
      }

      const response = await fetch(
        `/api/admin/employees/profile?id=${encodeURIComponent(employeeProfile._id)}`,
        {
          method: "PATCH",
          credentials: "same-origin",
          body: formData,
        },
      );

      const result = await readResponse(response);
      const updatedProfile = (result.data ?? result.employee) as EmployeeProfile | undefined;

      if (updatedProfile) {
        setEmployeeProfile(updatedProfile);
        setProfileForm({
          email: updatedProfile.email ?? "",
          address: updatedProfile.address ?? "",
          dateOfBirth: updatedProfile.dateOfBirth ? updatedProfile.dateOfBirth.slice(0, 10) : "",
          photo: null,
          removePhoto: false,
        });
      } else {
        setProfileForm((previous) => ({
          ...previous,
          photo: null,
          removePhoto: false,
        }));
      }

      setProfileNotice("Profil karyawan berhasil diperbarui.");
    } catch (cause) {
      setProfileError(cause instanceof Error ? cause.message : "Gagal menyimpan profil karyawan.");
    } finally {
      setProfileSaving(false);
    }
  };

  // Pendapatan manual.

  const openCreateManual = () => {
    setEditingManual(null);
    setManualForm(emptyManualForm());
    setManualEmployee(null);
    setManualError("");
    setManualModalOpen(true);
  };

  const openEditManual = (income: ManualIncome) => {
    setEditingManual(income);
    setManualForm({
      employeeId: income.employeeId ?? "",
      barberId: income.barberId ?? "",
      barberName: income.barberName,
      amount: String(income.amount),
      date: income.date ? income.date.slice(0, 10) : currentMonth() + "-01",
      description: income.description ?? "",
    });
    setManualEmployee(null);
    setManualError("");
    setManualModalOpen(true);
  };

  const closeManualModal = () => {
    if (savingManual || lookingUpManualEmployee) return;

    setManualModalOpen(false);
    setEditingManual(null);
    setManualEmployee(null);
    setManualError("");
  };

  const handleManualFormChange = (field: keyof ManualIncomeForm, value: string) => {
    setManualForm((previous) => {
      if (field === "employeeId") {
        return {
          ...previous,
          employeeId: value,
          barberId: "",
          barberName: "",
        };
      }

      return { ...previous, [field]: value };
    });

    if (field === "employeeId") {
      setManualEmployee(null);
      setManualError("");
    }
  };

  const handleLookupManualEmployee = async () => {
    const employeeId = manualForm.employeeId.trim();

    if (!/^\d{6}$/.test(employeeId)) {
      setManualError("Masukkan ID karyawan yang terdiri dari 6 digit.");
      setManualEmployee(null);
      return;
    }

    setLookingUpManualEmployee(true);
    setManualEmployee(null);
    setManualError("");

    try {
      const params = new URLSearchParams({ employeeId });
      const response = await fetch(`/api/admin/employees/lookup?${params.toString()}`, {
        method: "GET",
        cache: "no-store",
        credentials: "same-origin",
      });

      const result = await readResponse(response);
      const employee = (result.data ?? result.employee) as EmployeeLookup | undefined;

      if (!employee?._id || employee.employeeId !== employeeId) {
        throw new Error("Data karyawan tidak valid.");
      }

      setManualEmployee(employee);
      setManualForm((previous) => ({
        ...previous,
        employeeId: employee.employeeId,
        barberId: employee._id,
        barberName: employee.name,
      }));
    } catch (cause) {
      setManualError(cause instanceof Error ? cause.message : "Gagal mencari karyawan.");
    } finally {
      setLookingUpManualEmployee(false);
    }
  };

  const handleSaveManual = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (savingManual) return;

    if (
      !manualEmployee ||
      manualEmployee._id !== manualForm.barberId ||
      manualEmployee.employeeId !== manualForm.employeeId
    ) {
      setManualError("Cari dan pastikan ID karyawan terlebih dahulu.");
      return;
    }

    setSavingManual(true);
    setManualError("");

    try {
      const payload = {
        barberId: manualEmployee._id,
        employeeId: manualEmployee.employeeId,
        barberName: manualEmployee.name,
        amount: Number(manualForm.amount),
        date: manualForm.date,
        description: manualForm.description.trim(),
      };

      if (
        !payload.barberId ||
        !/^\d{6}$/.test(payload.employeeId) ||
        !payload.barberName.trim() ||
        !Number.isSafeInteger(payload.amount) ||
        payload.amount <= 0 ||
        !payload.date ||
        !payload.description ||
        payload.description.length > 500
      ) {
        throw new Error("Lengkapi seluruh data dengan benar.");
      }

      const response = await fetch(
        editingManual
          ? `/api/admin/income/manual/${encodeURIComponent(editingManual._id)}`
          : "/api/admin/income/manual",
        {
          method: editingManual ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "same-origin",
          body: JSON.stringify(payload),
        },
      );

      await readResponse(response);

      setManualModalOpen(false);
      setEditingManual(null);
      setManualEmployee(null);
      setManualForm(emptyManualForm());
      setNotice(
        editingManual
          ? "Pendapatan manual berhasil diperbarui."
          : "Pendapatan manual berhasil ditambahkan.",
      );

      await loadManualIncomes();
    } catch (cause) {
      setManualError(cause instanceof Error ? cause.message : "Gagal menyimpan pendapatan manual.");
    } finally {
      setSavingManual(false);
    }
  };

  const handleDeleteManual = async (income: ManualIncome) => {
    const confirmed = window.confirm(`Hapus pendapatan manual untuk ${income.barberName}?`);

    if (!confirmed) return;

    setDeletingManualId(income._id);
    setError("");

    try {
      const response = await fetch(`/api/admin/income/manual/${encodeURIComponent(income._id)}`, {
        method: "DELETE",
        credentials: "same-origin",
      });

      await readResponse(response);

      setNotice("Pendapatan manual berhasil dihapus.");
      await loadManualIncomes();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Gagal menghapus pendapatan manual.");
    } finally {
      setDeletingManualId(null);
    }
  };

  // Pengaturan komisi.
  const openSettings = () => {
    setDraftSettings({ ...settings });
    setSettingsError("");
    setSettingsOpen(true);
  };

  const closeSettings = () => {
    if (savingSettings) return;

    setSettingsOpen(false);
    setSettingsError("");
  };

  const handleSaveSettings = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (
      !Number.isFinite(draftSettings.commissionRate) ||
      draftSettings.commissionRate < 0 ||
      draftSettings.commissionRate > 100
    ) {
      setSettingsError("Persentase komisi harus antara 0 dan 100.");
      return;
    }

    setSavingSettings(true);
    setSettingsError("");

    try {
      const response = await fetch("/api/admin/income/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify(draftSettings),
      });

      const result = await readResponse(response);
      const updatedSettings = (result.settings ?? result.data) as IncomeSettings | undefined;

      if (updatedSettings) {
        setSettings(updatedSettings);
        setDraftSettings(updatedSettings);
      } else {
        setSettings(draftSettings);
      }

      setSettingsOpen(false);
      setNotice("Pengaturan komisi berhasil diperbarui.");
      await loadIncome();
    } catch (cause) {
      setSettingsError(
        cause instanceof Error ? cause.message : "Gagal menyimpan pengaturan komisi.",
      );
    } finally {
      setSavingSettings(false);
    }
  };

  // Pembayaran pendapatan.
  const openPayment = (barber: BarberIncome) => {
    setSelectedBarber(barber);
    setPaymentAmount(String(barber.unpaid));
    setPaymentMethod("cash");
    setPaymentNote("");
    setPaymentError("");
  };

  const closePayment = () => {
    if (savingPayment) return;

    setSelectedBarber(null);
    setPaymentAmount("");
    setPaymentNote("");
    setPaymentMethod("cash");
    setPaymentError("");
  };

  const handleSavePayment = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!selectedBarber) return;

    const amount = Number(paymentAmount);

    if (!Number.isFinite(amount) || amount <= 0 || amount > selectedBarber.unpaid) {
      setPaymentError("Nominal pembayaran tidak valid.");
      return;
    }

    setSavingPayment(true);
    setPaymentError("");

    try {
      const response = await fetch("/api/admin/income/payments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({
          barberId: selectedBarber.barberId,
          amount,
          method: paymentMethod,
          note: paymentNote.trim(),
          month,
        }),
      });

      await readResponse(response);

      setSelectedBarber(null);
      setNotice("Pembayaran pendapatan berhasil dicatat.");
      await loadIncome();
    } catch (cause) {
      setPaymentError(cause instanceof Error ? cause.message : "Gagal menyimpan pembayaran.");
    } finally {
      setSavingPayment(false);
    }
  };

  return (
    <div className="space-y-6 pb-10">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm text-[var(--ad-redup)]">Manajemen / Karyawan</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
            Pengaturan Pendapatan Karyawan
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--ad-redup)]">
            Kelola profil karyawan, pendapatan tambahan, komisi barber, dan riwayat pembayaran dalam
            satu halaman.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void refreshAll()}
          disabled={loading || loadingManual}
          className="inline-flex min-h-11 items-center justify-center gap-2 self-start rounded-xl border border-[var(--ad-batas)] bg-[var(--ad-permukaan)] px-4 py-2.5 text-sm font-semibold transition hover:border-[var(--ad-aksen)] disabled:opacity-50 sm:self-auto"
        >
          {loading || loadingManual ? (
            <LoaderCircle size={17} className="animate-spin" />
          ) : (
            <RefreshCw size={17} />
          )}
          Perbarui Data
        </button>
      </header>

      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-500">
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          <p className="flex-1">{error}</p>
          <button type="button" onClick={() => setError("")} className="text-xs font-semibold">
            Tutup
          </button>
        </div>
      )}

      {notice && <Notice message={notice} onClose={() => setNotice("")} />}

      <EmployeeProfileSection
        employeeProfile={employeeProfile}
        profileForm={profileForm}
        profileImagePreview={profileImagePreview}
        profileLoading={profileLoading}
        profileSaving={profileSaving}
        profileSearched={profileSearched}
        profileError={profileError}
        profileNotice={profileNotice}
        imageFailed={imageFailed}
        onEmailChange={(value) => setProfileForm((previous) => ({ ...previous, email: value }))}
        onAddressChange={(value) => setProfileForm((previous) => ({ ...previous, address: value }))}
        onDateOfBirthChange={(value) =>
          setProfileForm((previous) => ({
            ...previous,
            dateOfBirth: value,
          }))
        }
        onChoosePhoto={handleChoosePhoto}
        onRemovePhoto={handleRemovePhoto}
        onFindEmployee={handleFindEmployee}
        onSaveProfile={handleSaveProfile}
        onCloseNotice={() => setProfileNotice("")}
        onImageError={() => setImageFailed(true)}
      />

      <IncomeSummarySection
        month={month}
        onMonthChange={setMonth}
        summary={summary}
        settings={settings}
        loading={loading}
        onRefresh={() => void refreshAll()}
        onOpenSettings={openSettings}
      />

      <ManualIncomeSection
        incomes={manualIncomes}
        search={manualSearch}
        loading={loadingManual}
        deletingId={deletingManualId}
        onSearchChange={setManualSearch}
        onCreate={openCreateManual}
        onEdit={openEditManual}
        onDelete={(income) => void handleDeleteManual(income)}
      />

      <CommissionSection
        data={data}
        loading={loading}
        search={search}
        paymentFilter={paymentFilter}
        onSearchChange={setSearch}
        onPaymentFilterChange={setPaymentFilter}
        onOpenPayment={openPayment}
      />

      <PaymentHistorySection payments={payments} loading={loading} />

      <IncomeModals
        manual={{
          open: manualModalOpen,
          editing: editingManual,
          form: manualForm,
          employee: manualEmployee,
          lookupLoading: lookingUpManualEmployee,
          saving: savingManual,
          error: manualError,
          onClose: closeManualModal,
          onSubmit: handleSaveManual,
          onChange: handleManualFormChange,
          onLookup: handleLookupManualEmployee,
        }}
        settings={{
          open: settingsOpen,
          settings: draftSettings,
          saving: savingSettings,
          error: settingsError,
          onClose: closeSettings,
          onSubmit: handleSaveSettings,
          onCommissionRateChange: (value) =>
            setDraftSettings((previous) => ({
              ...previous,
              commissionRate: value,
            })),
          onPeriodChange: (value) =>
            setDraftSettings((previous) => ({
              ...previous,
              period: value,
            })),
        }}
        payment={{
          barber: selectedBarber,
          amount: paymentAmount,
          method: paymentMethod,
          note: paymentNote,
          saving: savingPayment,
          error: paymentError,
          onClose: closePayment,
          onSubmit: handleSavePayment,
          onAmountChange: setPaymentAmount,
          onMethodChange: setPaymentMethod,
          onNoteChange: setPaymentNote,
        }}
      />

      <div className="flex items-center gap-2 border-t border-[var(--ad-batas)] pt-4 text-xs text-[var(--ad-redup)]">
        <Wallet size={15} />
        <span>Pendapatan manual dicatat terpisah dari komisi otomatis.</span>
      </div>
    </div>
  );
}
