import { Types } from "mongoose";
import { User, WalletTransaction } from "../models/User.js";
import { Order } from "../models/Order.js";
import { VoucherCode, VoucherType } from "../models/Voucher.js";
import { v4 as uuidv4 } from "uuid";

export async function checkout(userId, items) {
  const filtered = (items || []).filter((i) => i.quantity > 0);
  if (filtered.length === 0) {
    throw new Error("Cart is empty");
  }

  const voucherIds = filtered
    .map((i) => {
      try {
        return new Types.ObjectId(i.voucherTypeId);
      } catch {
        return null;
      }
    })
    .filter(Boolean);

  if (voucherIds.length === 0) {
    throw new Error("Invalid voucher IDs");
  }

  const voucherMap = new Map();
  const vouchers = await VoucherType.find({ _id: { $in: voucherIds } }).lean();
  for (const v of vouchers) {
    voucherMap.set(String(v._id), v);
  }

  const now = new Date();

  const orderPlan = [];
  for (const it of filtered) {
    const voucherIdStr = String(it.voucherTypeId);
    const vt = voucherMap.get(voucherIdStr);
    if (!vt) {
      console.warn(`Voucher not found: ${voucherIdStr}`);
      continue;
    }
    if (vt.expiryDate <= now) continue;
    orderPlan.push({
      key: voucherIdStr,
      unitPrice: vt.price,
      quantityRequested: it.quantity,
      availableStock: vt.stock,
    });
  }
  if (orderPlan.length === 0) {
    const emptyOrder = await Order.create({
      userId,
      status: "FAILED",
      items: [],
      totalCharged: 0,
      totalRefunded: 0,
    });
    throw new Error(
      "No valid vouchers found. All items may be expired or invalid."
    );
  }

  const user = await User.findById(userId);
  if (!user) throw new Error("User not found");

  let totalCost = 0;
  for (const p of orderPlan) {
    totalCost += p.quantityRequested * p.unitPrice;
  }

  if (totalCost > user.walletBalance) {
    const emptyOrder = await Order.create({
      userId,
      status: "FAILED",
      items: orderPlan.map((p) => ({
        voucherTypeId: new Types.ObjectId(p.key),
        quantityRequested: p.quantityRequested,
        quantityFulfilled: 0,
        unitPrice: p.unitPrice,
      })),
      totalCharged: 0,
      totalRefunded: 0,
    });

    throw new Error(
      `Insufficient wallet balance. Required: ₹${totalCost.toFixed(
        2
      )}, Available: ₹${user.walletBalance.toFixed(2)}`
    );
  }

  const charged = totalCost;
  const updatedUser = await User.findOneAndUpdate(
    { _id: user._id, walletBalance: { $gte: charged } },
    { $inc: { walletBalance: -charged } },
    { new: true }
  );
  if (!updatedUser) {
    const emptyOrder = await Order.create({
      userId,
      status: "FAILED",
      items: [],
      totalCharged: 0,
      totalRefunded: 0,
    });
    throw new Error("Insufficient wallet balance. Please try again.");
  }
  await WalletTransaction.create({
    userId,
    type: "PAYMENT",
    amount: charged,
    balanceAfter: updatedUser.walletBalance,
    note: "Order payment",
  });

  const itemsResult = [];
  let actuallyFulfilledTotalValue = 0;
  for (const p of orderPlan) {
    let remainingToFulfill = p.quantityRequested;
    let fulfilled = 0;

    const voucherObjectId = new Types.ObjectId(p.key);
    while (remainingToFulfill > 0) {
      const attempt = await VoucherType.findOneAndUpdate(
        {
          _id: voucherObjectId,
          stock: { $gt: 0 },
          expiryDate: { $gt: new Date() },
        },
        { $inc: { stock: -1 } },
        { new: true }
      );
      if (!attempt) break;
      fulfilled += 1;
      remainingToFulfill -= 1;
    }

    itemsResult.push({
      voucherTypeId: voucherObjectId,
      quantityRequested: p.quantityRequested,
      quantityFulfilled: fulfilled,
      unitPrice: p.unitPrice,
    });
    actuallyFulfilledTotalValue += fulfilled * p.unitPrice;
  }

  const refund = charged - actuallyFulfilledTotalValue;
  let finalUserBalance = updatedUser.walletBalance;
  if (refund > 0) {
    const refundedUser = await User.findByIdAndUpdate(
      userId,
      { $inc: { walletBalance: refund } },
      { new: true }
    );
    if (refundedUser) {
      finalUserBalance = refundedUser.walletBalance;
      await WalletTransaction.create({
        userId,
        type: "REFUND",
        amount: refund,
        balanceAfter: finalUserBalance,
        note: "Order refund (partial/failed)",
      });
    }
  }

  let hasPartialFulfillment = false;
  for (const it of itemsResult) {
    if (it.quantityRequested > it.quantityFulfilled) {
      hasPartialFulfillment = true;
      break;
    }
  }

  const status =
    actuallyFulfilledTotalValue === 0
      ? "FAILED"
      : hasPartialFulfillment ||
        Math.abs(actuallyFulfilledTotalValue - charged) > 0.01
      ? "PARTIAL_SUCCESS"
      : "SUCCESS";
  const order = await Order.create({
    userId,
    status,
    items: itemsResult,
    totalCharged: charged,
    totalRefunded: refund,
  });

  for (const it of itemsResult) {
    for (let i = 0; i < it.quantityFulfilled; i++) {
      await VoucherCode.create({
        code: uuidv4().replace(/-/g, "").toUpperCase(),
        voucherTypeId: it.voucherTypeId,
        userId: new Types.ObjectId(userId),
        orderId: order._id,
        issuedAt: new Date(),
      });
    }
  }

  return order;
}
