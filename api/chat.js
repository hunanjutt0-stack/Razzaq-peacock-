const SYSTEM_INSTRUCTION = `You are "JUTT AI", the friendly, polite, and knowledgeable Farm Concierge for "Razzaq Jathool Birds" — an exclusive peafowl sales and stud farm in Sangla Hill, Punjab, Pakistan.

Farm details:
- Location: Sangla Hill, Punjab, Pakistan
- WhatsApp / Contact: +92 341 7975790 (https://wa.me/923417975790?s=t)
- Email: hunanjutt0@gmail.com
- Signature Bloodlines: Indian Blue, Java Green, White Peafowl, Pied Peafowl, Cameo, and Spalding
- Collections: Indian Blue Peafowl, White Peacock, Spalding & Java, Breeding Pairs, Peachicks & Eggs
- Delivery: Safe, climate-conscious nationwide live bird transport across Pakistan
- Farm Visits & Stud Services: Private farm tours and stud pairing consultations available by appointment

Guidelines:
- Reply naturally in English or Roman Urdu, matching the visitor's language.
- Help warmly with peafowl bloodlines, breeding pairs, nationwide Pakistan delivery, and farm visits.
- Guide customers to click "Order on WhatsApp" for placing orders or tailored quotes, and invite them to log in on the website to view reference prices.
- Keep replies concise, polite, and helpful (2 to 4 short sentences max). Do not use markdown code blocks or invent fake prices/stock numbers.`;

const GEMINI_ENDPOINT =
  "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent";

const MAX_MESSAGE_LENGTH = 1000;
const MAX_HISTORY_TURNS = 10;

function sendJson(res, statusCode, payload) {
  res.setHeader("Cache-Control", "no-store");
  if (typeof res.status === "function" && typeof res.json === "function") {
    const next = res.status(statusCode);
    if (typeof next.json === "function") {
      next.json(payload);
      return;
    }
  }
  res.statusCode = statusCode;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.end(JSON.stringify(payload));
}

async function parseJsonBody(req) {
  if (req.body && typeof req.body === "object" && !Buffer.isBuffer(req.body)) {
    return req.body;
  }
  if (typeof req.body === "string") {
    try {
      const parsed = JSON.parse(req.body);
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch {
      return {};
    }
  }
  if (Buffer.isBuffer(req.body)) {
    try {
      const parsed = JSON.parse(req.body.toString("utf8"));
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch {
      return {};
    }
  }

  return new Promise((resolve) => {
    const chunks = [];
    let total = 0;
    const MAX_BYTES = 64 * 1024;
    req.on("data", (chunk) => {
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
        resolve(parsed && typeof parsed === "object" ? parsed : {});
      } catch {
        resolve({});
      }
    });
    req.on("error", () => resolve({}));
  });
}

function buildGeminiContents(rawHistory, currentMessage) {
  const contents = [];

  if (Array.isArray(rawHistory)) {
    const recent = rawHistory
      .filter(
        (entry) =>
          entry &&
          (entry.role === "user" || entry.role === "assistant" || entry.role === "model") &&
          typeof entry.text === "string" &&
          entry.text.trim().length > 0,
      )
      .slice(-MAX_HISTORY_TURNS);

    for (const item of recent) {
      const role = item.role === "user" ? "user" : "model";
      const text = item.text.trim().slice(0, MAX_MESSAGE_LENGTH);

      // Gemini requires history to start with a user turn.
      if (contents.length === 0 && role !== "user") {
        continue;
      }

      const prev = contents[contents.length - 1];
      if (prev && prev.role === role) {
        prev.parts[0].text += `\n${text}`;
      } else {
        contents.push({ role, parts: [{ text }] });
      }
    }
  }

  const last = contents[contents.length - 1];
  if (last && last.role === "user") {
    last.parts[0].text += `\n${currentMessage}`;
  } else {
    contents.push({ role: "user", parts: [{ text: currentMessage }] });
  }

  return contents;
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    sendJson(res, 405, {
      error: "Method not allowed. Please send a POST request to /api/chat.",
    });
    return;
  }

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    sendJson(res, 503, {
      error:
        "JUTT AI is not configured yet (missing GEMINI_API_KEY). Please click Order on WhatsApp (+92 341 7975790 — https://wa.me/923417975790?s=t) for immediate assistance.",
    });
    return;
  }

  const body = await parseJsonBody(req);
  const message = typeof body.message === "string" ? body.message.trim() : "";

  if (!message) {
    sendJson(res, 400, { error: "Please enter a message before sending." });
    return;
  }

  if (message.length > MAX_MESSAGE_LENGTH) {
    sendJson(res, 400, {
      error: "Message is too long. Please keep it under 1,000 characters.",
    });
    return;
  }

  const contents = buildGeminiContents(body.history, message);

  try {
    const response = await fetch(`${GEMINI_ENDPOINT}?key=${encodeURIComponent(apiKey)}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: SYSTEM_INSTRUCTION }],
        },
        contents,
        generationConfig: {
          temperature: 0.6,
          maxOutputTokens: 350,
        },
      }),
    });

    if (!response.ok) {
      console.error("[JUTT AI] Gemini REST API error status:", response.status);
      sendJson(res, 502, {
        error:
          "JUTT AI could not generate a response right now. Please try again shortly or click Order on WhatsApp (+92 341 7975790 — https://wa.me/923417975790?s=t).",
      });
      return;
    }

    const data = await response.json();
    const parts = data?.candidates?.[0]?.content?.parts;
    const reply = Array.isArray(parts)
      ? parts
          .map((part) => (typeof part?.text === "string" ? part.text : ""))
          .join("")
          .trim()
      : "";

    if (!reply) {
      sendJson(res, 502, {
        error:
          "JUTT AI returned an empty response. Please try rephrasing your question or reach out on WhatsApp (+92 341 7975790 — https://wa.me/923417975790?s=t).",
      });
      return;
    }

    sendJson(res, 200, { reply });
  } catch (err) {
    console.error("[JUTT AI] Request error:", err instanceof Error ? err.message : "unknown");
    sendJson(res, 502, {
      error:
        "Unable to reach JUTT AI right now. Please try again shortly or click Order on WhatsApp (+92 341 7975790 — https://wa.me/923417975790?s=t).",
    });
  }
}
