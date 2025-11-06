import { VoucherType } from "../models/Voucher.js";

export async function listAvailable(_req, res) {
  const now = new Date();
  const vouchers = await VoucherType.find({
    expiryDate: { $gt: now },
  })
    .sort({ name: 1 })
    .lean();
  return res.json(vouchers);
}
