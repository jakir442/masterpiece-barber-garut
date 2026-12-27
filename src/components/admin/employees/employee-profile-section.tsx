"use client";

import { Camera, LoaderCircle, Save, Search, Trash2, UserRound } from "lucide-react";
import type { FormEvent } from "react";

import type { EmployeeProfile, ProfileForm } from "./types";
import { AlertMessage, Field, Notice, inputClass, primaryButton, secondaryButton } from "./shared";
import { DEFAULT_PROFILE_IMAGE } from "./utils";

type EmployeeProfileSectionProps = {
  employeeProfile: EmployeeProfile | null;
  profileForm: ProfileForm;
  profileImagePreview: string;
  profileLoading: boolean;
  profileSaving: boolean;
  profileSearched: boolean;
  profileError: string;
  profileNotice: string;
  imageFailed: boolean;
  onEmailChange: (value: string) => void;
  onAddressChange: (value: string) => void;
  onDateOfBirthChange: (value: string) => void;
  onChoosePhoto: (file: File | null) => void;
  onRemovePhoto: () => void;
  onFindEmployee: (event: FormEvent<HTMLFormElement>) => void;
  onSaveProfile: (event: FormEvent<HTMLFormElement>) => void;
  onCloseNotice: () => void;
  onImageError: () => void;
};

export default function EmployeeProfileSection({
  employeeProfile,
  profileForm,
  profileImagePreview,
  profileLoading,
  profileSaving,
  profileSearched,
  profileError,
  profileNotice,
  imageFailed,
  onEmailChange,
  onAddressChange,
  onDateOfBirthChange,
  onChoosePhoto,
  onRemovePhoto,
  onFindEmployee,
  onSaveProfile,
  onCloseNotice,
  onImageError,
}: EmployeeProfileSectionProps) {
  return (
    <section className="rounded-2xl border border-[var(--ad-batas)] bg-[var(--ad-permukaan)] p-5 sm:p-6">
      <div className="mb-5">
        <h2 className="text-lg font-bold">Profil Karyawan</h2>
        <p className="mt-1 text-sm leading-6 text-[var(--ad-redup)]">
          Cari karyawan berdasarkan email untuk mengubah informasi profil dan foto.
        </p>
      </div>

      <form onSubmit={onFindEmployee} className="flex flex-col gap-3 sm:flex-row">
        <div className="flex-1">
          <label htmlFor="employee-search-email" className="sr-only">
            Email karyawan
          </label>
          <input
            id="employee-search-email"
            type="email"
            value={profileForm.email}
            onChange={(event) => onEmailChange(event.target.value)}
            placeholder="Masukkan email karyawan"
            className={inputClass}
            autoComplete="email"
            required
          />
        </div>

        <button type="submit" disabled={profileLoading} className={primaryButton}>
          {profileLoading ? (
            <LoaderCircle size={17} className="animate-spin" />
          ) : (
            <Search size={17} />
          )}
          {profileLoading ? "Mencari..." : "Cari Karyawan"}
        </button>
      </form>

      {profileError && <AlertMessage message={profileError} />}

      {profileNotice && (
        <div className="mt-4">
          <Notice message={profileNotice} onClose={onCloseNotice} />
        </div>
      )}

      {employeeProfile && (
        <form onSubmit={onSaveProfile} className="mt-6 space-y-6">
          <div className="flex flex-col gap-5 rounded-xl border border-[var(--ad-batas)] bg-[var(--ad-latar)] p-4 sm:flex-row sm:items-center">
            <div className="flex shrink-0 justify-center sm:justify-start">
              <div className="relative size-24 overflow-hidden rounded-full border border-[var(--ad-batas)] bg-[var(--ad-permukaan)]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={
                    !imageFailed && profileImagePreview
                      ? profileImagePreview
                      : DEFAULT_PROFILE_IMAGE
                  }
                  alt={`Foto ${employeeProfile.name}`}
                  className="size-full object-cover"
                  onError={onImageError}
                />
              </div>
            </div>

            <div className="min-w-0 flex-1 text-center sm:text-left">
              <h3 className="text-lg font-bold">{employeeProfile.name}</h3>
              <p className="mt-1 break-all text-sm text-[var(--ad-redup)]">
                {employeeProfile.email}
              </p>
              <p className="mt-2 text-xs text-[var(--ad-redup)]">
                {employeeProfile.active ? "Status aktif" : "Status nonaktif"}
              </p>

              <div className="mt-4 flex flex-wrap justify-center gap-2 sm:justify-start">
                <label className={secondaryButton}>
                  <Camera size={16} />
                  Pilih Foto
                  <input
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={(event) => {
                      onChoosePhoto(event.target.files?.[0] ?? null);
                      event.currentTarget.value = "";
                    }}
                  />
                </label>

                {(profileForm.photo ||
                  (employeeProfile.profileImage && !profileForm.removePhoto)) && (
                  <button type="button" onClick={onRemovePhoto} className={secondaryButton}>
                    <Trash2 size={16} />
                    Hapus Foto
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <Field label="Email">
              <input
                type="email"
                value={profileForm.email}
                onChange={(event) => onEmailChange(event.target.value)}
                className={inputClass}
                required
              />
            </Field>

            <Field label="Tanggal Lahir">
              <input
                type="date"
                value={profileForm.dateOfBirth}
                onChange={(event) => onDateOfBirthChange(event.target.value)}
                className={inputClass}
              />
            </Field>

            <div className="md:col-span-2">
              <Field label="Alamat">
                <textarea
                  value={profileForm.address}
                  onChange={(event) => onAddressChange(event.target.value)}
                  className={`${inputClass} min-h-24 resize-y`}
                  placeholder="Masukkan alamat karyawan"
                  rows={3}
                />
              </Field>
            </div>
          </div>

          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button
              type="button"
              disabled={profileSaving}
              onClick={() => {
                onEmailChange(employeeProfile.email);
                onAddressChange(employeeProfile.address);
                onDateOfBirthChange(employeeProfile.dateOfBirth);
              }}
              className={secondaryButton}
            >
              Reset Data
            </button>

            <button type="submit" disabled={profileSaving} className={primaryButton}>
              {profileSaving ? (
                <LoaderCircle size={17} className="animate-spin" />
              ) : (
                <Save size={17} />
              )}
              {profileSaving ? "Menyimpan..." : "Simpan Profil"}
            </button>
          </div>
        </form>
      )}

      {!employeeProfile && profileSearched && !profileLoading && !profileError && (
        <div className="mt-6 rounded-xl border border-dashed border-[var(--ad-batas)] p-6 text-center">
          <UserRound size={30} className="mx-auto text-[var(--ad-redup)]" />
          <p className="mt-3 text-sm text-[var(--ad-redup)]">Data karyawan belum tersedia.</p>
        </div>
      )}
    </section>
  );
}
