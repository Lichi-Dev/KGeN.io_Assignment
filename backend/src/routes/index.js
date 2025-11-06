import { Router } from "express";
import { register, login, me } from "../controllers/authController.js";
import { requireAuth } from "../middleware/auth.js";
import { getBalance, topUp, history } from "../controllers/walletController.js";
import { listAvailable } from "../controllers/voucherController.js";
import {
  placeOrder,
  listOrders,
  listCodes,
} from "../controllers/orderController.js";

export const router = Router();

router.post("/auth/register", register);
router.post("/auth/login", login);
router.get("/auth/me", requireAuth, me);

router.get("/wallet/balance", requireAuth, getBalance);
router.post("/wallet/topup", requireAuth, topUp);
router.get("/wallet/history", requireAuth, history);

router.get("/vouchers", listAvailable);

router.post("/orders", requireAuth, placeOrder);
router.get("/orders", requireAuth, listOrders);
router.get("/codes", requireAuth, listCodes);
