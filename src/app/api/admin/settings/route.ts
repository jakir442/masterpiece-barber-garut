import { NextResponse } from "next/server";

import { requireUser } from "@/lib/authorization";
import { connectDB } from "@/lib/db";
import Branch from "@/models/branch";

const editableFields = ["alamat", "jamOperasional", "whatsapp"] as const;

function isValidSchedule(value: string): boolean {
  const entries = value.split(";");

  if (entries.length !== 7) {
    return false;
  }

  const expectedDays = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"];

  const seenDays = new Set<string>();

  for (const entry of entries) {
    const separatorIndex = entry.indexOf(":");

    if (separatorIndex === -1) {
      return false;
    }

    const day = entry.slice(0, separatorIndex).trim();
    const hours = entry.slice(separatorIndex + 1).trim();

    if (!expectedDays.includes(day) || seenDays.has(day)) {
      return false;
    }

    seenDays.add(day);

    if (hours === "Tutup") {
      continue;
    }

    const match = hours.match(/^(\d{2}:\d{2})-(\d{2}:\d{2})$/);

    if (!match) {
      return false;
    }

    const [, openingTime, closingTime] = match;

    const isValidTime = (time: string) => {
      const [hour, minute] = time.split(":").map(Number);

      return hour >= 0 && hour <= 23 && minute >= 0 && minute <= 59;
    };

    if (!isValidTime(openingTime) || !isValidTime(closingTime) || openingTime >= closingTime) {
      return false;
    }
  }

  return expectedDays.every((day) => seenDays.has(day));
}

async function getAuthorizedBranch() {
  const user = await requireUser();

  if (user.role !== "admin" || !user.branchId) {
    return {
      user: null,
      response: NextResponse.json(
        { message: "Kamu tidak memiliki akses ke pengaturan cabang." },
        { status: 403 },
      ),
    };
  }

  return {
    user,
    response: null,
  };
}

export async function GET() {
  try {
    const { user, response } = await getAuthorizedBranch();

    if (response || !user) {
      return response;
    }

    await connectDB();

    const branch = await Branch.findById(user.branchId)
      .select("nama slug alamat jamOperasional whatsapp")
      .lean();

    if (!branch) {
      return NextResponse.json({ message: "Data cabang tidak ditemukan." }, { status: 404 });
    }

    return NextResponse.json({
      message: "Pengaturan cabang berhasil dimuat.",
      data: {
        nama: branch.nama,
        slug: branch.slug,
        alamat: branch.alamat,
        jamOperasional: branch.jamOperasional,
        whatsapp: branch.whatsapp,
      },
    });
  } catch (error) {
    console.error("GET /api/admin/settings:", error);

    return NextResponse.json(
      { message: "Terjadi kesalahan saat memuat pengaturan cabang." },
      { status: 500 },
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const { user, response } = await getAuthorizedBranch();

    if (response || !user) {
      return response;
    }

    const body: unknown = await request.json();

    if (typeof body !== "object" || body === null || Array.isArray(body)) {
      return NextResponse.json({ message: "Format data tidak valid." }, { status: 400 });
    }

    const input = body as Record<string, unknown>;

    const unexpectedFields = Object.keys(input).filter(
      (key) => !editableFields.includes(key as (typeof editableFields)[number]),
    );

    if (unexpectedFields.length > 0) {
      return NextResponse.json(
        { message: "Terdapat field yang tidak boleh diubah." },
        { status: 400 },
      );
    }

    const alamat = typeof input.alamat === "string" ? input.alamat.trim() : "";

    const jamOperasional =
      typeof input.jamOperasional === "string" ? input.jamOperasional.trim() : "";

    const whatsapp = typeof input.whatsapp === "string" ? input.whatsapp.trim() : "";

    if (!alamat || !jamOperasional || !whatsapp) {
      return NextResponse.json(
        {
          message: "Alamat, jam operasional, dan WhatsApp kantor wajib diisi.",
        },
        { status: 400 },
      );
    }

    if (alamat.length > 500) {
      return NextResponse.json({ message: "Alamat maksimal 500 karakter." }, { status: 400 });
    }

    if (jamOperasional.length > 300) {
      return NextResponse.json(
        { message: "Jam operasional maksimal 300 karakter." },
        { status: 400 },
      );
    }

    if (!isValidSchedule(jamOperasional)) {
      return NextResponse.json(
        {
          message:
            "Format jadwal operasional tidak valid. Periksa kembali jadwal Senin sampai Minggu.",
        },
        { status: 400 },
      );
    }

    const normalizedWhatsapp = whatsapp.replace(/[\s()-]/g, "");

    if (!/^\+?\d{9,16}$/.test(normalizedWhatsapp)) {
      return NextResponse.json(
        {
          message:
            "Nomor WhatsApp tidak valid. Gunakan nomor kantor dengan kode negara jika diperlukan.",
        },
        { status: 400 },
      );
    }

    await connectDB();

    const branch = await Branch.findByIdAndUpdate(
      user.branchId,
      {
        $set: {
          alamat,
          jamOperasional,
          whatsapp: normalizedWhatsapp,
        },
      },
      {
        new: true,
        runValidators: true,
      },
    )
      .select("nama slug alamat jamOperasional whatsapp")
      .lean();

    if (!branch) {
      return NextResponse.json({ message: "Data cabang tidak ditemukan." }, { status: 404 });
    }

    return NextResponse.json({
      message: "Pengaturan cabang berhasil disimpan.",
      data: {
        nama: branch.nama,
        slug: branch.slug,
        alamat: branch.alamat,
        jamOperasional: branch.jamOperasional,
        whatsapp: branch.whatsapp,
      },
    });
  } catch (error) {
    console.error("PATCH /api/admin/settings:", error);

    return NextResponse.json(
      { message: "Terjadi kesalahan saat menyimpan pengaturan cabang." },
      { status: 500 },
    );
  }
}
