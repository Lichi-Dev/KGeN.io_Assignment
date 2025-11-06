import dotenv from "dotenv";

export function loadEnv() {
  const result = dotenv.config();
  if (result.error && process.env.NODE_ENV !== "production") {
    console.warn("No .env file found, relying on process env");
  }
}

export function getEnv(key, fallback) {
  const value = process.env[key] ?? fallback;
  if (value === undefined) {
    throw new Error(`Missing required env var: ${key}`);
  }
  return value;
}
