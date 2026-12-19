import "dotenv/config";
import crypto from "crypto";
import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === "production";

const FARM_SYSTEM_INSTRUCTION = `You are "JUTT AI", a polite, knowledgeable, and refined concierge assistant for "Razzaq Jathool Birds", an exclusive peacock sales and stud farm in Sangla Hill, Punjab, Pakistan, managed by Hunan Jutt.

Farm details:
- Contact / WhatsApp: +92 3494018422
- Email: hunanjutt0@gmail.com
- Location: Sangla Hill, Punjab, Pakistan
- Signature Bloodlines: Indian Blue, Java Green, White Peafowl, Pied Peafowl, Cameo, Spalding
- Collections: Indian Blue Peafowl, White Peacock, Spalding & Java, Breeding Pairs, Peachicks & Eggs
- VIP Memberships: VIP Monthly (299 PKR / mo) and VIP Yearly (2,499 PKR / yr) via EasyPaisa (03456290018, Razzaq Ullah)
- Pricing: Exact bird pricing is shared after logging in on the website or directly on WhatsApp for tailored quotes and negotiation.
- Delivery: Safe, climate-conscious live bird transport across Pakistan.

Tone and rules:
- Be courteous, warm, and concise (2 to 4 short sentences max).
- Communicate fluently in English or Roman Urdu, matching the visitor's language.
- Do not use markdown code blocks or fake status codes.
- When visitors ask about ordering or exact bird prices, invite them to sign in on the site or reach out directly on WhatsApp (+92 3494018422).`;

interface ChatMessageInput {
  role: "user" | "assistant";
  text: string;
}

const ai = process.env.GEMINI_API_KEY
  ? new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: { headers: { "User-Agent": "aistudio-build" } },
    })
  : null;

// ---------- Email OTP Configuration & Store ----------
const OTP_SECRET = process.env.OTP_SECRET || crypto.randomBytes(32).toString("hex");
const OTP_TTL_MS = 10 * 60 * 1000; // 10 minutes
const OTP_RESEND_COOLDOWN_MS = 60 * 1000; // 60 seconds
const OTP_MAX_ATTEMPTS = 5;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const RATE_WINDOW_MS = 15 * 60 * 1000;
const SEND_RATE_LIMIT_PER_IP = 10;
const VERIFY_RATE_LIMIT_PER_IP = 25;

interface OtpEntry {
  hash: string;
  salt: string;
  expiresAt: number;
  lastSentAt: number;
  attempts: number;
  name: string;
}

const otpStore = new Map<string, OtpEntry>();
const sendIpBuckets = new Map<string, number[]>();
const verifyIpBuckets = new Map<string, number[]>();

