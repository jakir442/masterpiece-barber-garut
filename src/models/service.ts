import mongoose, { Schema, type Model } from "mongoose";

export type ServiceTargetGender = "male" | "female" | "unisex";

export interface ServiceImage {
  url: string;
  publicId: string;
}

export interface IService {
  nama: string;
  slug: string;
  kategori: string;
  deskripsi: string;
  durasiMenit: number;
  harga: number;
  cabang: mongoose.Types.ObjectId[];
  targetGender: ServiceTargetGender;
  images: ServiceImage[];
  image?: string;
  imagePublicId?: string;
  aktif: boolean;
  urutan: number;
}

const ServiceImageSchema = new Schema<ServiceImage>(
  {
    url: {
      type: String,
      required: true,
      trim: true,
    },
    publicId: {
      type: String,
      required: true,
      trim: true,
    },
  },
  {
    _id: false,
  },
);

const ServiceSchema = new Schema<IService>(
  {
    nama: {
      type: String,
      required: true,
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    kategori: {
      type: String,
      required: true,
      trim: true,
    },
    deskripsi: {
      type: String,
      default: "",
      trim: true,
    },
    durasiMenit: {
      type: Number,
      required: true,
      min: 1,
    },
    harga: {
      type: Number,
      required: true,
      min: 0,
    },
    cabang: [
      {
        type: Schema.Types.ObjectId,
        ref: "Branch",
      },
    ],
    targetGender: {
      type: String,
      enum: ["male", "female", "unisex"],
      default: "unisex",
      required: true,
    },
    images: {
      type: [ServiceImageSchema],
      default: [],
      validate: {
        validator: (images: ServiceImage[]) => images.length <= 4,
        message: "Maksimal 4 foto untuk setiap layanan.",
      },
    },
    // Kompatibilitas dengan data dan komponen foto versi lama.
    image: {
      type: String,
      default: "",
    },
    imagePublicId: {
      type: String,
      default: "",
    },
    aktif: {
      type: Boolean,
      default: true,
    },
    urutan: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  },
);

const Service: Model<IService> =
  (mongoose.models.Service as Model<IService>) ||
  mongoose.model<IService>("Service", ServiceSchema);

export default Service;
