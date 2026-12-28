"use client";

import { type ChangeEvent, type FormEvent, useEffect, useMemo, useState } from "react";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Clock3,
  ImagePlus,
  LoaderCircle,
  Pencil,
  Plus,
  Search,
  Scissors,
  Trash2,
  X,
} from "lucide-react";

import {
  ServiceImageGallery,
  ServiceImagePicker,
  type PreviewImage,
  type ServiceImage,
} from "@/components/admin/service-image-gallery";

type ServiceTargetGender = "male" | "female" | "unisex";

interface ServiceItem {
  _id: string;
  nama: string;
  slug: string;
  kategori: string;
  deskripsi: string;
  durasiMenit: number;
  harga: number;
  targetGender: ServiceTargetGender;
  aktif: boolean;
  urutan: number;
  images?: ServiceImage[] | null;
  image?: string | null;
  imagePublicId?: string | null;
}

interface ApiResponse<T> {
  data?: T;
  message?: string;
}

interface ServiceForm {
  nama: string;
  kategori: string;
  deskripsi: string;
  durasiMenit: string;
  harga: string;
  targetGender: ServiceTargetGender;
  aktif: boolean;
  urutan: string;
  images: PreviewImage[];
}

type FormErrors = Partial<Record<keyof ServiceForm, string>>;

const MAX_IMAGES = 4;
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const PAGE_SIZE = 6;

const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

const GENDER_OPTIONS: {
  value: ServiceTargetGender;
  label: string;
  description: string;
}[] = [
  {
    value: "male",
    label: "Laki-laki",
    description: "Layanan khusus pria.",
  },
  {
    value: "female",
    label: "Perempuan",
    description: "Layanan khusus wanita.",
  },
  {
    value: "unisex",
    label: "Semua gender",
    description: "Layanan untuk siapa saja.",
  },
];

const emptyForm: ServiceForm = {
  nama: "",
  kategori: "Haircut",
  deskripsi: "",
  durasiMenit: "30",
  harga: "0",
  targetGender: "male",
  aktif: true,
  urutan: "0",
  images: [],
};

const inputClassName =
  "w-full rounded-lg border border-garis bg-white px-3 py-2.5 text-sm text-tinta outline-none transition placeholder:text-redup/70 focus:border-aksen focus:ring-2 focus:ring-aksen/15";

const formatCurrency = (value: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);

