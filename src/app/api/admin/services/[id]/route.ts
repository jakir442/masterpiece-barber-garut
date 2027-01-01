import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";

import { connectDB } from "@/lib/db";
import { requireApiBranchAdmin } from "@/lib/api-authorization";
import Service, { type ServiceImage, type ServiceTargetGender } from "@/models/service";

export const instant = false;

type RouteContext = {
  params: Promise<{ id: string }>;
};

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

function createSlug(value: string) {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function normalizeImages(value: unknown, fallback: ServiceImage[]): ServiceImage[] | null {
  if (value === undefined) return fallback;
  if (!Array.isArray(value) || value.length > 4) return null;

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

async function createUniqueSlug(value: string, excludeId: string) {
  const baseSlug = createSlug(value) || "layanan";
  let slug = baseSlug;
  let suffix = 1;

  while (
    await Service.exists({
      slug,
      _id: { $ne: excludeId },
    })
  ) {
    slug = `${baseSlug}-${suffix}`;
    suffix += 1;
  }

  return slug;
}

export async function PATCH(request: NextRequest, { params }: RouteContext) {
  try {
    const authorization = await requireApiBranchAdmin();

    if (!authorization.ok) return authorization.response;

    const { id } = await params;

    if (!mongoose.isValidObjectId(id)) {
      return NextResponse.json({ message: "ID layanan tidak valid." }, { status: 400 });
    }

    await connectDB();

    const body: unknown = await request.json();

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json({ message: "Data layanan tidak valid." }, { status: 400 });
    }

    const payload = body as Record<string, unknown>;
    const branchId = authorization.user.branchId;

    const service = await Service.findOne({
      _id: id,
      cabang: branchId,
    });

    if (!service) {
      return NextResponse.json(
        { message: "Layanan tidak ditemukan pada cabang Anda." },
        { status: 404 },
      );
    }

    // Operasi khusus untuk mengatur ketersediaan layanan.
    if (Object.keys(payload).length === 1 && typeof payload.tersedia === "boolean") {
      const tersedia = payload.tersedia;

      if (tersedia) {
        await Service.updateOne(
          { _id: id },
          { $addToSet: { cabang: new mongoose.Types.ObjectId(branchId) } },
        );
      } else {
        await Service.updateOne(
          { _id: id },
          { $pull: { cabang: new mongoose.Types.ObjectId(branchId) } },
        );
      }

      const updatedService = await Service.findById(id).populate("cabang", "nama slug").lean();

      return NextResponse.json({
        message: tersedia
          ? "Layanan berhasil diaktifkan untuk cabang ini."
          : "Layanan berhasil dinonaktifkan untuk cabang ini.",
        data: updatedService
          ? {
              ...updatedService,
              _id: String(updatedService._id),
              targetGender: updatedService.targetGender ?? "unisex",
              images: updatedService.images ?? [],
              cabang: updatedService.cabang.map((branch) => {
                if (typeof branch === "object" && branch !== null && "_id" in branch) {
                  return { ...branch, _id: String(branch._id) };
                }

                return String(branch);
              }),
              tersediaDiCabang: updatedService.cabang.some(
                (branch) =>
                  typeof branch === "object" &&
                  branch !== null &&
                  "_id" in branch &&
                  String(branch._id) === branchId,
              ),
            }
          : null,
      });
    }

    // Jangan mengubah detail layanan yang masih digunakan beberapa cabang.
    if (service.cabang.length > 1) {
      return NextResponse.json(
        {
          message:
            "Layanan ini digunakan beberapa cabang. Minta Super Admin memisahkan layanan per cabang sebelum mengubah detailnya.",
        },
        { status: 409 },
      );
    }

    const nama = typeof payload.nama === "string" ? payload.nama.trim() : "";
    const kategori = typeof payload.kategori === "string" ? payload.kategori.trim() : "";
    const deskripsi = typeof payload.deskripsi === "string" ? payload.deskripsi.trim() : "";
    const harga = Number(payload.harga);
    const durasiMenit = Number(payload.durasiMenit);
    const urutan = payload.urutan === undefined ? service.urutan : Number(payload.urutan);
    const aktif = payload.aktif === undefined ? service.aktif : payload.aktif;
    const targetGender =
      payload.targetGender === undefined
        ? (service.targetGender ?? "unisex")
        : payload.targetGender;

    if (!nama) {
      return NextResponse.json({ message: "Nama layanan wajib diisi." }, { status: 400 });
    }

    if (!serviceCategories.includes(kategori)) {
      return NextResponse.json({ message: "Kategori layanan tidak valid." }, { status: 400 });
    }

    if (!allowedTargetGenders.includes(targetGender as ServiceTargetGender)) {
      return NextResponse.json(
        {
          message: "Target pelanggan harus laki-laki, perempuan, atau semua gender.",
        },
        { status: 400 },
      );
    }

    if (!Number.isInteger(durasiMenit) || durasiMenit < 1) {
      return NextResponse.json(
        { message: "Durasi harus berupa bilangan bulat lebih dari nol." },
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
        { message: "Urutan harus berupa bilangan bulat nol atau lebih." },
        { status: 400 },
      );
    }

    if (typeof aktif !== "boolean") {
      return NextResponse.json({ message: "Status aktif layanan tidak valid." }, { status: 400 });
    }

    const images = normalizeImages(payload.images, service.images ?? []);

    if (images === null) {
      return NextResponse.json(
        { message: "Foto tidak valid. Maksimal 4 foto layanan." },
        { status: 400 },
      );
    }

    const slug = await createUniqueSlug(nama, id);

    service.set({
      nama,
      slug,
      kategori,
      deskripsi,
      harga,
      durasiMenit,
      urutan,
      aktif,
      targetGender,
      images,
      image: images[0]?.url ?? "",
      imagePublicId: images[0]?.publicId ?? "",
    });

    await service.save();

    return NextResponse.json({
      message: "Layanan berhasil diperbarui.",
      data: {
        ...service.toObject(),
        _id: String(service._id),
        cabang: service.cabang.map(String),
        targetGender: service.targetGender,
        images: service.images ?? [],
      },
    });
  } catch (error) {
    if (
      error instanceof Error &&
      error.name === "MongoServerError" &&
      "code" in error &&
      error.code === 11000
    ) {
      return NextResponse.json(
        { message: "Nama atau slug layanan sudah digunakan." },
        { status: 409 },
      );
    }

    console.error("[PATCH /api/admin/services/[id]]", error);

    return NextResponse.json({ message: "Gagal memperbarui layanan." }, { status: 500 });
  }
}

export async function DELETE(_request: NextRequest, { params }: RouteContext) {
  try {
    const authorization = await requireApiBranchAdmin();

    if (!authorization.ok) return authorization.response;

    const { id } = await params;

    if (!mongoose.isValidObjectId(id)) {
      return NextResponse.json({ message: "ID layanan tidak valid." }, { status: 400 });
    }

    await connectDB();

    const service = await Service.findOne({
      _id: id,
      cabang: authorization.user.branchId,
    });

    if (!service) {
      return NextResponse.json(
        { message: "Layanan tidak ditemukan pada cabang Anda." },
        { status: 404 },
      );
    }

    if (service.cabang.length > 1) {
      return NextResponse.json(
        {
          message:
            "Layanan ini digunakan beberapa cabang. Lepaskan cabang lain terlebih dahulu melalui Super Admin.",
        },
        { status: 409 },
      );
    }

    await service.deleteOne();

    return NextResponse.json({
      message: "Layanan berhasil dihapus.",
      data: { _id: String(service._id) },
    });
  } catch (error) {
    console.error("[DELETE /api/admin/services/[id]]", error);

    return NextResponse.json({ message: "Gagal menghapus layanan." }, { status: 500 });
  }
}
