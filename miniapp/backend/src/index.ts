import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import { PrismaClient } from "@prisma/client";
import { z } from "zod";
import { requireTelegram } from "./telegram-auth.js";

const app = express();
const prisma = new PrismaClient();
const port = Number(process.env.PORT || 4000);
const origin = process.env.FRONTEND_ORIGIN;
if (!process.env.BOT_TOKEN) throw new Error("BOT_TOKEN muhit o‘zgaruvchisi sozlanmagan.");
if (!origin) throw new Error("FRONTEND_ORIGIN muhit o‘zgaruvchisi sozlanmagan.");

app.disable("x-powered-by");
app.use(helmet());
app.use(cors({ origin, methods: ["GET", "PUT", "DELETE"], allowedHeaders: ["Authorization", "Content-Type"] }));
app.use(express.json({ limit: "32kb" }));
app.use(rateLimit({ windowMs: 60_000, limit: 90, standardHeaders: "draft-7", legacyHeaders: false }));

app.get("/api/health", (_req, res) => res.json({ ok: true }));
app.get("/api/videos", async (req, res, next) => {
  try {
    const parsed = z.object({ query: z.string().trim().max(100).optional(), category: z.string().trim().max(40).optional(), limit: z.coerce.number().int().min(1).max(50).default(20) }).safeParse(req.query);
    if (!parsed.success) return res.status(400).json({ error: { code: "BAD_REQUEST", message: "Qidiruv parametrlari noto‘g‘ri." } });
    const { query, category, limit } = parsed.data;
    const items = await prisma.video.findMany({
      where: { published: true, ...(category ? { category } : {}), ...(query ? { OR: [{ title: { contains: query } }, { description: { contains: query } }] } : {}) },
      orderBy: { createdAt: "desc" }, take: limit,
      select: { id: true, title: true, category: true, year: true, durationLabel: true, description: true, colorA: true, colorB: true }
    });
    res.json({ items, nextCursor: null });
  } catch (error) { next(error); }
});
app.get("/api/videos/:id", async (req, res, next) => {
  try {
    const item = await prisma.video.findFirst({ where: { id: req.params.id, published: true }, select: { id: true, title: true, category: true, year: true, durationLabel: true, description: true, colorA: true, colorB: true } });
    if (!item) return res.status(404).json({ error: { code: "NOT_FOUND", message: "Video topilmadi." } });
    res.json(item);
  } catch (error) { next(error); }
});
app.get("/api/me/favorites", requireTelegram, async (req, res, next) => {
  try {
    const items = await prisma.favorite.findMany({ where: { telegramId: String(req.telegramUser!.id) }, select: { videoId: true } });
    res.json({ items });
  } catch (error) { next(error); }
});
app.put("/api/me/favorites/:videoId", requireTelegram, async (req, res, next) => {
  try {
    const videoId = z.string().min(1).max(64).safeParse(req.params.videoId);
    if (!videoId.success) return res.status(400).json({ error: { code: "BAD_REQUEST", message: "Video ID noto‘g‘ri." } });
    const video = await prisma.video.findFirst({ where: { id: videoId.data, published: true }, select: { id: true } });
    if (!video) return res.status(404).json({ error: { code: "NOT_FOUND", message: "Video topilmadi." } });
    await prisma.favorite.upsert({ where: { telegramId_videoId: { telegramId: String(req.telegramUser!.id), videoId: video.id } }, create: { telegramId: String(req.telegramUser!.id), videoId: video.id }, update: {} });
    res.status(204).end();
  } catch (error) { next(error); }
});
app.delete("/api/me/favorites/:videoId", requireTelegram, async (req, res, next) => {
  try {
    await prisma.favorite.deleteMany({ where: { telegramId: String(req.telegramUser!.id), videoId: req.params.videoId } });
    res.status(204).end();
  } catch (error) { next(error); }
});
app.use((error: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error("API error", error);
  res.status(500).json({ error: { code: "INTERNAL_ERROR", message: "Ichki server xatosi." } });
});
const server = app.listen(port, () => console.log("Video Hub API listening on", port));
async function shutdown() { server.close(); await prisma.$disconnect(); }
process.on("SIGINT", shutdown); process.on("SIGTERM", shutdown);
