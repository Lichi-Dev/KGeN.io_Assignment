import mongoose, { Schema } from "mongoose";

const WalletTransactionSchema = new Schema({
  userId: {
    type: Schema.Types.ObjectId,
    ref: "User",
    required: true,
    index: true,
  },
  type: { type: String, enum: ["TOP_UP", "PAYMENT", "REFUND"], required: true },
  amount: { type: Number, required: true, min: 0 },
  balanceAfter: { type: Number, required: true, min: 0 },
  note: { type: String },
  createdAt: { type: Date, default: () => new Date() },
});

export const WalletTransaction = mongoose.model(
  "WalletTransaction",
  WalletTransactionSchema
);

const UserSchema = new Schema({
  username: { type: String, required: true, unique: true, index: true },
  passwordHash: { type: String, required: true },
  walletBalance: { type: Number, required: true, default: 0 },
  createdAt: { type: Date, default: () => new Date() },
});

export const User = mongoose.model("User", UserSchema);
