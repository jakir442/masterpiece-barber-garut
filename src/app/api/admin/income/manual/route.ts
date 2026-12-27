import { NextRequest, NextResponse } from "next/server";

import { requireApiBranchAdmin } from "@/lib/api-authorization";
import { connectDB } from "@/lib/db";
import ManualIncome from "@/models/manual-income";
import User from "@/models/user";

export const instant = false;

function isValidPeriodKey(value: string) {
  return /^\d{4}-(0[1-9]|1[0-2])$/.test(value);
}

function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function parseDate(value: unknown): Date | null {
  if (typeof value !== "string") return null;

  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;

  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));

  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null;
  }

  return date;
}

function getMonthRange(periodKey: string) {
  const [year, month] = periodKey.split("-").map(Number);

  return {
    start: new Date(Date.UTC(year, month - 1, 1)),
    end: new Date(Date.UTC(year, month, 1)),
  };
}

export async function GET(request: NextRequest) {
  const authorization = await requireApiBranchAdmin();

  if (!authorization.ok) {
    return authorization.response;
  }

  try {
    const branchId = authorization.user.branchId;

    if (!branchId) {
      return NextResponse.json({ message: "Cabang akun tidak valid." }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const requestedMonth = searchParams.get("month") ?? "";
    const search = (searchParams.get("search") ?? "").trim();

    const now = new Date();
    const defaultMonth = `${now.getUTCFullYear()}-${String(now.getUTCMonth() + 1).padStart(
      2,
      "0",
    )}`;

    const periodKey = requestedMonth || defaultMonth;

    if (!isValidPeriodKey(periodKey)) {
      return NextResponse.json({ message: "Format bulan harus YYYY-MM." }, { status: 400 });
    }

    if (search.length > 100) {
      return NextResponse.json({ message: "Pencarian maksimal 100 karakter." }, { status: 400 });
    }

    await connectDB();

    const { start, end } = getMonthRange(periodKey);

    const filter: Record<string, unknown> = {
      branchId,
      date: { $gte: start, $lt: end },
    };

    if (search) {
      const searchRegex = new RegExp(escapeRegex(search), "i");

      filter.$or = [
        { barberName: searchRegex },
        { employeeId: searchRegex },
        { description: searchRegex },
      ];
    }

    const records = await ManualIncome.find(filter)
      .select(
        "_id branchId barberId employeeId barberName amount date description createdAt updatedAt",
      )
      .sort({ date: -1, createdAt: -1 })
      .lean();

    // Ambil ID karyawan untuk data lama yang belum menyimpan employeeId.
    // Ambil data karyawan pada cabang yang sama untuk membantu
    // melengkapi catatan pendapatan lama.
    const employees = await User.find({
      branchId,
      role: "karyawan",
    })
      .select("_id employeeId name")
      .lean();

    const employeeIdByBarberId = new Map(
      employees.map((employee) => [String(employee._id), employee.employeeId ?? ""]),
    );

    // Nama hanya boleh menjadi fallback jika cocok dengan tepat satu
    // karyawan, supaya tidak salah mengambil ID jika namanya sama.
    const employeesByName = new Map<string, { employeeId: string; count: number }>();

    for (const employee of employees) {
      const normalizedName = employee.name.trim().toLowerCase();

      if (!normalizedName || !employee.employeeId) {
        continue;
      }

      const existing = employeesByName.get(normalizedName);

      if (existing) {
        existing.count += 1;
      } else {
        employeesByName.set(normalizedName, {
          employeeId: employee.employeeId,
          count: 1,
        });
      }
    }

    const data = records.map((record) => {
      const barberId = record.barberId ? String(record.barberId) : "";

      const normalizedName = record.barberName.trim().toLowerCase();
      const matchedEmployee = employeesByName.get(normalizedName);

      const employeeId =
        record.employeeId ||
        (barberId ? employeeIdByBarberId.get(barberId) : "") ||
        (matchedEmployee?.count === 1 ? matchedEmployee.employeeId : "");

      return {
        _id: String(record._id),
        barberId,
        employeeId,
        barberName: record.barberName,
        amount: record.amount,
        date: record.date.toISOString(),
        description: record.description ?? "",
      };
    });

    return NextResponse.json({ data });
  } catch (error) {
    console.error("Gagal mengambil pendapatan manual:", error);

    return NextResponse.json({ message: "Gagal memuat pendapatan manual." }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const authorization = await requireApiBranchAdmin();

  if (!authorization.ok) {
    return authorization.response;
  }

  try {
    const branchId = authorization.user.branchId;

    if (!branchId) {
      return NextResponse.json({ message: "Cabang akun tidak valid." }, { status: 403 });
    }

    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ message: "Format JSON tidak valid." }, { status: 400 });
    }

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json({ message: "Data pendapatan tidak valid." }, { status: 400 });
    }

    const input = body as Record<string, unknown>;
    const barberId = typeof input.barberId === "string" ? input.barberId.trim() : "";
    const employeeId = typeof input.employeeId === "string" ? input.employeeId.trim() : "";
    const amount = input.amount;
    const date = parseDate(input.date);
    const description = typeof input.description === "string" ? input.description.trim() : "";

    if (!barberId || !/^\d{6}$/.test(employeeId)) {
      return NextResponse.json(
        { message: "ID karyawan tidak valid. Cari karyawan terlebih dahulu." },
        { status: 400 },
      );
    }

    if (typeof amount !== "number" || !Number.isSafeInteger(amount) || amount <= 0) {
      return NextResponse.json(
        { message: "Nominal harus berupa bilangan bulat positif." },
        { status: 400 },
      );
    }

    if (!date) {
      return NextResponse.json({ message: "Tanggal pendapatan tidak valid." }, { status: 400 });
    }

    if (typeof input.description !== "undefined" && typeof input.description !== "string") {
      return NextResponse.json({ message: "Format keterangan tidak valid." }, { status: 400 });
    }

    if (description.length > 500) {
      return NextResponse.json({ message: "Keterangan maksimal 500 karakter." }, { status: 400 });
    }

    await connectDB();

    // Validasi ulang karyawan di server agar tidak bisa memilih
    // karyawan dari cabang lain atau mengirim identitas palsu.
    const employee = await User.findOne({
      _id: barberId,
      employeeId,
      role: "karyawan",
      branchId,
      active: true,
    })
      .select("_id employeeId name")
      .lean();

    if (!employee) {
      return NextResponse.json(
        {
          message: "Karyawan tidak ditemukan, tidak aktif, atau bukan bagian dari cabang ini.",
        },
        { status: 404 },
      );
    }

    const record = await ManualIncome.create({
      branchId,
      barberId: employee._id,
      employeeId: employee.employeeId,
      barberName: employee.name,
      amount,
      date,
      description,
    });

    return NextResponse.json(
      {
        message: "Pendapatan manual berhasil ditambahkan.",
        data: {
          _id: String(record._id),
          barberId: String(record.barberId),
          employeeId: record.employeeId,
          barberName: record.barberName,
          amount: record.amount,
          date: record.date.toISOString(),
          description: record.description ?? "",
        },
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Gagal menambahkan pendapatan manual:", error);

    return NextResponse.json({ message: "Gagal menambahkan pendapatan manual." }, { status: 500 });
  }
}
