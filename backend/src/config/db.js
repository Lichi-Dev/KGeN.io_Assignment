import mongoose from "mongoose";
import { getEnv } from "./env.js";

export async function connectToDatabase() {
  const mongoUri = getEnv(
    "MONGO_URI",
    "mongodb://127.0.0.1:27017/voucher_shop"
  );
  await mongoose.connect(mongoUri, { autoIndex: true });
  console.log("Connected to MongoDB");
}
