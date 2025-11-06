import { User, WalletTransaction } from "../models/User.js";

export async function getBalance(req, res) {
  const user = await User.findById(req.user.id).lean();
  if (!user) return res.status(404).json({ message: "not found" });
  return res.json({ walletBalance: user.walletBalance });
}

export async function topUp(req, res) {
  const { amount } = req.body ?? {};
  if (!amount || amount <= 0)
    return res.status(400).json({ message: "amount must be > 0" });
  const user = await User.findByIdAndUpdate(
    req.user.id,
    { $inc: { walletBalance: amount } },
    { new: true }
  );
  if (!user) return res.status(404).json({ message: "not found" });
  await WalletTransaction.create({
    userId: user._id,
    type: "TOP_UP",
    amount,
    balanceAfter: user.walletBalance,
    note: "Manual top-up",
  });
  return res.json({ walletBalance: user.walletBalance });
}

export async function history(req, res) {
  const entries = await WalletTransaction.find({ userId: req.user.id })
    .sort({ createdAt: -1 })
    .limit(100)
    .lean();
  return res.json(entries);
}
