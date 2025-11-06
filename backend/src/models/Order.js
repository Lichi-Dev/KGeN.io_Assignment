import mongoose, { Schema } from "mongoose";

const OrderItemSchema = new Schema(
  {
    voucherTypeId: {
      type: Schema.Types.ObjectId,
      ref: "VoucherType",
      required: true,
    },
    quantityRequested: { type: Number, required: true, min: 1 },
    quantityFulfilled: { type: Number, required: true, min: 0 },
    unitPrice: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const OrderSchema = new Schema({
  userId: {
    type: Schema.Types.ObjectId,
    ref: "User",
    required: true,
    index: true,
  },
  status: {
    type: String,
    enum: ["SUCCESS", "PARTIAL_SUCCESS", "FAILED"],
    required: true,
  },
  items: { type: [OrderItemSchema], required: true },
  totalCharged: { type: Number, required: true, min: 0 },
  totalRefunded: { type: Number, required: true, min: 0, default: 0 },
  createdAt: { type: Date, default: () => new Date() },
});

export const Order = mongoose.model("Order", OrderSchema);
