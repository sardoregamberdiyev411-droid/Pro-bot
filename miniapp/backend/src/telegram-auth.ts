import { createHmac, timingSafeEqual } from "node:crypto";
import type { Request, Response, NextFunction } from "express";

export type TelegramUser = { id: number; first_name?: string; username?: string };
declare global {
  namespace Express { interface Request { telegramUser?: TelegramUser } }
}

function verifyInitData(initData: string, botToken: string, maxAgeSeconds: number): TelegramUser | null {
  const params = new URLSearchParams(initData);
  const receivedHash = params.get("hash");
  if (!receivedHash || !/^[a-f0-9]{64}$/i.test(receivedHash)) return null;
  params.delete("hash");
  const dataCheckString = [...params.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([key, value]) => key + "=" + value).join("\n");
  const secretKey = createHmac("sha256", "WebAppData").update(botToken).digest();
  const calculated = createHmac("sha256", secretKey).update(dataCheckString).digest();
  const received = Buffer.from(receivedHash, "hex");
  if (received.length !== calculated.length || !timingSafeEqual(received, calculated)) return null;
  const authDate = Number(params.get("auth_date"));
  const now = Math.floor(Date.now() / 1000);
  if (!Number.isFinite(authDate) || authDate > now + 60 || now - authDate > maxAgeSeconds) return null;
  try {
    const user = JSON.parse(params.get("user") || "null") as TelegramUser | null;
    return user && Number.isSafeInteger(user.id) && user.id > 0 ? user : null;
  } catch { return null; }
}

export function requireTelegram(req: Request, res: Response, next: NextFunction) {
  const token = process.env.BOT_TOKEN;
  const header = req.header("authorization") || "";
  const initData = header.startsWith("tma ") ? header.slice(4) : "";
  const maxAge = Number(process.env.TELEGRAM_INITDATA_MAX_AGE_SECONDS || 86400);
  if (!token || !initData) return res.status(401).json({ error: { code: "UNAUTHORIZED", message: "Telegram sessiyasi talab qilinadi." } });
  const user = verifyInitData(initData, token, maxAge);
  if (!user) return res.status(401).json({ error: { code: "INVALID_INIT_DATA", message: "Telegram ma’lumoti yaroqsiz yoki muddati tugagan." } });
  req.telegramUser = user;
  next();
}