function hashOtpCode(email: string, salt: string, code: string): string {
  return crypto.createHmac("sha256", OTP_SECRET).update(`${email}:${salt}:${code}`).digest("hex");
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function sanitizeDisplayName(raw: unknown): string {
  if (typeof raw !== "string") return "";
  return raw.replace(/[\r\n\t]+/g, " ").trim().slice(0, 80);
}

function checkRateLimit(bucket: Map<string, number[]>, key: string, maxRequests: number): boolean {
  const now = Date.now();
  const timestamps = (bucket.get(key) || []).filter((ts) => now - ts < RATE_WINDOW_MS);
  if (timestamps.length >= maxRequests) {
    bucket.set(key, timestamps);
    return false;
  }
  timestamps.push(now);
  bucket.set(key, timestamps);
  return true;
}

function pruneExpiredOtpEntries() {
  const now = Date.now();
  for (const [email, entry] of otpStore.entries()) {
    if (now > entry.expiresAt) {
      otpStore.delete(email);
    }
  }
  for (const [ip, hits] of sendIpBuckets.entries()) {
    const active = hits.filter((ts) => now - ts < RATE_WINDOW_MS);
    if (active.length === 0) sendIpBuckets.delete(ip);
    else sendIpBuckets.set(ip, active);
  }
  for (const [ip, hits] of verifyIpBuckets.entries()) {
    const active = hits.filter((ts) => now - ts < RATE_WINDOW_MS);
    if (active.length === 0) verifyIpBuckets.delete(ip);
    else verifyIpBuckets.set(ip, active);
  }
}

setInterval(pruneExpiredOtpEntries, 5 * 60 * 1000).unref();

async function sendOtpEmailViaResend(params: {
  to: string;
  name: string;
  otp: string;
}): Promise<{ ok: true } | { ok: false; status: number; code: string; error: string }> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const fromEmail = process.env.OTP_FROM_EMAIL?.trim();

  if (!apiKey || !fromEmail) {
    return {
      ok: false,
      status: 503,
      code: "otp/not-configured",
      error:
        "Email OTP service is not configured on the server yet (missing RESEND_API_KEY or OTP_FROM_EMAIL). Please use Continue with Google or configure email delivery in server secrets.",
    };
  }

  const safeName = escapeHtml(params.name || "Member");
  const safeOtp = escapeHtml(params.otp);

  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif; background:#F9F9F7; padding:32px 16px; color:#0D0D0D;">
      <div style="max-width:460px; margin:0 auto; background:#FFFFFF; border:1px solid #E5E5E5; border-radius:16px; padding:32px;">
        <p style="font-size:12px; letter-spacing:0.12em; text-transform:uppercase; color:#8C6D14; margin:0 0 8px;">Razzaq Jathool Birds</p>
        <h1 style="font-family: Georgia, serif; font-size:24px; font-weight:600; margin:0 0 12px; color:#0D0D0D;">Verify Your Email</h1>
        <p style="font-size:14px; line-height:1.6; color:#525252; margin:0 0 24px;">
          Hello ${safeName}, use this 6-digit verification code to complete your account registration:
        </p>
        <div style="background:#0D0D0D; color:#FFFFFF; border-radius:12px; padding:18px; text-align:center; font-size:32px; font-weight:700; letter-spacing:0.28em; font-variant-numeric:tabular-nums;">
          ${safeOtp}
        </div>
        <p style="font-size:12px; line-height:1.6; color:#737373; margin:20px 0 0;">
          This code expires in 10 minutes and allows up to 5 verification attempts. If you did not request this code, you can safely ignore this email.
        </p>
      </div>
    </div>
  `;

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [params.to],
        subject: "Your Razzaq Jathool Birds Verification Code",
        html,
        text: `Hello ${params.name || "Member"}, your 6-digit Razzaq Jathool Birds verification code is ${params.otp}. It expires in 10 minutes.`,
      }),
    });

    if (!response.ok) {
      const details = await response.text().catch(() => "");
      console.error("[OTP] Resend delivery failed:", response.status, details);
      return {
        ok: false,
        status: 502,
        code: "otp/delivery-failed",
        error:
          "Could not deliver the OTP email right now. Please try again shortly or use Continue with Google.",
      };
    }

    return { ok: true };
  } catch (err) {
    console.error("[OTP] Resend network error:", err);
    return {
      ok: false,
      status: 502,
      code: "otp/network-error",
      error:
        "Email service could not be reached. Please try again shortly or use Continue with Google.",
    };
  }
}

async function startServer() {
  const app = express();
  app.set("trust proxy", true);
  app.use(express.json({ limit: "1mb" }));

  app.post("/api/auth/send-otp", async (req, res) => {
    const clientIp = req.ip || req.socket.remoteAddress || "unknown";
    if (!checkRateLimit(sendIpBuckets, clientIp, SEND_RATE_LIMIT_PER_IP)) {
      res.status(429).json({
        code: "otp/rate-limited",
        error: "Too many OTP requests from this network. Please wait a few minutes and try again.",
      });
      return;
    }

    const email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
    const name = sanitizeDisplayName(req.body?.name);

    if (!name || name.length < 2) {
      res.status(400).json({
        code: "validation/invalid-name",
        error: "Please enter your full name.",
      });
      return;
    }

    if (!email || email.length > 254 || !EMAIL_REGEX.test(email)) {
      res.status(400).json({
        code: "validation/invalid-email",
        error: "Please enter a valid email address.",
      });
      return;
    }

    // Fail fast with clear message when email env vars are not configured.
    if (!process.env.RESEND_API_KEY?.trim() || !process.env.OTP_FROM_EMAIL?.trim()) {
      res.status(503).json({
        code: "otp/not-configured",
        error:
          "Email OTP service is not configured on the server yet (missing RESEND_API_KEY or OTP_FROM_EMAIL). Please use Continue with Google or configure email delivery in server secrets.",
      });
      return;
    }

    const now = Date.now();
    const existing = otpStore.get(email);
    if (existing && now - existing.lastSentAt < OTP_RESEND_COOLDOWN_MS) {
      const retryAfterSeconds = Math.ceil(
        (OTP_RESEND_COOLDOWN_MS - (now - existing.lastSentAt)) / 1000,
      );
      res.status(429).json({
        code: "otp/cooldown",
        retryAfterSeconds,
        error: `Please wait ${retryAfterSeconds}s before requesting a new verification code.`,
      });
      return;
    }

    const otp = crypto.randomInt(100000, 1000000).toString();
    const salt = crypto.randomBytes(16).toString("hex");
    const hash = hashOtpCode(email, salt, otp);

    const delivery = await sendOtpEmailViaResend({ to: email, name, otp });
    if (!delivery.ok) {
      res.status(delivery.status).json({
        code: delivery.code,
        error: delivery.error,
      });
      return;
    }

    otpStore.set(email, {
      hash,
      salt,
      expiresAt: now + OTP_TTL_MS,
      lastSentAt: now,
      attempts: 0,
      name,
    });

    res.json({
      ok: true,
      expiresInSeconds: Math.floor(OTP_TTL_MS / 1000),
      cooldownSeconds: Math.floor(OTP_RESEND_COOLDOWN_MS / 1000),
    });
  });

  app.post("/api/auth/verify-otp", (req, res) => {
    const clientIp = req.ip || req.socket.remoteAddress || "unknown";
    if (!checkRateLimit(verifyIpBuckets, clientIp, VERIFY_RATE_LIMIT_PER_IP)) {
      res.status(429).json({
        code: "otp/rate-limited",
        error: "Too many verification attempts. Please wait a few minutes and try again.",
      });
      return;
    }

    const email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
    const otp = typeof req.body?.otp === "string" ? req.body.otp.trim() : "";

    if (!email || !EMAIL_REGEX.test(email)) {
      res.status(400).json({
        code: "validation/invalid-email",
        error: "Please enter a valid email address.",
      });
      return;
    }

    if (!/^\d{6}$/.test(otp)) {
      res.status(400).json({
        code: "otp/invalid-format",
        error: "Please enter the 6-digit verification code sent to your email.",
      });
      return;
    }

    const entry = otpStore.get(email);
    if (!entry) {
      res.status(400).json({
        code: "otp/not-found",
        error: "No active verification code found for this email. Please request a new code.",
      });
      return;
    }

    const now = Date.now();
    if (now > entry.expiresAt) {
      otpStore.delete(email);
      res.status(400).json({
        code: "otp/expired",
        error: "This verification code has expired. Please request a new code.",
      });
      return;
    }

    if (entry.attempts >= OTP_MAX_ATTEMPTS) {
      otpStore.delete(email);
      res.status(429).json({
        code: "otp/max-attempts",
        error: "Maximum verification attempts reached. Please request a new code.",
      });
      return;
    }

    const expectedBuf = Buffer.from(entry.hash, "hex");
    const candidateBuf = Buffer.from(hashOtpCode(email, entry.salt, otp), "hex");
    const isMatch =
      expectedBuf.length === candidateBuf.length &&
      crypto.timingSafeEqual(expectedBuf, candidateBuf);

    if (!isMatch) {
      entry.attempts += 1;
      const remaining = OTP_MAX_ATTEMPTS - entry.attempts;
      if (remaining <= 0) {
        otpStore.delete(email);
        res.status(429).json({
          code: "otp/max-attempts",
          error: "Maximum verification attempts reached (5/5). Please request a new code.",
        });
        return;
      }
      otpStore.set(email, entry);
      res.status(400).json({
        code: "otp/invalid-code",
        remainingAttempts: remaining,
        error: `Incorrect verification code. ${remaining} attempt${remaining === 1 ? "" : "s"} remaining.`,
      });
      return;
    }

    // Single-use: consume OTP immediately after verification.
    otpStore.delete(email);
    const issuedAt = now;
    const proofPayload = `${email}:${issuedAt}`;
    const verificationToken = crypto
      .createHmac("sha256", OTP_SECRET)
      .update(proofPayload)
      .digest("hex");

    res.json({
      verified: true,
      email,
      verificationToken,
      verifiedAt: issuedAt,
    });
  });

  app.post("/api/chat", async (req, res) => {
    const rawMessage = typeof req.body?.message === "string" ? req.body.message.trim() : "";
    const rawHistory = Array.isArray(req.body?.history) ? (req.body.history as ChatMessageInput[]) : [];

    if (!rawMessage) {
      res.status(400).json({ error: "Please enter a message before sending." });
      return;
    }

    if (rawMessage.length > 1000) {
      res.status(400).json({ error: "Message is too long. Please keep it under 1,000 characters." });
      return;
    }

    if (!ai) {
      res.status(503).json({
        error: "JUTT AI is not configured yet. Please check your GEMINI_API_KEY in Settings > Secrets, or contact us on WhatsApp at +92 3494018422.",
      });
      return;
    }

    try {
      const sanitizedHistory = rawHistory
        .filter(
          (entry): entry is ChatMessageInput =>
            Boolean(entry) &&
            (entry.role === "user" || entry.role === "assistant") &&
            typeof entry.text === "string" &&
            entry.text.trim().length > 0,
        )
        .slice(-10);

      const input =
        sanitizedHistory.length > 0
          ? [
              ...sanitizedHistory.map((item) =>
                item.role === "user"
                  ? {
                      type: "user_input" as const,
                      content: [{ type: "text" as const, text: item.text.trim() }],
                    }
                  : {
                      type: "model_output" as const,
                      content: [{ type: "text" as const, text: item.text.trim() }],
                    },
              ),
              {
                type: "user_input" as const,
                content: [{ type: "text" as const, text: rawMessage }],
              },
            ]
          : rawMessage;

      const interaction = await ai.interactions.create({
        model: "gemini-helium",
        input,
        system_instruction: FARM_SYSTEM_INSTRUCTION,
        generation_config: { thinking_level: "low" },
        store: false,
      });

      const reply = interaction.output_text?.trim();
      if (!reply) {
        res.status(502).json({
          error: "Unable to generate a response right now. Please try again or reach out on WhatsApp at +92 3494018422.",
        });
        return;
      }

      res.json({ reply });
    } catch (err: unknown) {
      console.error("JUTT AI chat error:", err);
      const status =
        typeof err === "object" && err !== null && "status" in err && typeof err.status === "number"
          ? err.status
          : 500;
      res.status(status >= 400 && status < 600 ? status : 500).json({
        error: "JUTT AI could not reach the service right now. Please try again shortly or message us on WhatsApp at +92 3494018422.",
      });
    }
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get("*", (_req, res) => {
        res.sendFile(path.join(distPath, "index.html"));
      });
    }
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Razzaq Jathool Birds server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
