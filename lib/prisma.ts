// lib/prisma.ts
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

declare global {
  var prisma: PrismaClient | undefined;
}

// Optional: Load env explicitly if your setup doesn't load .env automatically
import "dotenv/config";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL is missing in your environment variables.");
}

const adapter = new PrismaPg({
  connectionString,
  // Optional tuning (add if you face SSL/pool issues):
  // ssl: { rejectUnauthorized: false }, // for self-signed certs or some hosts like Neon
  // max: 10, // connection pool size
});

const prisma = global.prisma ?? new PrismaClient({
  log: ["query", "error"], // keep your logging
  adapter,                 // ← pass the instance here
});

// Prevent multiple instances during Next.js hot-reload in dev
if (process.env.NODE_ENV !== "production") {
  global.prisma = prisma;
}

export { prisma };