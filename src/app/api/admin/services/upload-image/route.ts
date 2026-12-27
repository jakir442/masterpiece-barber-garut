import { NextRequest, NextResponse } from "next/server";
import { v2 as cloudinary } from "cloudinary";

import { requireApiBranchAdmin } from "@/lib/api-authorization";

export const instant = false;

const MAX_FILE_SIZE = 5 * 1024 * 1024;

const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

function uploadToCloudinary(
  buffer: Buffer,
  contentType: string,
): Promise<{ url: string; publicId: string }> {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: "masterpiece/services",
        resource_type: "image",
        allowed_formats: ["jpg", "jpeg", "png", "webp"],
        transformation: [
          {
            quality: "auto",
            fetch_format: "auto",
          },
        ],
        context: {
          source_format: contentType,
        },
      },
      (error, result) => {
        if (error) {
          reject(error);
          return;
        }

        if (!result?.secure_url || !result.public_id) {
          reject(new Error("Cloudinary tidak mengembalikan data foto."));
          return;
        }

        resolve({
          url: result.secure_url,
          publicId: result.public_id,
        });
      },
    );

    uploadStream.end(buffer);
  });
}

export async function POST(request: NextRequest) {
  try {
    const authorization = await requireApiBranchAdmin();

    if (!authorization.ok) {
      return authorization.response;
    }

    if (
      !process.env.CLOUDINARY_CLOUD_NAME ||
      !process.env.CLOUDINARY_API_KEY ||
      !process.env.CLOUDINARY_API_SECRET
    ) {
      return NextResponse.json(
        { message: "Konfigurasi Cloudinary belum lengkap." },
        { status: 500 },
      );
    }

    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json({ message: "File foto wajib diunggah." }, { status: 400 });
    }

    if (!ALLOWED_TYPES.has(file.type)) {
      return NextResponse.json(
        { message: "Format foto harus JPG, PNG, atau WebP." },
        { status: 400 },
      );
    }

    if (file.size === 0) {
      return NextResponse.json({ message: "File foto kosong." }, { status: 400 });
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json({ message: "Ukuran foto maksimal 5 MB." }, { status: 413 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());

    const uploadedImage = await uploadToCloudinary(buffer, file.type);

    return NextResponse.json(
      {
        message: "Foto berhasil diunggah.",
        data: uploadedImage,
      },
      { status: 201 },
    );
  } catch (error: unknown) {
    console.error("[POST /api/admin/services/upload-image]", error);

    return NextResponse.json(
      {
        message: error instanceof Error ? error.message : "Gagal mengunggah foto.",
      },
      { status: 500 },
    );
  }
}
