import "dotenv/config";
import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";
import { handleSendOtp, handleVerifyOtp } from "./api/auth/_otp.ts";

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

async function startServer() {
  const app = express();
  app.set("trust proxy", true);
  app.use(express.json({ limit: "1mb" }));

  app.post("/api/auth/send-otp", async (req, res) => {
    await handleSendOtp(req, res);
  });

  app.post("/api/auth/verify-otp", async (req, res) => {
    await handleVerifyOtp(req, res);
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
