import crypto from "crypto";
import type { IncomingMessage, ServerResponse } from "http";

export interface ApiRequest extends IncomingMessage {
  body?: unknown;
  ip?: string;
}

export interface ApiResponse extends ServerResponse {
  status?: (code: number) => ApiResponse;
  json?: (body: unknown) => void;
}

interface ChallengePayload {
  email: string;
  name: string;
  nonce: string;
  salt: string;
  otpHash: string;
  expiresAt: number;
  lastSentAt: number;
  attempts: number;
}

interface MemoryOtpEntry {
  nonce: string;
  hash: string;
  salt: string;
  expiresAt: number;
  lastSentAt: number;
  attempts: number;
  name: string;
}

const OTP_TTL_MS = 10 * 60 * 1000; // 10 minutes
const OTP_RESEND_COOLDOWN_MS = 60 * 1000; // 60 seconds
const OTP_MAX_ATTEMPTS = 5;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const RATE_WINDOW_MS = 15 * 60 * 1000;
const SEND_RATE_LIMIT_PER_IP = 10;
const VERIFY_RATE_LIMIT_PER_IP = 25;

// Attach maps to globalThis so warm serverless instances reuse cooldown/attempt/replay state.
const g = globalThis as typeof globalThis & {
  __rjbOtpByEmail?: Map<string, MemoryOtpEntry>;
  __rjbOtpCooldown?: Map<string, number>;
  __rjbOtpAttempts?: Map<string, number>;
  __rjbOtpConsumed?: Map<string, number>;
  __rjbOtpSendIp?: Map<string, number[]>;
  __rjbOtpVerifyIp?: Map<string, number[]>;
};

const otpByEmail = (g.__rjbOtpByEmail ??= new Map<string, MemoryOtpEntry>());
const cooldownByEmail = (g.__rjbOtpCooldown ??= new Map<string, number>());
const attemptsByNonce = (g.__rjbOtpAttempts ??= new Map<string, number>());
const consumedNonces = (g.__rjbOtpConsumed ??= new Map<string, number>());
const sendIpBuckets = (g.__rjbOtpSendIp ??= new Map<string, number[]>());
const verifyIpBuckets = (g.__rjbOtpVerifyIp ??= new Map<string, number[]>());

