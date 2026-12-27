import { NextRequest, NextResponse } from "next/server";

import { requireApiBranchAdmin } from "@/lib/api-authorization";
import { deleteCloudinaryImage, uploadProfileImage } from "@/lib/cloudinary";
import { connectDB } from "@/lib/db";
import User from "@/models/user";

export const instant = false;

function normalizeEmail(value: string) {
  return value.trim().toLowerCase();
}

function serializeEmployee(user: {
  _id: { toString(): string };
  name: string;
  email: string;
  address?: string;
  dateOfBirth?: Date | null;
  profileImage?: string;
}) {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    address: user.address ?? "",
    dateOfBirth: user.dateOfBirth ? new Date(user.dateOfBirth).toISOString().slice(0, 10) : "",
    profileImage: user.profileImage ?? "",
  };
}

export async function GET(request: NextRequest) {
  const authorization = await requireApiBranchAdmin();

  if (!authorization.ok) {
    return authorization.response;
  }

  try {
    await connectDB();

    const email = normalizeEmail(request.nextUrl.searchParams.get("email") ?? "");

    if (!email || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ message: "Masukkan alamat email yang valid." }, { status: 400 });
    }

    const employee = await User.findOne({
      email,
      role: "karyawan",
      active: true,
      branchId: authorization.user.branchId,
    })
      .select("_id name email address dateOfBirth profileImage")
      .lean();

    if (!employee) {
      return NextResponse.json(
        {
          message: "Karyawan aktif dengan email tersebut tidak ditemukan di cabang ini.",
        },
        { status: 404 },
      );
    }

    return NextResponse.json({
      data: serializeEmployee(employee),
    });
  } catch (error) {
    console.error("Gagal mencari profil karyawan:", error);

    return NextResponse.json({ message: "Gagal mengambil profil karyawan." }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  const authorization = await requireApiBranchAdmin();

  if (!authorization.ok) {
    return authorization.response;
  }

  let uploadedPublicId = "";

  try {
    const formData = await request.formData();

    const email = normalizeEmail(String(formData.get("email") ?? ""));

    const addressValue = formData.get("address");
    const dateOfBirthValue = formData.get("dateOfBirth");
    const removeProfileImageValue = formData.get("removeProfileImage");
    const photoValue = formData.get("photo");

    if (!email || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ message: "Email karyawan tidak valid." }, { status: 400 });
    }

    if (addressValue !== null && typeof addressValue !== "string") {
      return NextResponse.json({ message: "Format alamat tidak valid." }, { status: 400 });
    }

    if (dateOfBirthValue !== null && typeof dateOfBirthValue !== "string") {
      return NextResponse.json({ message: "Format tanggal lahir tidak valid." }, { status: 400 });
    }

    const address = String(addressValue ?? "").trim();
    const dateOfBirth = String(dateOfBirthValue ?? "").trim();
    const removeProfileImage = removeProfileImageValue === "true";

    if (address.length > 500) {
      return NextResponse.json({ message: "Alamat maksimal 500 karakter." }, { status: 400 });
    }

    let parsedDate: Date | null = null;

    if (dateOfBirth) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(dateOfBirth)) {
        return NextResponse.json(
          { message: "Tanggal lahir harus menggunakan format YYYY-MM-DD." },
          { status: 400 },
        );
      }

      parsedDate = new Date(`${dateOfBirth}T00:00:00.000Z`);

      if (
        Number.isNaN(parsedDate.getTime()) ||
        parsedDate.toISOString().slice(0, 10) !== dateOfBirth
      ) {
        return NextResponse.json({ message: "Tanggal lahir tidak valid." }, { status: 400 });
      }

      if (parsedDate.getTime() > Date.now()) {
        return NextResponse.json(
          { message: "Tanggal lahir tidak boleh di masa depan." },
          { status: 400 },
        );
      }
    }

    let photo: File | null = null;

    if (photoValue instanceof File && photoValue.size > 0) {
      photo = photoValue;

      if (!photo.type.startsWith("image/")) {
        return NextResponse.json(
          { message: "File yang diunggah harus berupa gambar." },
          { status: 400 },
        );
      }

      if (photo.size > 5 * 1024 * 1024) {
        return NextResponse.json({ message: "Ukuran foto maksimal 5 MB." }, { status: 400 });
      }
    } else if (photoValue !== null && !(photoValue instanceof File)) {
      return NextResponse.json({ message: "Format file foto tidak valid." }, { status: 400 });
    }

    if (removeProfileImage && photo) {
      return NextResponse.json(
        { message: "Pilih mengganti atau menghapus foto, bukan keduanya." },
        { status: 400 },
      );
    }

    await connectDB();

    const employee = await User.findOne({
      email,
      role: "karyawan",
      active: true,
      branchId: authorization.user.branchId,
    }).select("+password");

    if (!employee) {
      return NextResponse.json(
        {
          message: "Karyawan aktif dengan email tersebut tidak ditemukan di cabang ini.",
        },
        { status: 404 },
      );
    }

    const previousPublicId = employee.profileImagePublicId ?? "";
    let newImage: { url: string; publicId: string } | null = null;

    if (photo) {
      const buffer = Buffer.from(await photo.arrayBuffer());

      try {
        newImage = await uploadProfileImage(buffer, photo.type);
        uploadedPublicId = newImage.publicId;
      } catch (error) {
        const message = error instanceof Error ? error.message : "Gagal mengunggah foto.";

        return NextResponse.json({ message }, { status: 400 });
      }
    }

    employee.address = address;
    employee.dateOfBirth = parsedDate;

    if (newImage) {
      employee.profileImage = newImage.url;
      employee.profileImagePublicId = newImage.publicId;
    } else if (removeProfileImage) {
      employee.profileImage = "";
      employee.profileImagePublicId = "";
    }

    try {
      await employee.save();
      uploadedPublicId = "";
    } catch (error) {
      if (newImage) {
        try {
          await deleteCloudinaryImage(newImage.publicId);
        } catch (cleanupError) {
          console.error("Gagal membersihkan foto baru setelah penyimpanan gagal:", cleanupError);
        }
      }

      throw error;
    }

    const shouldDeletePrevious =
      Boolean(previousPublicId) &&
      (Boolean(newImage) || removeProfileImage) &&
      previousPublicId !== employee.profileImagePublicId;

    let cleanupWarning: string | undefined;

    if (shouldDeletePrevious) {
      try {
        await deleteCloudinaryImage(previousPublicId);
      } catch (error) {
        console.error("Gagal menghapus foto profil lama:", error);

        cleanupWarning =
          "Profil berhasil diperbarui, tetapi foto lama gagal dihapus dari Cloudinary. Silakan periksa log server.";
      }
    }

    return NextResponse.json({
      message: cleanupWarning
        ? "Profil diperbarui dengan peringatan."
        : "Profil karyawan berhasil diperbarui.",
      warning: cleanupWarning,
      data: serializeEmployee(employee),
    });
  } catch (error) {
    if (uploadedPublicId) {
      try {
        await deleteCloudinaryImage(uploadedPublicId);
      } catch (cleanupError) {
        console.error("Gagal membersihkan aset Cloudinary:", cleanupError);
      }
    }

    console.error("Gagal memperbarui profil karyawan:", error);

    return NextResponse.json({ message: "Gagal memperbarui profil karyawan." }, { status: 500 });
  }
}
