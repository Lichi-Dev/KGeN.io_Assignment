import { checkout } from "../services/orderService.js";
import { Order } from "../models/Order.js";
import { VoucherCode } from "../models/Voucher.js";

export async function placeOrder(req, res) {
  const items = req.body?.items;
  if (!Array.isArray(items))
    return res.status(400).json({ message: "items must be array" });
  try {
    const order = await checkout(req.user.id, items);
    return res.status(201).json(order);
  } catch (e) {
    return res.status(400).json({ message: e?.message || "order failed" });
  }
}

export async function listOrders(req, res) {
  const orders = await Order.find({ userId: req.user.id })
    .sort({ createdAt: -1 })
    .limit(50)
    .lean();
  return res.json(orders);
}

export async function listCodes(req, res) {
  const codes = await VoucherCode.find({ userId: req.user.id })
    .populate({ path: "voucherTypeId", select: "name price expiryDate" })
    .sort({ issuedAt: -1 })
    .limit(200)
    .lean();
  const mapped = codes.map((c) => ({
    id: String(c._id),
    code: c.code,
    issuedAt: c.issuedAt,
    voucherType: c.voucherTypeId
      ? {
          id: String(c.voucherTypeId._id),
          name: c.voucherTypeId.name,
          price: c.voucherTypeId.price,
          expiryDate: c.voucherTypeId.expiryDate,
        }
      : null,
  }));
  return res.json(mapped);
}
