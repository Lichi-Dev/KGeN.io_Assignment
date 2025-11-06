import http from "http";
import app from "./app.js";
import { connectToDatabase } from "./config/db.js";
import { loadEnv } from "./config/env.js";

loadEnv();

const PORT = process.env.PORT ? Number(process.env.PORT) : 4000;

async function start() {
  await connectToDatabase();
  const server = http.createServer(app);
  server.listen(PORT, () => {
    console.log(`API server listening on http://localhost:${PORT}`);
  });
}

start().catch((err) => {
  console.error("Failed to start server", err);
  process.exit(1);
});
