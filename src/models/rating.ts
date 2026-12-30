import mongoose, { Schema, type Model } from "mongoose";

export interface IRating {
  bookingId?: mongoose.Types.ObjectId | null;
  barberProfileId: mongoose.Types.ObjectId;
  barberUserId?: mongoose.Types.ObjectId | null;
  branchId: mongoose.Types.ObjectId;
  rating: number;
  komentar: string;
  namaPelanggan: string;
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
  },
  {
    timestamps: true,
    versionKey: false,
    collection: "ratings",
  },
);

// Booking yang memiliki rating tetap hanya boleh memiliki satu rating.
// Rating tanpa booking tidak memiliki bookingId sehingga tidak bertabrakan.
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

const Rating: Model<IRating> =
  (mongoose.models.Rating as Model<IRating>) || mongoose.model<IRating>("Rating", RatingSchema);

export default Rating;
