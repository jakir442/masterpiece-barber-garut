import "server-only";

import EmployeeCounter from "@/models/employee-counter";

const BRANCH_CODES: Record<string, string> = {
  "cabang-1": "01",
  "cabang-2": "02",
};

export async function generateEmployeeId(
  employmentStartYear: number,
  branchSlug: string,
): Promise<string> {
  if (
    !Number.isInteger(employmentStartYear) ||
    employmentStartYear < 2000 ||
    employmentStartYear > 2099
  ) {
    throw new Error("Tahun pertama bekerja harus antara 2000 dan 2099.");
  }

  const branchCode = BRANCH_CODES[branchSlug];

  if (!branchCode) {
    throw new Error(`Kode ID karyawan belum dikonfigurasi untuk cabang "${branchSlug}".`);
  }

  let counter: { sequence: number } | null = null;

  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      counter = await EmployeeCounter.findOneAndUpdate(
        {
          year: employmentStartYear,
          branchCode,
        },
        {
          $inc: { sequence: 1 },
          $setOnInsert: {
            year: employmentStartYear,
            branchCode,
          },
        },
        {
          new: true,
          upsert: true,
          setDefaultsOnInsert: true,
        },
      );

      break;
    } catch (error) {
      const isDuplicateKey =
        typeof error === "object" && error !== null && "code" in error && error.code === 11000;

      if (!isDuplicateKey || attempt === 2) {
        throw error;
      }
    }
  }

  if (!counter) {
    throw new Error("Gagal menghasilkan nomor urut ID karyawan.");
  }

  if (counter.sequence > 99) {
    throw new Error(
      `Nomor urut karyawan untuk tahun ${employmentStartYear} dan cabang ${branchCode} sudah mencapai batas 99.`,
    );
  }

  const yearCode = String(employmentStartYear).slice(-2);
  const sequenceCode = String(counter.sequence).padStart(2, "0");

  return `${yearCode}${branchCode}${sequenceCode}`;
}
