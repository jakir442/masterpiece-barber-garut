import { NextRequest, NextResponse } from "next/server";

import { connectDB } from "@/lib/db";
import { requireApiBranchAdmin } from "@/lib/api-authorization";
import Service, {
  type IService,
  type ServiceImage,
  type ServiceTargetGender,
} from "@/models/service";

export const instant = false;

const serviceCategories = [
  "Haircut",
  "Hair Treatment",
  "Styling",
  "Shaving",
  "Coloring",
  "Package",
  "Lainnya",
];

const allowedTargetGenders: ServiceTargetGender[] = ["male", "female", "unisex"];

function createSlug(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function normalizeImages(value: unknown): ServiceImage[] | null {
  if (value === undefined) {
    return [];
  }

  if (!Array.isArray(value) || value.length > 4) {
    return null;
  }

  const images: ServiceImage[] = [];

  for (const item of value) {
    if (
      typeof item !== "object" ||
      item === null ||
      !("url" in item) ||
      !("publicId" in item) ||
      typeof item.url !== "string" ||
      typeof item.publicId !== "string" ||
      !item.url.trim() ||
      !item.publicId.trim()
    ) {
      return null;
    }

    images.push({
      url: item.url.trim(),
      publicId: item.publicId.trim(),
    });
  }

  return images;
}

async function createUniqueSlug(value: string): Promise<string> {
  const baseSlug = createSlug(value) || "layanan";
  let slug = baseSlug;
  let suffix = 1;

  while (await Service.exists({ slug })) {
    slug = `${baseSlug}-${suffix}`;
    suffix += 1;
  }

  return slug;
}

function isTargetGender(value: unknown): value is ServiceTargetGender {
  return typeof value === "string" && allowedTargetGenders.includes(value as ServiceTargetGender);
}

export async function GET() {
  try {
    const authorization = await requireApiBranchAdmin();

    if (!authorization.ok) {
      return authorization.response;
    }

    await connectDB();

    const services = await Service.find({
      cabang: authorization.user.branchId,
    })
      .populate("cabang", "nama slug")
      .sort({ urutan: 1, nama: 1 })
      .lean();

    const data = services.map((service) => ({
      ...service,
      _id: String(service._id),
      targetGender: service.targetGender ?? "unisex",
      images: service.images ?? [],
      cabang: (service.cabang ?? []).map((branch) => {
        if (typeof branch === "object" && branch !== null && "_id" in branch) {
          return {
            ...branch,
            _id: String(branch._id),
          };
        }

        return String(branch);
      }),
    }));

    return NextResponse.json({ data });
  } catch (error) {
    console.error("[GET /api/admin/services]", error);

    return NextResponse.json({ message: "Gagal mengambil daftar layanan." }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const authorization = await requireApiBranchAdmin();

    if (!authorization.ok) {
      return authorization.response;
    }

    const body: unknown = await request.json();

    if (typeof body !== "object" || body === null || Array.isArray(body)) {
      return NextResponse.json({ message: "Data layanan tidak valid." }, { status: 400 });
    }

    const payload = body as Record<string, unknown>;

    const nama = typeof payload.nama === "string" ? payload.nama.trim() : "";

    const kategori = typeof payload.kategori === "string" ? payload.kategori.trim() : "";

    const deskripsi = typeof payload.deskripsi === "string" ? payload.deskripsi.trim() : "";

    const harga = Number(payload.harga);
    const durasiMenit = Number(payload.durasiMenit);
    const urutan = payload.urutan === undefined ? 0 : Number(payload.urutan);

    const aktif = payload.aktif === undefined ? true : payload.aktif;

    // Layanan baru tanpa pilihan target menggunakan default unisex.
    const targetGender = payload.targetGender === undefined ? "unisex" : payload.targetGender;

    if (!nama) {
      return NextResponse.json({ message: "Nama layanan wajib diisi." }, { status: 400 });
    }

    if (!serviceCategories.includes(kategori)) {
      return NextResponse.json({ message: "Kategori layanan tidak valid." }, { status: 400 });
    }

    if (!isTargetGender(targetGender)) {
      return NextResponse.json(
        {
          message: "Target pelanggan harus laki-laki, perempuan, atau semua gender.",
        },
        { status: 400 },
      );
    }

    if (!Number.isInteger(durasiMenit) || durasiMenit < 1) {
      return NextResponse.json(
        {
          message: "Durasi harus berupa bilangan bulat lebih dari nol.",
        },
        { status: 400 },
      );
    }

    if (!Number.isFinite(harga) || harga < 0) {
      return NextResponse.json(
        { message: "Harga harus berupa angka nol atau lebih." },
        { status: 400 },
      );
    }

    if (!Number.isInteger(urutan) || urutan < 0) {
      return NextResponse.json(
        {
          message: "Urutan harus berupa bilangan bulat nol atau lebih.",
        },
        { status: 400 },
      );
    }

    if (typeof aktif !== "boolean") {
      return NextResponse.json({ message: "Status aktif layanan tidak valid." }, { status: 400 });
    }

    const images = normalizeImages(payload.images);

    if (images === null) {
      return NextResponse.json(
        {
          message: "Foto tidak valid. Maksimal 4 foto layanan.",
        },
        { status: 400 },
      );
    }

    await connectDB();

    const slug = await createUniqueSlug(
      typeof payload.slug === "string" && payload.slug.trim() ? payload.slug : nama,
    );

    // Membuat dokumen secara langsung agar tipe dokumen Mongoose
    // dapat diinferensikan dengan benar oleh TypeScript.
    const serviceData: Partial<IService> = {
      nama,
      slug,
      kategori,
      deskripsi,
      durasiMenit,
      harga,
      cabang: [authorization.user.branchId],
      targetGender,
      images,
      image: images[0]?.url ?? "",
      imagePublicId: images[0]?.publicId ?? "",
      aktif,
      urutan,
    };

    const service = new Service(serviceData);

    await service.save();

    const savedService = service.toObject();

    return NextResponse.json(
      {
        message: "Layanan berhasil ditambahkan.",
        data: {
          ...savedService,
          _id: String(service._id),
          cabang: service.cabang.map((branch) => String(branch)),
          targetGender: service.targetGender,
          images: service.images ?? [],
        },
      },
      { status: 201 },
    );
  } catch (error) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === 11000) {
      return NextResponse.json(
        { message: "Nama atau slug layanan sudah digunakan." },
        { status: 409 },
      );
    }

    console.error("[POST /api/admin/services]", error);

    return NextResponse.json({ message: "Gagal menambahkan layanan." }, { status: 500 });
  }
}