function pruneExpired() {
  const now = Date.now();
  for (const [email, entry] of otpByEmail.entries()) {
    if (now > entry.expiresAt) otpByEmail.delete(email);
  }
  for (const [email, sentAt] of cooldownByEmail.entries()) {
    if (now - sentAt >= OTP_RESEND_COOLDOWN_MS) cooldownByEmail.delete(email);
  }
  for (const [nonce, expiresAt] of consumedNonces.entries()) {
    if (now > expiresAt) {
      consumedNonces.delete(nonce);
      attemptsByNonce.delete(nonce);
    }
  }
  if (attemptsByNonce.size > 5000) {
    attemptsByNonce.clear();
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

function getOtpHashSecret(): string | null {
  const configured = process.env.OTP_HASH_SECRET?.trim() || "";
  return configured || null;
}

function getMissingEnvVars(): string[] {
  const missing: string[] = [];
  if (!process.env.RESEND_API_KEY?.trim()) missing.push("RESEND_API_KEY");
  if (!process.env.OTP_FROM_EMAIL?.trim()) missing.push("OTP_FROM_EMAIL");
  if (!getOtpHashSecret()) missing.push("OTP_HASH_SECRET");
  return missing;
}

function hashOtpCode(
  email: string,
  nonce: string,
  salt: string,
  code: string,
  secret: string,
): string {
  return crypto
    .createHmac("sha256", secret)
    .update(`${email}:${nonce}:${salt}:${code}`)
    .digest("hex");
}

function signChallenge(payload: ChallengePayload, secret: string): string {
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = crypto.createHmac("sha256", secret).update(encoded).digest("base64url");
  return `${encoded}.${sig}`;
}

function parseSignedChallenge(token: string, secret: string): ChallengePayload | null {
  if (!token || typeof token !== "string") return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  if (!encoded || !sig) return null;

  const expectedSig = crypto.createHmac("sha256", secret).update(encoded).digest("base64url");
  const sigBuf = Buffer.from(sig, "utf8");
  const expBuf = Buffer.from(expectedSig, "utf8");
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8")) as Partial<ChallengePayload>;
    if (
      typeof parsed.email !== "string" ||
      typeof parsed.nonce !== "string" ||
      typeof parsed.salt !== "string" ||
      typeof parsed.otpHash !== "string" ||
      typeof parsed.expiresAt !== "number" ||
      typeof parsed.lastSentAt !== "number" ||
      typeof parsed.attempts !== "number"
    ) {
      return null;
    }
    return {
      email: parsed.email,
      name: typeof parsed.name === "string" ? parsed.name : "",
      nonce: parsed.nonce,
      salt: parsed.salt,
      otpHash: parsed.otpHash,
      expiresAt: parsed.expiresAt,
      lastSentAt: parsed.lastSentAt,
      attempts: parsed.attempts,
    };
  } catch {
    return null;
  }
}

function timingSafeHexEqual(aHex: string, bHex: string): boolean {
  if (!/^[a-f0-9]+$/i.test(aHex) || !/^[a-f0-9]+$/i.test(bHex)) return false;
  const aBuf = Buffer.from(aHex, "hex");
  const bBuf = Buffer.from(bHex, "hex");
  return aBuf.length === bBuf.length && crypto.timingSafeEqual(aBuf, bBuf);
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

function getClientIp(req: ApiRequest): string {
  const xff = req.headers["x-forwarded-for"];
  if (typeof xff === "string" && xff.trim()) {
    return xff.split(",")[0].trim();
  }
  if (Array.isArray(xff) && xff[0]) {
    return xff[0].split(",")[0].trim();
  }
  return req.ip || req.socket?.remoteAddress || "unknown";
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

export function sendJson(res: ApiResponse, statusCode: number, body: Record<string, unknown>): void {
  res.setHeader("Cache-Control", "no-store");
  if (typeof res.status === "function" && typeof res.json === "function") {
    const next = res.status(statusCode);
    if (typeof next.json === "function") {
      next.json(body);
      return;
    }
  }
  res.statusCode = statusCode;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.end(JSON.stringify(body));
}

export async function parseJsonBody(req: ApiRequest): Promise<Record<string, unknown>> {
  if (req.body && typeof req.body === "object" && !Buffer.isBuffer(req.body)) {
    return req.body as Record<string, unknown>;
  }
  if (typeof req.body === "string") {
    try {
      const parsed = JSON.parse(req.body);
      return parsed && typeof parsed === "object" ? (parsed as Record<string, unknown>) : {};
    } catch {
      return {};
    }
  }
  if (Buffer.isBuffer(req.body)) {
    try {
      const parsed = JSON.parse(req.body.toString("utf8"));
      return parsed && typeof parsed === "object" ? (parsed as Record<string, unknown>) : {};
    } catch {
      return {};
    }
  }

  return new Promise((resolve) => {
    const chunks: Buffer[] = [];
    let total = 0;
    const MAX_BYTES = 32 * 1024;
    req.on("data", (chunk: Buffer | string) => {
      const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
      total += buf.length;
      if (total <= MAX_BYTES) chunks.push(buf);
    });
    req.on("end", () => {
      if (chunks.length === 0) {
        resolve({});
        return;
      }
      try {
        const parsed = JSON.parse(Buffer.concat(chunks).toString("utf8"));
        resolve(parsed && typeof parsed === "object" ? (parsed as Record<string, unknown>) : {});
      } catch {
        resolve({});
      }
    });
    req.on("error", () => resolve({}));
  });
}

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
        "Email OTP service is not configured (missing RESEND_API_KEY or OTP_FROM_EMAIL). Please use Continue with Google or set the required server environment variables.",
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

export async function handleSendOtp(req: ApiRequest, res: ApiResponse): Promise<void> {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    sendJson(res, 405, { code: "otp/method-not-allowed", error: "Method not allowed. Use POST." });
    return;
  }

  pruneExpired();

  const clientIp = getClientIp(req);
  if (!checkRateLimit(sendIpBuckets, clientIp, SEND_RATE_LIMIT_PER_IP)) {
    sendJson(res, 429, {
      code: "otp/rate-limited",
      error: "Too many OTP requests from this network. Please wait a few minutes and try again.",
    });
    return;
  }

  const body = await parseJsonBody(req);
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const name = sanitizeDisplayName(body.name);

  if (!name || name.length < 2) {
    sendJson(res, 400, {
      code: "validation/invalid-name",
      error: "Please enter your full name.",
    });
    return;
  }

  if (!email || email.length > 254 || !EMAIL_REGEX.test(email)) {
    sendJson(res, 400, {
      code: "validation/invalid-email",
      error: "Please enter a valid email address.",
    });
    return;
  }

  const missing = getMissingEnvVars();
  if (missing.length > 0) {
    sendJson(res, 503, {
      code: "otp/not-configured",
      missing,
      error: `Email OTP service is not configured yet. Please set fresh server environment variables: ${missing.join(", ")}. You can continue using Google Sign-In meanwhile.`,
    });
    return;
  }

  const secret = getOtpHashSecret()!;
  const now = Date.now();
  const lastSentAt = cooldownByEmail.get(email) ?? otpByEmail.get(email)?.lastSentAt ?? 0;

  if (lastSentAt && now - lastSentAt < OTP_RESEND_COOLDOWN_MS) {
    const retryAfterSeconds = Math.ceil((OTP_RESEND_COOLDOWN_MS - (now - lastSentAt)) / 1000);
    sendJson(res, 429, {
      code: "otp/cooldown",
      retryAfterSeconds,
      error: `Please wait ${retryAfterSeconds}s before requesting a new verification code.`,
    });
    return;
  }

  const otp = crypto.randomInt(100000, 1000000).toString();
  const nonce = crypto.randomBytes(16).toString("hex");
  const salt = crypto.randomBytes(16).toString("hex");
  const otpHash = hashOtpCode(email, nonce, salt, otp, secret);

  const delivery = await sendOtpEmailViaResend({ to: email, name, otp });
  if (!delivery.ok) {
    sendJson(res, delivery.status, { code: delivery.code, error: delivery.error });
    return;
  }

  const expiresAt = now + OTP_TTL_MS;
  cooldownByEmail.set(email, now);
  attemptsByNonce.set(nonce, 0);
  otpByEmail.set(email, {
    nonce,
    hash: otpHash,
    salt,
    expiresAt,
    lastSentAt: now,
    attempts: 0,
    name,
  });

  const challenge = signChallenge(
    {
      email,
      name,
      nonce,
      salt,
      otpHash,
      expiresAt,
      lastSentAt: now,
      attempts: 0,
    },
    secret,
  );

  sendJson(res, 200, {
    ok: true,
    challenge,
    expiresInSeconds: Math.floor(OTP_TTL_MS / 1000),
    cooldownSeconds: Math.floor(OTP_RESEND_COOLDOWN_MS / 1000),
  });
}

export async function handleVerifyOtp(req: ApiRequest, res: ApiResponse): Promise<void> {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    sendJson(res, 405, { code: "otp/method-not-allowed", error: "Method not allowed. Use POST." });
    return;
  }

  pruneExpired();

  const secret = getOtpHashSecret();
  if (!secret) {
    sendJson(res, 503, {
      code: "otp/not-configured",
      missing: ["OTP_HASH_SECRET"],
      error:
        "Email OTP service is not configured yet. Please set a fresh OTP_HASH_SECRET in your server environment variables. You can continue using Google Sign-In meanwhile.",
    });
    return;
  }

  const clientIp = getClientIp(req);
  if (!checkRateLimit(verifyIpBuckets, clientIp, VERIFY_RATE_LIMIT_PER_IP)) {
    sendJson(res, 429, {
      code: "otp/rate-limited",
      error: "Too many verification attempts. Please wait a few minutes and try again.",
    });
    return;
  }

  const body = await parseJsonBody(req);
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const otp = typeof body.otp === "string" ? body.otp.trim() : "";
  const rawChallenge = typeof body.challenge === "string" ? body.challenge.trim() : "";

  if (!email || !EMAIL_REGEX.test(email)) {
    sendJson(res, 400, {
      code: "validation/invalid-email",
      error: "Please enter a valid email address.",
    });
    return;
  }

  if (!/^\d{6}$/.test(otp)) {
    sendJson(res, 400, {
      code: "otp/invalid-format",
      error: "Please enter the 6-digit verification code sent to your email.",
    });
    return;
  }

  let active: ChallengePayload | null = null;
  if (rawChallenge) {
    const parsed = parseSignedChallenge(rawChallenge, secret);
    if (!parsed || parsed.email !== email) {
      sendJson(res, 400, {
        code: "otp/invalid-challenge",
        error: "Verification session is invalid or tampered. Please request a new code.",
      });
      return;
    }
    active = parsed;
  } else {
    const mem = otpByEmail.get(email);
    if (mem) {
      active = {
        email,
        name: mem.name,
        nonce: mem.nonce,
        salt: mem.salt,
        otpHash: mem.hash,
        expiresAt: mem.expiresAt,
        lastSentAt: mem.lastSentAt,
        attempts: mem.attempts,
      };
    }
  }

  if (!active) {
    sendJson(res, 400, {
      code: "otp/not-found",
      error: "No active verification code found for this email. Please request a new code.",
    });
    return;
  }

  const now = Date.now();
  if (consumedNonces.has(active.nonce)) {
    sendJson(res, 400, {
      code: "otp/already-used",
      error: "This verification code has already been used. Please request a new code.",
    });
    return;
  }

  if (now > active.expiresAt) {
    otpByEmail.delete(email);
    sendJson(res, 400, {
      code: "otp/expired",
      error: "This verification code has expired. Please request a new code.",
    });
    return;
  }

  const trackedAttempts = Math.max(active.attempts, attemptsByNonce.get(active.nonce) ?? 0);
  if (trackedAttempts >= OTP_MAX_ATTEMPTS) {
    otpByEmail.delete(email);
    consumedNonces.set(active.nonce, active.expiresAt);
    sendJson(res, 429, {
      code: "otp/max-attempts",
      error: "Maximum verification attempts reached (5/5). Please request a new code.",
    });
    return;
  }

  const candidateHash = hashOtpCode(email, active.nonce, active.salt, otp, secret);
  const isMatch = timingSafeHexEqual(active.otpHash, candidateHash);

  if (!isMatch) {
    const nextAttempts = trackedAttempts + 1;
    attemptsByNonce.set(active.nonce, nextAttempts);
    const remaining = OTP_MAX_ATTEMPTS - nextAttempts;

    if (remaining <= 0) {
      otpByEmail.delete(email);
      consumedNonces.set(active.nonce, active.expiresAt);
      sendJson(res, 429, {
        code: "otp/max-attempts",
        error: "Maximum verification attempts reached (5/5). Please request a new code.",
      });
      return;
    }

    const mem = otpByEmail.get(email);
    if (mem && mem.nonce === active.nonce) {
      mem.attempts = nextAttempts;
      otpByEmail.set(email, mem);
    }

    const updatedChallenge = signChallenge({ ...active, attempts: nextAttempts }, secret);
    sendJson(res, 400, {
      code: "otp/invalid-code",
      remainingAttempts: remaining,
      challenge: updatedChallenge,
      error: `Incorrect verification code. ${remaining} attempt${remaining === 1 ? "" : "s"} remaining.`,
    });
    return;
  }

  // Single-use: consume OTP immediately after verification.
  otpByEmail.delete(email);
  consumedNonces.set(active.nonce, active.expiresAt);
  attemptsByNonce.delete(active.nonce);

  const issuedAt = now;
  const verificationToken = crypto
    .createHmac("sha256", secret)
    .update(`${email}:${active.nonce}:${issuedAt}`)
    .digest("hex");

  sendJson(res, 200, {
    verified: true,
    email,
    verificationToken,
    verifiedAt: issuedAt,
  });
}
