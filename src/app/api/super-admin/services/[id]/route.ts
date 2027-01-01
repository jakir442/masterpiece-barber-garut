import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";

import { connectDB } from "@/lib/db";
import { requireApiSuperAdmin } from "@/lib/api-authorization";
import Branch from "@/models/branch";
import Service from "@/models/service";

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

function createSlug(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function validatePayload(body: Record<string, unknown>) {
  const nama = typeof body.nama === "string" ? body.nama.trim() : "";
  const kategori = typeof body.kategori === "string" ? body.kategori.trim() : "";
  const deskripsi = typeof body.deskripsi === "string" ? body.deskripsi.trim() : "";
  const harga = Number(body.harga);
  const durasiMenit = Number(body.durasiMenit);
  const urutan = Number(body.urutan ?? 0);
  const aktif = body.aktif;
  const cabang = body.cabang;

  if (!nama) return { error: "Nama layanan wajib diisi." };
  if (!serviceCategories.includes(kategori)) {
    return { error: "Kategori layanan tidak valid." };
  }
  if (!Number.isFinite(harga) || harga < 0) {
    return { error: "Harga harus berupa angka nol atau lebih." };
  }
  if (!Number.isInteger(durasiMenit) || durasiMenit < 1) {
    return { error: "Durasi harus berupa bilangan bulat lebih dari nol." };
  }
  if (!Number.isInteger(urutan) || urutan < 0) {
    return { error: "Urutan harus berupa bilangan bulat nol atau lebih." };
  }
  if (typeof aktif !== "boolean") {
    return { error: "Status aktif layanan tidak valid." };
  }
  if (!Array.isArray(cabang) || !cabang.every((id) => typeof id === "string")) {
    return { error: "Daftar cabang tidak valid." };
  }

  const branchIds = [...new Set(cabang as string[])];

  if (branchIds.some((id) => !mongoose.isValidObjectId(id))) {
    return { error: "Terdapat ID cabang yang tidak valid." };
  }

  return {
    data: {
      nama,
      slug: createSlug(nama),
      kategori,
      deskripsi,
      harga,
      durasiMenit,
      urutan,
      aktif,
      cabang: branchIds,
    },
  };
}

export async function PATCH(request: NextRequest, { params }: RouteContext) {
  try {
    const authorization = await requireApiSuperAdmin();

    if (!authorization.ok) {
      return authorization.response;
    }

    const { id } = await params;

    if (!mongoose.isValidObjectId(id)) {
      return NextResponse.json({ message: "ID layanan tidak valid." }, { status: 400 });
    }

    await connectDB();

    const body: unknown = await request.json();

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json({ message: "Format data layanan tidak valid." }, { status: 400 });
    }

    const validation = validatePayload(body as Record<string, unknown>);

    if ("error" in validation) {
      return NextResponse.json({ message: validation.error }, { status: 400 });
    }

    const payload = validation.data;

    const currentService = await Service.findById(id).lean();

    if (!currentService) {
      return NextResponse.json({ message: "Layanan tidak ditemukan." }, { status: 404 });
    }

    const duplicate = await Service.findOne({
      slug: payload.slug,
      _id: { $ne: id },
    }).lean();

    if (duplicate) {
      return NextResponse.json(
        { message: "Nama layanan tersebut sudah digunakan." },
        { status: 409 },
      );
    }

    const existingBranches = await Branch.find({
      _id: { $in: payload.cabang },
    })
      .select("_id")
      .lean();

    if (existingBranches.length !== payload.cabang.length) {
      return NextResponse.json(
        { message: "Satu atau beberapa cabang tidak ditemukan." },
        { status: 400 },
      );
    }

    await Service.findByIdAndUpdate(id, payload, {
      new: true,
      runValidators: true,
    });

    const updatedService = await Service.findById(id).populate("cabang", "nama slug").lean();

    if (!updatedService) {
      return NextResponse.json({ message: "Layanan gagal diperbarui." }, { status: 500 });
    }

    return NextResponse.json({
      message: "Layanan berhasil diperbarui.",
      data: {
        ...updatedService,
        _id: String(updatedService._id),
        cabang: updatedService.cabang.map((branch) => {
          if (!branch || typeof branch !== "object" || !("_id" in branch)) {
            return branch;
          }

          return { ...branch, _id: String(branch._id) };
        }),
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

    console.error("[PATCH /api/super-admin/services/[id]]", error);

    return NextResponse.json({ message: "Gagal memperbarui layanan." }, { status: 500 });
  }
}

export async function DELETE(_request: NextRequest, { params }: RouteContext) {
  try {
    const authorization = await requireApiSuperAdmin();

    if (!authorization.ok) {
      return authorization.response;
    }

    const { id } = await params;

    if (!mongoose.isValidObjectId(id)) {
      return NextResponse.json({ message: "ID layanan tidak valid." }, { status: 400 });
    }

    await connectDB();

    const deletedService = await Service.findByIdAndDelete(id).lean();

    if (!deletedService) {
      return NextResponse.json({ message: "Layanan tidak ditemukan." }, { status: 404 });
    }

    return NextResponse.json({
      message: "Layanan berhasil dihapus.",
      data: { _id: String(deletedService._id) },
    });
  } catch (error) {
    console.error("[DELETE /api/super-admin/services/[id]]", error);

    return NextResponse.json({ message: "Gagal menghapus layanan." }, { status: 500 });
  }
}
