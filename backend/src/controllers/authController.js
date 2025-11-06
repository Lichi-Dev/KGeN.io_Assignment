import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { User } from "../models/User.js";
import { getEnv } from "../config/env.js";

export async function register(req, res) {
  const { username, password } = req.body ?? {};
  if (!username || !password) {
    return res
      .status(400)
      .json({ message: "username and password are required" });
  }
  const existing = await User.findOne({ username });
  if (existing) {
    return res.status(409).json({ message: "username already taken" });
  }
  const passwordHash = await bcrypt.hash(password, 10);
  const user = await User.create({ username, passwordHash });
  return res.status(201).json({ id: user._id, username: user.username });
}

export async function login(req, res) {
  const { username, password } = req.body ?? {};
  if (!username || !password) {
    return res
      .status(400)
      .json({ message: "username and password are required" });
  }
  const user = await User.findOne({ username });
  if (!user) {
    return res.status(401).json({ message: "invalid credentials" });
  }
  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) {
    return res.status(401).json({ message: "invalid credentials" });
  }
  const token = jwt.sign(
    { id: String(user._id), username: user.username },
    getEnv("JWT_SECRET", "dev-secret"),
    { expiresIn: "7d" }
  );
  return res.json({ token });
}

export async function me(req, res) {
  const userId = req.user.id;
  const user = await User.findById(userId).lean();
  if (!user) return res.status(404).json({ message: "not found" });
  return res.json({
    id: user._id,
    username: user.username,
    walletBalance: user.walletBalance,
    createdAt: user.createdAt,
  });
}