function createSlug(value: string) {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function createLocalId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function normalizeTargetGender(value: unknown): ServiceTargetGender {
  if (value === "male" || value === "female" || value === "unisex") {
    return value;
  }

  // Kompatibilitas dengan layanan lama yang belum memiliki targetGender.
  return "unisex";
}

function getGenderLabel(value: unknown) {
  const gender = normalizeTargetGender(value);

  if (gender === "female") return "Perempuan";
  if (gender === "unisex") return "Semua gender";

  return "Laki-laki";
}

function getGenderBadgeClass(value: unknown) {
  const gender = normalizeTargetGender(value);

  if (gender === "female") {
    return "bg-pink-50 text-pink-700";
  }

  if (gender === "unisex") {
    return "bg-blue-50 text-blue-700";
  }

  return "bg-gray-100 text-gray-700";
}

async function readResponse<T>(response: Response): Promise<ApiResponse<T>> {
  const text = await response.text();

  let result: ApiResponse<T> = {};

  if (text.trim()) {
    try {
      result = JSON.parse(text) as ApiResponse<T>;
    } catch {
      throw new Error(
        `Respons server bukan JSON (HTTP ${response.status}). Periksa terminal Next.js.`,
      );
    }
  }

  if (!response.ok) {
    throw new Error(result.message || `Permintaan gagal dengan status HTTP ${response.status}.`);
  }

  if (!text.trim()) {
    throw new Error(`Server mengembalikan respons kosong (HTTP ${response.status}).`);
  }

  return result;
}

async function fetchServices(signal?: AbortSignal) {
  const response = await fetch("/api/admin/services", {
    method: "GET",
    cache: "no-store",
    signal,
  });

  const result = await readResponse<ServiceItem[]>(response);

  if (!Array.isArray(result.data)) {
    throw new Error("Format data layanan dari server tidak valid.");
  }

  return result.data;
}

function normalizeImages(service: ServiceItem): PreviewImage[] {
  const storedImages = Array.isArray(service.images) ? service.images : [];

  const validImages = storedImages
    .filter((image) => typeof image?.url === "string" && image.url.trim().length > 0)
    .slice(0, MAX_IMAGES)
    .map((image) => ({
      url: image.url.trim(),
      publicId: typeof image.publicId === "string" ? image.publicId : "",
      previewUrl: image.url.trim(),
      uploading: false,
      localId: createLocalId(),
    }));

  if (validImages.length > 0) {
    return validImages;
  }

  // Kompatibilitas dengan format foto lama.
  if (typeof service.image === "string" && service.image.trim().length > 0) {
    return [
      {
        url: service.image.trim(),
        publicId: service.imagePublicId ?? "",
        previewUrl: service.image.trim(),
        uploading: false,
        localId: createLocalId(),
      },
    ];
  }

  return [];
}

function validateForm(form: ServiceForm): FormErrors {
  const errors: FormErrors = {};

  if (!form.nama.trim()) {
    errors.nama = "Nama layanan wajib diisi.";
  } else if (form.nama.trim().length > 100) {
    errors.nama = "Nama maksimal 100 karakter.";
  }

  if (!form.kategori.trim()) {
    errors.kategori = "Kategori wajib diisi.";
  }

  if (!form.deskripsi.trim()) {
    errors.deskripsi = "Deskripsi wajib diisi.";
  }

  if (
    form.targetGender !== "male" &&
    form.targetGender !== "female" &&
    form.targetGender !== "unisex"
  ) {
    errors.targetGender = "Pilih target pelanggan yang valid.";
  }

  const price = Number(form.harga);

  if (form.harga.trim() === "" || !Number.isSafeInteger(price) || price < 0) {
    errors.harga = "Harga harus berupa bilangan bulat minimal 0.";
  }

  const duration = Number(form.durasiMenit);

  if (
    form.durasiMenit.trim() === "" ||
    !Number.isSafeInteger(duration) ||
    duration < 1 ||
    duration > 1440
  ) {
    errors.durasiMenit = "Durasi harus antara 1 sampai 1440 menit.";
  }

  const order = Number(form.urutan);

  if (form.urutan.trim() === "" || !Number.isSafeInteger(order) || order < 0) {
    errors.urutan = "Urutan harus berupa bilangan bulat minimal 0.";
  }

  if (form.images.length > MAX_IMAGES) {
    errors.images = `Maksimal ${MAX_IMAGES} foto per layanan.`;
  }

  if (form.images.some((image) => image.uploading)) {
    errors.images = "Tunggu sampai semua foto selesai diunggah.";
  }

  if (form.images.some((image) => !image.url.trim() || !image.publicId.trim())) {
    errors.images =
      "Ada foto yang belum memiliki URL atau ID Cloudinary. Upload kembali foto tersebut.";
  }

  return errors;
}

function getFormValues(service: ServiceItem): ServiceForm {
  return {
    nama: service.nama ?? "",
    kategori: service.kategori ?? "Haircut",
    deskripsi: service.deskripsi ?? "",
    durasiMenit: String(service.durasiMenit ?? 30),
    harga: String(service.harga ?? 0),
    targetGender: normalizeTargetGender(service.targetGender),
    aktif: service.aktif ?? true,
    urutan: String(service.urutan ?? 0),
    images: normalizeImages(service),
  };
}

function releasePreview(image: PreviewImage) {
  if (image.previewUrl.startsWith("blob:")) {
    URL.revokeObjectURL(image.previewUrl);
  }
}

export default function ServicesManagement() {
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("Semua");
  const [statusFilter, setStatusFilter] = useState("semua");
  const [genderFilter, setGenderFilter] = useState("semua");
  const [currentPage, setCurrentPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingCount, setUploadingCount] = useState(0);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingService, setEditingService] = useState<ServiceItem | null>(null);
  const [deletingService, setDeletingService] = useState<ServiceItem | null>(null);

  const [form, setForm] = useState<ServiceForm>({
    ...emptyForm,
    images: [],
  });

  const [formErrors, setFormErrors] = useState<FormErrors>({});

  useEffect(() => {
    const controller = new AbortController();

    fetchServices(controller.signal)
      .then((data) => {
        setServices(data);
        setError("");
      })
      .catch((caughtError: unknown) => {
        if (controller.signal.aborted) return;

        setError(
          caughtError instanceof Error ? caughtError.message : "Gagal mengambil daftar layanan.",
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, []);

  const categories = useMemo(
    () => [
      "Semua",
      ...new Set(services.map((service) => service.kategori).filter((item) => item?.trim() !== "")),
    ],
    [services],
  );

  const filteredServices = useMemo(() => {
    const query = search.trim().toLowerCase();

    return services.filter((service) => {
      const matchesSearch =
        !query ||
        service.nama?.toLowerCase().includes(query) ||
        service.kategori?.toLowerCase().includes(query) ||
        service.deskripsi?.toLowerCase().includes(query);

      const matchesCategory = category === "Semua" || service.kategori === category;

      const matchesStatus =
        statusFilter === "semua" ||
        (statusFilter === "aktif" && service.aktif) ||
        (statusFilter === "nonaktif" && !service.aktif);

      const targetGender = normalizeTargetGender(service.targetGender);

      const matchesGender = genderFilter === "semua" || targetGender === genderFilter;

      return matchesSearch && matchesCategory && matchesStatus && matchesGender;
    });
  }, [services, search, category, statusFilter, genderFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredServices.length / PAGE_SIZE));

  const safeCurrentPage = Math.min(currentPage, totalPages);

  const paginatedServices = useMemo(() => {
    const startIndex = (safeCurrentPage - 1) * PAGE_SIZE;

    return filteredServices.slice(startIndex, startIndex + PAGE_SIZE);
  }, [filteredServices, safeCurrentPage]);

  const firstItem = filteredServices.length === 0 ? 0 : (safeCurrentPage - 1) * PAGE_SIZE + 1;

  const lastItem = Math.min(safeCurrentPage * PAGE_SIZE, filteredServices.length);

  const activeCount = services.filter((service) => service.aktif).length;

  const inactiveCount = services.length - activeCount;

  const maleCount = services.filter(
    (service) => normalizeTargetGender(service.targetGender) === "male",
  ).length;

  const femaleCount = services.filter(
    (service) => normalizeTargetGender(service.targetGender) === "female",
  ).length;

  const updateField = <K extends keyof ServiceForm>(field: K, value: ServiceForm[K]) => {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));

    setFormErrors((current) => {
      if (!current[field]) return current;

      const next = { ...current };
      delete next[field];
      return next;
    });
  };

  const resetPagination = () => {
    setCurrentPage(1);
  };

  const reloadServices = async () => {
    setLoading(true);
    setError("");
    setNotice("");

    try {
      setServices(await fetchServices());
      resetPagination();
    } catch (caughtError: unknown) {
      setError(
        caughtError instanceof Error ? caughtError.message : "Gagal mengambil daftar layanan.",
      );
    } finally {
      setLoading(false);
    }
  };

  const openCreateModal = () => {
    setEditingService(null);
    setForm({ ...emptyForm, images: [] });
    setFormErrors({});
    setError("");
    setNotice("");
    setModalOpen(true);
  };

  const openEditModal = (service: ServiceItem) => {
    setEditingService(service);
    setForm(getFormValues(service));
    setFormErrors({});
    setError("");
    setNotice("");
    setModalOpen(true);
  };

  const closeModal = () => {
    if (saving || uploadingCount > 0) return;

    form.images.forEach(releasePreview);

    setModalOpen(false);
    setEditingService(null);
    setForm({ ...emptyForm, images: [] });
    setFormErrors({});
  };

  const handleImageChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);

    // Memungkinkan pemilihan file yang sama kembali.
    event.target.value = "";

    if (files.length === 0) return;

    setError("");
    setNotice("");

    const remainingSlots = MAX_IMAGES - form.images.length;

    if (remainingSlots <= 0) {
      setError(`Maksimal ${MAX_IMAGES} foto per layanan.`);
      return;
    }

    if (files.length > remainingSlots) {
      setError(`Kamu hanya bisa menambahkan ${remainingSlots} foto lagi.`);
      return;
    }

    const validFiles: File[] = [];

    for (const file of files) {
      if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
        setError(`File "${file.name}" bukan JPG, PNG, atau WebP. File dilewati.`);
        continue;
      }

      if (file.size > MAX_IMAGE_SIZE) {
        setError(`File "${file.name}" melebihi batas 5 MB. File dilewati.`);
        continue;
      }

      validFiles.push(file);
    }

    if (validFiles.length === 0) return;

    const pendingImages: PreviewImage[] = validFiles.map((file) => ({
      url: "",
      publicId: "",
      previewUrl: URL.createObjectURL(file),
      uploading: true,
      localId: createLocalId(),
    }));

    setForm((current) => ({
      ...current,
      images: [...current.images, ...pendingImages],
    }));

    setUploadingCount((current) => current + validFiles.length);

    let successCount = 0;
    let failureCount = 0;

    for (let index = 0; index < validFiles.length; index += 1) {
      const file = validFiles[index];
      const pendingImage = pendingImages[index];

      try {
        const body = new FormData();
        body.append("file", file);

        const response = await fetch("/api/admin/services/upload-image", {
          method: "POST",
          body,
        });

        const result = await readResponse<ServiceImage>(response);

        const uploadedData = result.data;

        if (
          !uploadedData ||
          typeof uploadedData.url !== "string" ||
          !uploadedData.url.trim() ||
          typeof uploadedData.publicId !== "string" ||
          !uploadedData.publicId.trim()
        ) {
          throw new Error(
            `Respons upload "${file.name}" tidak memiliki URL dan publicId yang valid.`,
          );
        }

        const uploadedImage: PreviewImage = {
          url: uploadedData.url.trim(),
          publicId: uploadedData.publicId.trim(),
          previewUrl: uploadedData.url.trim(),
          uploading: false,
          localId: pendingImage.localId,
        };

        setForm((current) => ({
          ...current,
          images: current.images.map((image) =>
            image.localId === pendingImage.localId ? uploadedImage : image,
          ),
        }));

        releasePreview(pendingImage);
        successCount += 1;
      } catch (caughtError: unknown) {
        releasePreview(pendingImage);

        setForm((current) => ({
          ...current,
          images: current.images.filter((image) => image.localId !== pendingImage.localId),
        }));

        failureCount += 1;

        setError(
          caughtError instanceof Error
            ? `Upload "${file.name}" gagal: ${caughtError.message}`
            : `Gagal mengunggah "${file.name}".`,
        );
      } finally {
        setUploadingCount((current) => Math.max(0, current - 1));
      }
    }

    if (failureCount === 0 && successCount > 0) {
      setNotice(
        `${successCount} foto berhasil diunggah. Klik Simpan perubahan agar foto tersimpan pada layanan.`,
      );
    } else if (successCount > 0) {
      setNotice(`${successCount} foto berhasil diunggah; ${failureCount} foto gagal.`);
    }
  };

  const removeImage = (target: PreviewImage) => {
    if (saving || target.uploading) return;

    releasePreview(target);

    setForm((current) => ({
      ...current,
      images: current.images.filter((image) => image.localId !== target.localId),
    }));

    setFormErrors((current) => {
      const next = { ...current };
      delete next.images;
      return next;
    });
  };

  const handleSave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const errors = validateForm(form);

    setFormErrors(errors);
    setError("");
    setNotice("");

    if (Object.keys(errors).length > 0) {
      setError("Periksa kembali data formulir sebelum menyimpan.");
      return;
    }

    if (uploadingCount > 0) {
      setError("Tunggu sampai semua foto selesai diunggah.");
      return;
    }

    const images: ServiceImage[] = form.images.map(({ url, publicId }) => ({
      url: url.trim(),
      publicId: publicId.trim(),
    }));

    const payload = {
      nama: form.nama.trim(),
      slug: createSlug(form.nama),
      kategori: form.kategori.trim(),
      deskripsi: form.deskripsi.trim(),
      durasiMenit: Number(form.durasiMenit),
      harga: Number(form.harga),
      targetGender: form.targetGender,
      aktif: form.aktif,
      urutan: Number(form.urutan),
      images,
    };

    console.info("[ServicesManagement] Menyimpan layanan", {
      nama: payload.nama,
      targetGender: payload.targetGender,
      jumlahFoto: payload.images.length,
      images: payload.images,
    });

    setSaving(true);

    try {
      const response = await fetch(
        editingService ? `/api/admin/services/${editingService._id}` : "/api/admin/services",
        {
          method: editingService ? "PATCH" : "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        },
      );

      const result = await readResponse<ServiceItem>(response);

      // Muat ulang untuk memverifikasi data tersimpan di database.
      const refreshedServices = await fetchServices();

      const savedId = result.data?._id ?? editingService?._id;

      const savedService = refreshedServices.find((service) => service._id === savedId);

      if (!savedService) {
        throw new Error(
          "Layanan berhasil dikirim, tetapi tidak ditemukan saat memuat ulang daftar. Periksa cabang dan respons API.",
        );
      }

      const savedImages = normalizeImages(savedService);

      if (images.length > 0 && savedImages.length === 0) {
        setServices(refreshedServices);

        throw new Error(
          "Foto sudah dikirim ke API, tetapi tidak ditemukan setelah data dimuat ulang. Periksa penyimpanan images pada API dan MongoDB.",
        );
      }

      setServices(refreshedServices);
      resetPagination();

      form.images.forEach(releasePreview);

      setModalOpen(false);
      setEditingService(null);
      setForm({ ...emptyForm, images: [] });
      setFormErrors({});

      setNotice(
        result.message ||
          (editingService ? "Layanan berhasil diperbarui." : "Layanan berhasil ditambahkan."),
      );
    } catch (caughtError: unknown) {
      setError(caughtError instanceof Error ? caughtError.message : "Gagal menyimpan layanan.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deletingService || deletingId !== null) return;

    const service = deletingService;

    setDeletingId(service._id);
    setError("");
    setNotice("");

    try {
      const response = await fetch(`/api/admin/services/${service._id}`, { method: "DELETE" });

      const result = await readResponse<{ _id: string }>(response);

      setServices((current) => current.filter((item) => item._id !== service._id));

      setDeletingService(null);
      setNotice(result.message || "Layanan berhasil dihapus.");
    } catch (caughtError: unknown) {
      setError(caughtError instanceof Error ? caughtError.message : "Gagal menghapus layanan.");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <main className="services-management mx-auto w-full max-w-7xl space-y-5 p-3 sm:p-4 lg:p-6">
      {/* Header */}
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-aksen">
            Manajemen Cabang
          </p>

          <h1 className="mt-1.5 text-2xl font-bold text-tinta">Layanan</h1>

          <p className="mt-1.5 max-w-xl text-sm leading-5 text-redup">
            Kelola layanan, target pelanggan, harga, durasi, dan hingga empat foto model layanan
            untuk cabang Anda.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => void reloadServices()}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-garis bg-terang px-3 py-2.5 text-sm font-semibold text-tinta transition hover:border-aksen disabled:cursor-not-allowed disabled:opacity-50"
          >
            <LoaderCircle size={15} className={loading ? "animate-spin" : ""} />
            Muat ulang
          </button>

          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#18191B] px-3.5 py-2.5 text-sm font-semibold text-[#C9A23F] transition hover:bg-[#303135]"
          >
            <Plus size={16} />
            Tambah layanan
          </button>
        </div>
      </header>

      {/* Feedback */}
      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-700"
        >
          <X size={17} className="mt-0.5 shrink-0" />
          <p>{error}</p>
        </div>
      )}

      {notice && (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-sm text-emerald-800"
        >
          <Check size={17} className="mt-0.5 shrink-0" />
          <p>{notice}</p>
        </div>
      )}

      {/* Statistik */}
      <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
        <article className="rounded-xl border border-garis bg-terang p-4">
          <p className="text-xs text-redup">Total layanan</p>
          <p className="mt-1.5 text-2xl font-bold text-tinta">{services.length}</p>
        </article>

        <article className="rounded-xl border border-garis bg-terang p-4">
          <p className="text-xs text-redup">Layanan aktif</p>
          <p className="mt-1.5 text-2xl font-bold text-emerald-700">{activeCount}</p>
        </article>

        <article className="rounded-xl border border-garis bg-terang p-4">
          <p className="text-xs text-redup">Layanan nonaktif</p>
          <p className="mt-1.5 text-2xl font-bold text-redup">{inactiveCount}</p>
        </article>

        <article className="rounded-xl border border-garis bg-terang p-4">
          <p className="text-xs text-redup">Layanan laki-laki</p>
          <p className="mt-1.5 text-2xl font-bold text-tinta">{maleCount}</p>
        </article>

        <article className="rounded-xl border border-garis bg-terang p-4">
          <p className="text-xs text-redup">Layanan perempuan</p>
          <p className="mt-1.5 text-2xl font-bold text-pink-700">{femaleCount}</p>
        </article>
      </section>

      {/* Daftar layanan */}
      <section className="space-y-3.5 rounded-xl border border-garis bg-terang p-3 sm:p-4">
        <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 xl:grid-cols-4">
          <label className="relative block">
            <span className="sr-only">Cari layanan</span>

            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-redup" />

            <input
              type="search"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                resetPagination();
              }}
              placeholder="Cari nama layanan..."
              className={`${inputClassName} pl-9`}
            />
          </label>

          <label>
            <span className="sr-only">Filter kategori</span>

            <select
              value={category}
              onChange={(event) => {
                setCategory(event.target.value);
                resetPagination();
              }}
              className={inputClassName}
            >
              {categories.map((item) => (
                <option key={item} value={item}>
                  {item === "Semua" ? "Semua kategori" : item}
                </option>
              ))}
            </select>
          </label>

          <label>
            <span className="sr-only">Filter target pelanggan</span>

            <select
              value={genderFilter}
              onChange={(event) => {
                setGenderFilter(event.target.value);
                resetPagination();
              }}
              className={inputClassName}
            >
              <option value="semua">Semua target pelanggan</option>
              <option value="male">Laki-laki</option>
              <option value="female">Perempuan</option>
              <option value="unisex">Semua gender</option>
            </select>
          </label>

          <label>
            <span className="sr-only">Filter status</span>

            <select
              value={statusFilter}
              onChange={(event) => {
                setStatusFilter(event.target.value);
                resetPagination();
              }}
              className={inputClassName}
            >
              <option value="semua">Semua status</option>
              <option value="aktif">Aktif</option>
              <option value="nonaktif">Nonaktif</option>
            </select>
          </label>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-tinta">Daftar layanan</h2>

          <span className="text-xs text-redup">{filteredServices.length} layanan ditemukan</span>
        </div>

        {loading ? (
          <div className="flex min-h-40 items-center justify-center gap-2.5 text-sm text-redup">
            <LoaderCircle size={19} className="animate-spin" />
            Memuat layanan...
          </div>
        ) : filteredServices.length === 0 ? (
          <div className="flex min-h-48 flex-col items-center justify-center text-center">
            <Scissors size={28} className="text-redup" />

            <p className="mt-3 text-sm font-semibold text-tinta">
              {services.length === 0 ? "Belum ada layanan" : "Layanan tidak ditemukan"}
            </p>

            <p className="mt-1 max-w-sm text-xs leading-5 text-redup">
              {services.length === 0
                ? "Tambahkan layanan pertama untuk cabang Anda."
                : "Coba ubah kata kunci atau filter pencarian."}
            </p>

            {services.length === 0 && (
              <button
                type="button"
                onClick={openCreateModal}
                className="mt-3 inline-flex items-center gap-2 rounded-lg bg-[#18191B] px-3.5 py-2.5 text-sm font-semibold text-[#C9A23F]"
              >
                <Plus size={15} />
                Tambah layanan
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {paginatedServices.map((service) => {
                const images = normalizeImages(service);

                return (
                  <article
                    key={service._id}
                    className="mx-auto w-full max-w-[480px] overflow-hidden rounded-xl border border-garis bg-white transition hover:border-aksen/60"
                  >
                    <ServiceImageGallery images={images} serviceName={service.nama} />

                    <div className="p-3.5">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex min-w-0 items-start gap-2.5">
                          <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-[#18191B] text-[#C9A23F]">
                            <Scissors size={17} />
                          </div>

                          <div className="min-w-0">
                            <h3 className="break-words text-sm font-semibold text-tinta">
                              {service.nama}
                            </h3>

                            <p className="mt-1 text-xs text-redup">{service.kategori}</p>

                            <span
                              className={`mt-2 inline-flex rounded-full px-2 py-1 text-[10px] font-semibold ${getGenderBadgeClass(service.targetGender)}`}
                            >
                              {getGenderLabel(service.targetGender)}
                            </span>

                            {images.length > 0 && (
                              <p className="mt-1 text-[11px] text-redup">{images.length} foto</p>
                            )}
                          </div>
                        </div>

                        <span
                          className={`shrink-0 rounded-full px-2 py-1 text-[10px] font-semibold ${
                            service.aktif
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-gray-100 text-gray-500"
                          }`}
                        >
                          {service.aktif ? "Aktif" : "Nonaktif"}
                        </span>
                      </div>

                      {service.deskripsi && (
                        <p className="mt-3 line-clamp-2 text-xs leading-5 text-redup">
                          {service.deskripsi}
                        </p>
                      )}

                      <div className="mt-3 flex flex-wrap items-end justify-between gap-3 border-t border-garis pt-3">
                        <div className="min-w-0">
                          <p className="break-words text-base font-bold text-tinta">
                            {formatCurrency(service.harga)}
                          </p>

                          <p className="mt-1 flex items-center gap-1.5 text-[11px] text-redup">
                            <Clock3 size={13} />
                            {service.durasiMenit} menit
                          </p>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEditModal(service)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-garis px-2.5 py-2 text-xs font-semibold text-tinta transition hover:border-aksen hover:bg-amber-50"
                          >
                            <Pencil size={13} />
                            Edit
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              setError("");
                              setDeletingService(service);
                            }}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 px-2.5 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50"
                          >
                            <Trash2 size={13} />
                            Hapus
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            {/* Pagination */}
            <div className="flex flex-col gap-3 border-t border-garis pt-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-redup">
                Menampilkan{" "}
                <span className="font-semibold text-tinta">
                  {firstItem}-{lastItem}
                </span>{" "}
                dari <span className="font-semibold text-tinta">{filteredServices.length}</span>{" "}
                layanan
              </p>

              <nav
                aria-label="Navigasi halaman layanan"
                className="flex flex-wrap items-center gap-1"
              >
                <button
                  type="button"
                  onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
                  disabled={safeCurrentPage <= 1}
                  aria-label="Halaman sebelumnya"
                  className="inline-flex size-8 items-center justify-center rounded-lg border border-garis bg-white text-tinta transition hover:border-aksen disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft size={16} />
                </button>

                {Array.from({ length: totalPages }, (_, index) => index + 1)
                  .filter(
                    (page) =>
                      page === 1 || page === totalPages || Math.abs(page - safeCurrentPage) <= 1,
                  )
                  .map((page, index, visiblePages) => {
                    const previousPage = visiblePages[index - 1];

                    const needsEllipsis = previousPage !== undefined && page - previousPage > 1;

                    return (
                      <span key={page} className="contents">
                        {needsEllipsis && (
                          <span aria-hidden="true" className="px-1 text-xs text-redup">
                            …
                          </span>
                        )}

                        <button
                          type="button"
                          onClick={() => setCurrentPage(page)}
                          aria-current={page === safeCurrentPage ? "page" : undefined}
                          aria-label={`Halaman ${page}`}
                          className={`inline-flex size-8 items-center justify-center rounded-lg border text-xs font-semibold transition ${
                            page === safeCurrentPage
                              ? "border-[#18191B] bg-[#18191B] text-[#C9A23F]"
                              : "border-garis bg-white text-tinta hover:border-aksen"
                          }`}
                        >
                          {page}
                        </button>
                      </span>
                    );
                  })}

                <button
                  type="button"
                  onClick={() => setCurrentPage((page) => Math.min(totalPages, page + 1))}
                  disabled={safeCurrentPage >= totalPages}
                  aria-label="Halaman berikutnya"
                  className="inline-flex size-8 items-center justify-center rounded-lg border border-garis bg-white text-tinta transition hover:border-aksen disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronRight size={16} />
                </button>
              </nav>
            </div>
          </>
        )}
      </section>

      {/* Modal tambah/edit layanan */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/55 p-3 backdrop-blur-sm sm:p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeModal();
            }
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="service-form-title"
            className="my-auto w-full max-w-2xl rounded-2xl border border-garis bg-terang shadow-2xl"
          >
            <header className="flex items-start justify-between gap-4 border-b border-garis p-4 sm:p-5">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-aksen">
                  Manajemen Layanan
                </p>

                <h2 id="service-form-title" className="mt-1.5 text-lg font-bold text-tinta">
                  {editingService ? "Edit layanan" : "Tambah layanan"}
                </h2>

                <p className="mt-1 text-xs leading-5 text-redup">
                  Atur target pelanggan dan tambahkan maksimal empat foto model layanan.
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                disabled={saving || uploadingCount > 0}
                aria-label="Tutup formulir"
                className="rounded-lg p-2 text-redup transition hover:bg-white hover:text-tinta disabled:opacity-50"
              >
                <X size={19} />
              </button>
            </header>

            <form onSubmit={handleSave} noValidate>
              <div className="grid grid-cols-1 gap-3.5 p-4 sm:grid-cols-2 sm:p-5">
                {/* Galeri foto */}
                <div className="space-y-2.5 sm:col-span-2">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-sm font-semibold text-tinta">Foto model layanan</span>

                    <span className="text-xs font-medium text-redup">
                      {form.images.length}/{MAX_IMAGES} foto
                    </span>
                  </div>

                  <p className="text-xs leading-5 text-redup">
                    JPG, PNG, atau WebP. Maksimal 5 MB per foto. Disarankan rasio 4:3.
                  </p>

                  <ServiceImagePicker
                    images={form.images}
                    onRemove={removeImage}
                    disabled={saving}
                  />

                  {form.images.length < MAX_IMAGES && (
                    <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-garis bg-white px-4 py-5 text-center transition hover:border-aksen hover:bg-amber-50/30">
                      <div className="flex size-10 items-center justify-center rounded-lg bg-[#18191B] text-[#C9A23F]">
                        <ImagePlus size={20} />
                      </div>

                      <span className="mt-2.5 text-sm font-semibold text-tinta">
                        {form.images.length === 0 ? "Pilih foto model layanan" : "Tambah foto"}
                      </span>

                      <span className="mt-1 text-xs text-redup">
                        {MAX_IMAGES - form.images.length} slot foto tersisa
                      </span>

                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        multiple
                        onChange={(event) => void handleImageChange(event)}
                        disabled={saving || uploadingCount > 0}
                        className="sr-only"
                      />
                    </label>
                  )}

                  {formErrors.images && <p className="text-xs text-red-600">{formErrors.images}</p>}

                  {uploadingCount > 0 && (
                    <p className="flex items-center gap-2 text-xs text-redup">
                      <LoaderCircle size={15} className="animate-spin" />
                      Mengunggah {uploadingCount} foto ke Cloudinary...
                    </p>
                  )}
                </div>

                {/* Nama */}
                <label className="space-y-1.5 sm:col-span-2">
                  <span className="text-sm font-semibold text-tinta">Nama layanan *</span>

                  <input
                    value={form.nama}
                    onChange={(event) => updateField("nama", event.target.value)}
                    placeholder="Contoh: Classic Haircut"
                    maxLength={100}
                    className={inputClassName}
                    aria-invalid={Boolean(formErrors.nama)}
                  />

                  {formErrors.nama && (
                    <span className="text-xs text-red-600">{formErrors.nama}</span>
                  )}
                </label>

                {/* Kategori */}
                <label className="space-y-1.5">
                  <span className="text-sm font-semibold text-tinta">Kategori *</span>

                  <input
                    list="service-categories"
                    value={form.kategori}
                    onChange={(event) => updateField("kategori", event.target.value)}
                    placeholder="Contoh: Haircut"
                    maxLength={60}
                    className={inputClassName}
                  />

                  <datalist id="service-categories">
                    {categories
                      .filter((item) => item !== "Semua")
                      .map((item) => (
                        <option key={item} value={item} />
                      ))}
                  </datalist>

                  {formErrors.kategori && (
                    <span className="text-xs text-red-600">{formErrors.kategori}</span>
                  )}
                </label>

                {/* Harga */}
                <label className="space-y-1.5">
                  <span className="text-sm font-semibold text-tinta">Harga (Rp) *</span>

                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={form.harga}
                    onChange={(event) => updateField("harga", event.target.value)}
                    className={inputClassName}
                    aria-invalid={Boolean(formErrors.harga)}
                  />

                  {formErrors.harga && (
                    <span className="text-xs text-red-600">{formErrors.harga}</span>
                  )}
                </label>

                {/* Target pelanggan */}
                <fieldset className="space-y-2 sm:col-span-2">
                  <legend className="text-sm font-semibold text-tinta">Target pelanggan *</legend>

                  <p className="text-xs leading-5 text-redup">
                    Tentukan siapa yang dapat memilih layanan ini saat melakukan booking.
                  </p>

                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                    {GENDER_OPTIONS.map((option) => {
                      const selected = form.targetGender === option.value;

                      return (
                        <label
                          key={option.value}
                          className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition ${
                            selected
                              ? "border-aksen bg-amber-50/60 ring-1 ring-aksen/30"
                              : "border-garis bg-white hover:border-aksen/50"
                          }`}
                        >
                          <input
                            type="radio"
                            name="targetGender"
                            value={option.value}
                            checked={selected}
                            onChange={() => updateField("targetGender", option.value)}
                            className="mt-1 size-4 accent-[#C9A23F]"
                          />

                          <span>
                            <span className="block text-sm font-semibold text-tinta">
                              {option.label}
                            </span>

                            <span className="mt-1 block text-xs leading-5 text-redup">
                              {option.description}
                            </span>
                          </span>
                        </label>
                      );
                    })}
                  </div>

                  {formErrors.targetGender && (
                    <p className="text-xs text-red-600">{formErrors.targetGender}</p>
                  )}
                </fieldset>

                {/* Durasi */}
                <label className="space-y-1.5">
                  <span className="text-sm font-semibold text-tinta">Durasi (menit) *</span>

                  <input
                    type="number"
                    min="1"
                    max="1440"
                    step="1"
                    value={form.durasiMenit}
                    onChange={(event) => updateField("durasiMenit", event.target.value)}
                    className={inputClassName}
                    aria-invalid={Boolean(formErrors.durasiMenit)}
                  />

                  {formErrors.durasiMenit && (
                    <span className="text-xs text-red-600">{formErrors.durasiMenit}</span>
                  )}
                </label>

                {/* Urutan */}
                <label className="space-y-1.5">
                  <span className="text-sm font-semibold text-tinta">Urutan tampilan</span>

                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={form.urutan}
                    onChange={(event) => updateField("urutan", event.target.value)}
                    className={inputClassName}
                    aria-invalid={Boolean(formErrors.urutan)}
                  />

                  {formErrors.urutan && (
                    <span className="text-xs text-red-600">{formErrors.urutan}</span>
                  )}
                </label>

                {/* Deskripsi */}
                <label className="space-y-1.5 sm:col-span-2">
                  <span className="text-sm font-semibold text-tinta">Deskripsi *</span>

                  <textarea
                    value={form.deskripsi}
                    onChange={(event) => updateField("deskripsi", event.target.value)}
                    placeholder="Jelaskan layanan yang diterima pelanggan..."
                    rows={3}
                    maxLength={1000}
                    className={`${inputClassName} resize-y`}
                    aria-invalid={Boolean(formErrors.deskripsi)}
                  />

                  {formErrors.deskripsi && (
                    <span className="text-xs text-red-600">{formErrors.deskripsi}</span>
                  )}
                </label>

                {/* Status */}
                <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-garis bg-white p-3.5 sm:col-span-2">
                  <input
                    type="checkbox"
                    checked={form.aktif}
                    onChange={(event) => updateField("aktif", event.target.checked)}
                    className="mt-0.5 size-4 accent-[#C9A23F]"
                  />

                  <span>
                    <span className="block text-sm font-semibold text-tinta">Layanan aktif</span>

                    <span className="mt-1 block text-xs leading-5 text-redup">
                      Layanan aktif dapat ditampilkan untuk pelanggan sesuai aturan booking.
                    </span>
                  </span>
                </label>
              </div>

              <footer className="flex flex-col-reverse gap-2.5 border-t border-garis p-4 sm:flex-row sm:justify-end sm:p-5">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving || uploadingCount > 0}
                  className="rounded-lg border border-garis bg-white px-4 py-2.5 text-sm font-semibold text-tinta disabled:opacity-50"
                >
                  Batal
                </button>

                <button
                  type="submit"
                  disabled={saving || uploadingCount > 0}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#18191B] px-4 py-2.5 text-sm font-semibold text-[#C9A23F] transition hover:bg-[#303135] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {saving || uploadingCount > 0 ? (
                    <LoaderCircle size={15} className="animate-spin" />
                  ) : (
                    <Check size={15} />
                  )}

                  {uploadingCount > 0
                    ? "Mengunggah foto..."
                    : saving
                      ? "Menyimpan..."
                      : editingService
                        ? "Simpan perubahan"
                        : "Tambah layanan"}
                </button>
              </footer>
            </form>
          </section>
        </div>
      )}

      {/* Konfirmasi hapus */}
      {deletingService && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/55 p-3 backdrop-blur-sm sm:p-4">
          <section
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-service-title"
            className="w-full max-w-md rounded-2xl border border-garis bg-terang p-4 shadow-2xl sm:p-5"
          >
            <div className="flex size-11 items-center justify-center rounded-xl bg-red-50 text-red-600">
              <Trash2 size={20} />
            </div>

            <h2 id="delete-service-title" className="mt-3 text-base font-bold text-tinta">
              Hapus layanan?
            </h2>

            <p className="mt-2 text-sm leading-6 text-redup">
              Kamu akan menghapus layanan{" "}
              <strong className="text-tinta">{deletingService.nama}</strong>. Pastikan layanan ini
              tidak sedang digunakan oleh booking atau transaksi yang perlu dipertahankan.
            </p>

            <div className="mt-5 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
              <button
                type="button"
                disabled={deletingId !== null}
                onClick={() => setDeletingService(null)}
                className="rounded-lg border border-garis bg-white px-4 py-2.5 text-sm font-semibold text-tinta disabled:opacity-50"
              >
                Batal
              </button>

              <button
                type="button"
                disabled={deletingId !== null}
                onClick={() => void handleDelete()}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {deletingId !== null ? (
                  <LoaderCircle size={15} className="animate-spin" />
                ) : (
                  <Trash2 size={15} />
                )}

                {deletingId !== null ? "Menghapus..." : "Ya, hapus layanan"}
              </button>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}
