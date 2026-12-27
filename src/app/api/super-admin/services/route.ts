import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";

import { connectDB } from "@/lib/db";
import { requireApiSuperAdmin } from "@/lib/api-authorization";
import Branch from "@/models/branch";
import Service from "@/models/service";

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

function createSlug(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function validateServicePayload(body: Record<string, unknown>) {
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

export async function GET() {
  try {
    const authorization = await requireApiSuperAdmin();

    if (!authorization.ok) {
      return authorization.response;
    }

    await connectDB();

    const services = await Service.find({})
      .populate("cabang", "nama slug")
      .sort({ urutan: 1, nama: 1 })
      .lean();

    return NextResponse.json({
      data: services.map((service) => ({
        ...service,
        _id: String(service._id),
        cabang: service.cabang.map((branch) => {
          if (!branch || typeof branch !== "object" || !("_id" in branch)) {
            return branch;
          }

          return {
            ...branch,
            _id: String(branch._id),
          };
        }),
      })),
    });
  } catch (error) {
    console.error("[GET /api/super-admin/services]", error);

    return NextResponse.json({ message: "Gagal mengambil daftar layanan." }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const authorization = await requireApiSuperAdmin();

    if (!authorization.ok) {
      return authorization.response;
    }

    await connectDB();

    const body: unknown = await request.json();

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json({ message: "Format data layanan tidak valid." }, { status: 400 });
    }

    const validation = validateServicePayload(body as Record<string, unknown>);

    if ("error" in validation) {
      return NextResponse.json({ message: validation.error }, { status: 400 });
    }

    const payload = validation.data;

    const duplicate = await Service.findOne({ slug: payload.slug }).lean();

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

    const service = await Service.create(payload);

    const savedService = await Service.findById(service._id).populate("cabang", "nama slug").lean();

    return NextResponse.json(
      {
        message: "Layanan berhasil ditambahkan.",
        data: savedService
          ? {
              ...savedService,
              _id: String(savedService._id),
              cabang: savedService.cabang.map((branch) => {
                if (!branch || typeof branch !== "object" || !("_id" in branch)) {
                  return branch;
                }

                return { ...branch, _id: String(branch._id) };
              }),
            }
          : null,
      },
      { status: 201 },
    );
  } catch (error) {
    if (
      error instanceof mongoose.Error ||
      (error instanceof Error &&
        error.name === "MongoServerError" &&
        "code" in error &&
        error.code === 11000)
    ) {
      return NextResponse.json(
        { message: "Nama atau slug layanan sudah digunakan." },
        { status: 409 },
      );
    }

    console.error("[POST /api/super-admin/services]", error);

    return NextResponse.json({ message: "Gagal menambahkan layanan." }, { status: 500 });
  }
}
