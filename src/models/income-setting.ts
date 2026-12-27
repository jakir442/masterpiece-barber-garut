import mongoose, { Schema, type Model } from "mongoose";

export type IncomePeriod = "harian" | "mingguan" | "bulanan";

export interface IIncomeSetting {
  branchId: mongoose.Types.ObjectId;
  commissionRate: number;
  period: IncomePeriod;
}

const IncomeSettingSchema = new Schema<IIncomeSetting>(
  {
    branchId: {
      type: Schema.Types.ObjectId,
      ref: "Branch",
      required: true,
      unique: true,
      index: true,
    },
    commissionRate: {
      type: Number,
      required: true,
      default: 40,
      min: 0,
      max: 100,
    },
    period: {
      type: String,
      enum: ["harian", "mingguan", "bulanan"],
      default: "bulanan",
      required: true,
    },
  },
  {
    timestamps: true,
  },
);

const IncomeSetting: Model<IIncomeSetting> =
  (mongoose.models.IncomeSetting as Model<IIncomeSetting>) ||
  mongoose.model<IIncomeSetting>("IncomeSetting", IncomeSettingSchema);

export default IncomeSetting;
