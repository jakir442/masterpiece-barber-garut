import mongoose, { Schema, type Model } from "mongoose";

export interface IRating {
  bookingId?: mongoose.Types.ObjectId | null;
  barberProfileId: mongoose.Types.ObjectId;
  barberUserId?: mongoose.Types.ObjectId | null;
  branchId: mongoose.Types.ObjectId;
  rating: number;
  komentar: string;
  namaPelanggan: string;

  balasan: string;
  dibalasAt?: Date | null;

  komentarDisembunyikan: boolean;
  alasanModerasi: string;
  dimoderasiAt?: Date | null;
  dimoderasiOleh?: mongoose.Types.ObjectId | null;

  createdAt: Date;
  updatedAt: Date;
}

const RatingSchema = new Schema<IRating>(
  {
    bookingId: {
      type: Schema.Types.ObjectId,
      ref: "Booking",
      default: undefined,
      immutable: true,
    },
    barberProfileId: {
      type: Schema.Types.ObjectId,
      ref: "Barber",
      required: true,
      immutable: true,
      index: true,
    },
    barberUserId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
      immutable: true,
      index: true,
    },
    branchId: {
      type: Schema.Types.ObjectId,
      ref: "Branch",
      required: true,
      immutable: true,
      index: true,
    },
    rating: {
      type: Number,
      required: true,
      min: [1, "Rating minimal 1 bintang."],
      max: [5, "Rating maksimal 5 bintang."],
      validate: {
        validator(value: number) {
          return Number.isInteger(value);
        },
        message: "Rating harus berupa bilangan bulat.",
      },
    },
    komentar: {
      type: String,
      trim: true,
      maxlength: [500, "Komentar maksimal 500 karakter."],
      default: "",
    },
    namaPelanggan: {
      type: String,
      required: true,
      trim: true,
      maxlength: [100, "Nama maksimal 100 karakter."],
    },
    balasan: {
      type: String,
      trim: true,
      maxlength: [500, "Balasan maksimal 500 karakter."],
      default: "",
    },
    dibalasAt: {
      type: Date,
      default: null,
    },
    komentarDisembunyikan: {
      type: Boolean,
      default: false,
      index: true,
    },
    alasanModerasi: {
      type: String,
      trim: true,
      maxlength: [300, "Alasan moderasi maksimal 300 karakter."],
      default: "",
    },
    dimoderasiAt: {
      type: Date,
      default: null,
    },
    dimoderasiOleh: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
  },
  {
    timestamps: true,
    versionKey: false,
    collection: "ratings",
  },
);

RatingSchema.index(
  { bookingId: 1 },
  {
    unique: true,
    name: "unique_rating_per_booking",
    partialFilterExpression: {
      bookingId: { $type: "objectId" },
    },
  },
);

RatingSchema.index({
  branchId: 1,
  barberProfileId: 1,
  rating: -1,
});

RatingSchema.index({
  barberUserId: 1,
  createdAt: -1,
});

const Rating: Model<IRating> =
  (mongoose.models.Rating as Model<IRating>) || mongoose.model<IRating>("Rating", RatingSchema);

export default Rating;
