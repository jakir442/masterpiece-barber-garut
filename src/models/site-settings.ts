import mongoose, { Schema, type Model } from "mongoose";

export interface ISiteSettings {
  namaBisnis: string;
  deskripsi: string;
  whatsapp: string;
  email: string;
  alamat: string;
  jamOperasional: string;
  bookingAktif: boolean;
  minimalBookingMenit: number;
  maksimalBookingHari: number;
  instagram: string;
  facebook: string;
  tiktok: string;
  youtube: string;
  updatedAt?: Date;
}

const SiteSettingsSchema = new Schema<ISiteSettings>(
  {
    namaBisnis: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
      default: "Masterpiece Barber",
    },
    deskripsi: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: "Premium Barbershop",
    },
    whatsapp: {
      type: String,
      trim: true,
      default: "",
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      default: "",
    },
    alamat: {
      type: String,
      trim: true,
      maxlength: 500,
      default: "",
    },
    jamOperasional: {
      type: String,
      trim: true,
      maxlength: 200,
      default: "Setiap hari, 09.00–21.00 WIB",
    },
    bookingAktif: {
      type: Boolean,
      default: true,
    },
    minimalBookingMenit: {
      type: Number,
      min: 0,
      max: 10080,
      default: 60,
    },
    maksimalBookingHari: {
      type: Number,
      min: 1,
      max: 365,
      default: 30,
    },
    instagram: {
      type: String,
      trim: true,
      default: "",
    },
    facebook: {
      type: String,
      trim: true,
      default: "",
    },
    tiktok: {
      type: String,
      trim: true,
      default: "",
    },
    youtube: { type: String, trim: true, default: "" },
  },
  {
    timestamps: true,
    versionKey: false,
    collection: "site_settings",
  },
);

const SiteSettings: Model<ISiteSettings> =
  (mongoose.models.SiteSettings as Model<ISiteSettings>) ||
  mongoose.model<ISiteSettings>("SiteSettings", SiteSettingsSchema);

export default SiteSettings;
