import mongoose, { Schema } from "mongoose";

const VoucherTypeSchema = new Schema({
  name: { type: String, required: true, unique: true },
  price: { type: Number, required: true, min: 0 },
  stock: { type: Number, required: true, min: 0 },
  expiryDate: { type: Date, required: true },
  createdAt: { type: Date, default: () => new Date() },
});

export const VoucherType = mongoose.model("VoucherType", VoucherTypeSchema);

const VoucherCodeSchema = new Schema({
  code: { type: String, required: true, unique: true, index: true },
  voucherTypeId: {
    type: Schema.Types.ObjectId,
    ref: "VoucherType",
    required: true,
  },
  userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
  orderId: { type: Schema.Types.ObjectId, ref: "Order", required: true },
  issuedAt: { type: Date, default: () => new Date() },
});

export const VoucherCode = mongoose.model("VoucherCode", VoucherCodeSchema);
