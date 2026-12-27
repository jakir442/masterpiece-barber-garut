import mongoose, { Schema, type Model } from "mongoose";

export type IncomePaymentMethod = "cash" | "transfer" | "other";

export interface IIncomePayment {
  branchId: mongoose.Types.ObjectId;
  barberName: string;
  periodKey: string;
  amount: number;
  method: IncomePaymentMethod;
  note: string;
  paidAt: Date;
  paidBy: mongoose.Types.ObjectId;
}

const IncomePaymentSchema = new Schema<IIncomePayment>(
  {
    branchId: {
      type: Schema.Types.ObjectId,
      ref: "Branch",
      required: true,
      index: true,
    },
    barberName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    periodKey: {
      type: String,
      required: true,
      match: /^\d{4}-(0[1-9]|1[0-2])$/,
      index: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 1,
    },
    method: {
      type: String,
      enum: ["cash", "transfer", "other"],
      required: true,
    },
    note: {
      type: String,
      default: "",
      trim: true,
      maxlength: 500,
    },
    paidAt: {
      type: Date,
      default: Date.now,
      required: true,
    },
    paidBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  {
    timestamps: true,
  },
);

IncomePaymentSchema.index({
  branchId: 1,
  periodKey: 1,
  barberName: 1,
  paidAt: -1,
});

const IncomePayment: Model<IIncomePayment> =
  (mongoose.models.IncomePayment as Model<IIncomePayment>) ||
  mongoose.model<IIncomePayment>("IncomePayment", IncomePaymentSchema);

export default IncomePayment;
