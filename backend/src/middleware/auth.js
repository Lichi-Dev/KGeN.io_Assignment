import jwt from "jsonwebtoken";
import { getEnv } from "../config/env.js";

export function requireAuth(req, res, next) {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  const token = auth.slice("Bearer ".length);
  try {
    const payload = jwt.verify(token, getEnv("JWT_SECRET", "dev-secret"));
    req.user = payload;
    return next();
  } catch {
    return res.status(401).json({ message: "Invalid token" });
  }
}
