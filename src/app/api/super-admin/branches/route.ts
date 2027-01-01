import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";

import { connectDB } from "@/lib/db";
import { requireApiSuperAdmin } from "@/lib/api-authorization";
import Branch from "@/models/branch";

export const instant = false;

function jsonError(message: string, status: number) {
  return NextResponse.json({ message }, { status });
}

function isDuplicateKeyError(error: unknown): boolean {
  return typeof error === "object" && error !== null && "code" in error && error.code === 11000;
}

function normalizeSlug(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// GET /api/super-admin/branches
export async function GET() {
  try {
    const auth = await requireApiSuperAdmin();

    if (!auth.ok) {
      return auth.response;
    }

    await connectDB();

    const branches = await Branch.find({})
      .select(
        "_id nama slug alamat jamOperasional whatsapp foto deskripsi aktif urutan createdAt updatedAt",
      )
      .sort({ urutan: 1, nama: 1 })
      .lean();

    return NextResponse.json({ data: branches });
  } catch (error) {
    console.error("[GET /api/super-admin/branches]", error);

    return jsonError("Gagal mengambil daftar cabang.", 500);
  }
}

// POST /api/super-admin/branches
export async function POST(request: NextRequest) {
  try {
    const auth = await requireApiSuperAdmin();

    if (!auth.ok) {
      return auth.response;
    }

    const body: unknown = await request.json().catch(() => null);

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return jsonError("Data cabang tidak valid.", 400);
    }

    const data = body as Record<string, unknown>;

    const nama = typeof data.nama === "string" ? data.nama.trim() : "";
    const slugInput = typeof data.slug === "string" ? data.slug : "";
    const slug = normalizeSlug(slugInput);
    const alamat = typeof data.alamat === "string" ? data.alamat.trim() : "";
    const jamOperasional =
      typeof data.jamOperasional === "string" ? data.jamOperasional.trim() : "";
    const whatsapp = typeof data.whatsapp === "string" ? data.whatsapp.trim() : "";
    const foto = typeof data.foto === "string" ? data.foto.trim() : "";
    const deskripsi = typeof data.deskripsi === "string" ? data.deskripsi.trim() : "";
    const urutan = data.urutan === undefined ? 0 : data.urutan;

    if (!nama || !slug || !alamat || !jamOperasional || !whatsapp) {
      return jsonError("Nama, slug, alamat, jam operasional, dan WhatsApp wajib diisi.", 400);
    }

    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
      return jsonError("Format slug cabang tidak valid.", 400);
    }

    if (nama.length > 100 || slug.length > 100) {
      return jsonError("Nama dan slug maksimal 100 karakter.", 400);
    }

    if (alamat.length > 500 || jamOperasional.length > 200) {
      return jsonError(
        "Alamat maksimal 500 karakter dan jam operasional maksimal 200 karakter.",
        400,
      );
    }

    if (whatsapp.length > 30 || foto.length > 2048) {
      return jsonError("Nomor WhatsApp atau URL foto terlalu panjang.", 400);
    }

    if (foto) {
      try {
        const url = new URL(foto);

        if (url.protocol !== "https:" && url.protocol !== "http:") {
          return jsonError("URL foto tidak valid.", 400);
        }
      } catch {
        return jsonError("URL foto tidak valid.", 400);
      }
    }

    if (deskripsi.length > 2000) {
      return jsonError("Deskripsi maksimal 2000 karakter.", 400);
    }

    if (typeof urutan !== "number" || !Number.isInteger(urutan) || urutan < 0 || urutan > 10000) {
      return jsonError("Urutan harus berupa bilangan bulat antara 0 dan 10000.", 400);
    }

    if (data.aktif !== undefined && typeof data.aktif !== "boolean") {
      return jsonError("Status aktif harus berupa boolean.", 400);
    }

    await connectDB();

    const existingBranch = await Branch.findOne({ slug }).select("_id").lean();

    if (existingBranch) {
      return jsonError("Slug cabang sudah digunakan.", 409);
    }

    const branch = await Branch.create({
      nama,
      slug,
      alamat,
      jamOperasional,
      whatsapp,
      foto,
      deskripsi,
      aktif: data.aktif === undefined ? true : data.aktif,
      urutan,
    });

    return NextResponse.json(
      {
        message: "Cabang berhasil ditambahkan.",
        data: {
          _id: branch._id.toString(),
          nama: branch.nama,
          slug: branch.slug,
          alamat: branch.alamat,
          jamOperasional: branch.jamOperasional,
          whatsapp: branch.whatsapp,
          foto: branch.foto,
          deskripsi: branch.deskripsi,
          aktif: branch.aktif,
          urutan: branch.urutan,
        },
      },
      { status: 201 },
    );
  } catch (error) {
    if (error instanceof mongoose.Error.ValidationError) {
      return jsonError("Data cabang tidak memenuhi validasi.", 400);
    }

    if (isDuplicateKeyError(error)) {
      return jsonError("Slug cabang sudah digunakan.", 409);
    }

    console.error("[POST /api/super-admin/branches]", error);

    return jsonError("Gagal menambahkan cabang.", 500);
  }
}
