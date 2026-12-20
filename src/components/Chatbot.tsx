import { useEffect, useRef, useState, type FormEvent } from "react";
import { MessageCircle, Send, X } from "lucide-react";
import { useApp } from "../contexts/AppContext";

interface Message {
  id: string;
  role: "user" | "assistant";
  text: string;
}

const REPLIES = {
  A: "Sangla Hill, Punjab, Pakistan. We deal exclusively in peacocks. Website: https://razzaq-peacock-bird.vercel.app",
  B: "Home delivery bus ke zriye hoti hai aur kiraya customer dega. Booking ke liye WhatsApp: +923494018422 / +923417975790",
  C: "Numbers: +923494018422, +923417975790. Gallery & VIP plans: https://razzaq-peacock-bird.vercel.app",
  D: "Home delivery hai bus ke zriye, kiraya customer dega. Details ke liye WhatsApp par rabta karein.",
  E: "Apni enquiry ke liye WhatsApp karein: +923494018422 ya +923417975790.",
  F: "Sangla Hill, Punjab, Pakistan — Razzaq Peacock Gallery (site identity: Razzaq Jathol Birds).",
  G: "Sanctuary Gallery yahan dekhein: https://razzaq-peacock-bird.vercel.app",
  H: "Assalam-o-Alaikum! Welcome to Razzaq Peacock Gallery. Reply 24/7 (10 se 20 min mein) milta hai.",
  I: "Only peacocks available. Location: Sangla Hill, Punjab, Pakistan. Site: https://razzaq-peacock-bird.vercel.app",
  J: "Main JUTT AI hoon — Razzaq Jathol Birds / Razzaq Peacock Gallery ka simple built-in assistant (no API).",
  K: "Alhamdulillah, sab set hai! Peacocks, price, delivery ya VIP plan ke baray mein poochein.",
  L: "Sangla Hill, Punjab, Pakistan.",
  M: "Commands: Hello/Hi, Price, Name, Number, Address, Location, Delivery, Timings, VIP, Website.",
  N: "Razzaq Peacock Gallery (Website identity: Razzaq Jathol Birds).",
  O: "Hamari service 24/7 hai, usi waqt 10 se 20 minutes mein reply milta hai. Order ke liye WhatsApp karein.",
  P: "WhatsApp par confirm karein: +923494018422 ya +923417975790.",
  Q: "Apna sawal likhein ya WhatsApp (+923494018422 / +923417975790) par confirm karein.",
  R: "24/7 active — usi waqt 10 se 20 minutes mein jawab mil jata hai.",
  S: "Wa Alaikum Assalam! Peacocks ya VIP details ke liye WhatsApp karein: +923494018422 / +923417975790.",
  T: "24/7, usi waqt 10 se 20 minutes mein reply.",
  U: "https://razzaq-peacock-bird.vercel.app",
  V: "VIP plan mein ads free aur more benefits milte hain. Details ke liye site ya WhatsApp check karein.",
  W: "+923494018422 aur +923417975790",
  X: "Bus delivery ka kiraya customer dega; VIP se ads free aur more options milte hain.",
  Y: "Ji bilkul! WhatsApp (+923494018422 / +923417975790) par details confirm kar lein.",
  Z: "Samajh nahi aaya. 'More' likhein ya WhatsApp (+923494018422 / +923417975790) par rabta karein.",
} as const;

type ReplyKey = keyof typeof REPLIES;

const INTENT_RULES: { key: ReplyKey; pattern: RegExp }[] = [
  // Multi-word / higher-specificity intents first
  { key: "K", pattern: /\b(kya\s*ha+l|kia\s*ha+l|kaise\s*(h|hai|hain|ho)|kese\s*(h|hai|hain|ho)|kesy\s*(h|hai|hain|ho)|how\s*are\s*you)\b/i },
  { key: "N", pattern: /\b(ap\s*ka\s*na+m|aap\s*ka\s*na+m|apka\s*na+m|aapka\s*na+m|your\s*name|brand\s*name|naam|name)\b/i },
  { key: "R", pattern: /\b(reply\s*time|response\s*time|kab\s*reply|kitni\s*der|jawab\s*kab|reply)\b/i },
  { key: "B", pattern: /\b(bus\s*deliver|booking|book\b|reserve|bus\s*cargo|bus\b)/i },
  { key: "S", pattern: /\b(ass?ala+m|salam|salaam|aoa|a\.?o\.?a|wslm|wa\s*alaikum)\b/i },
  { key: "J", pattern: /\b(jutt\s*ai|juttai|chatbot|assistant|who\s*are\s*you|tum\s*kon|aap\s*kon)\b/i },
  { key: "V", pattern: /\b(vip|ads?\s*free|ad[- ]?free|membership|plans?)\b/i },
  { key: "W", pattern: /\b(whatsapp|what's\s*app|wa\.me|phone|mobile|cell|number|num\b|nmbr|nambar|call)\b/i },
  { key: "P", pattern: /\b(price|prices|pricing|rate|rates|cost|qeemat|qimat|kimat|kitne|kitna|kitni|pkr|rupee|rs\b)\b/i },
  { key: "D", pattern: /\b(deliver|delivery|shipping|ship\b|cargo|home\s*deliver|bhej|kiraya|transport)\b/i },
  { key: "A", pattern: /\b(address|addres|adress|about|pata\b|office)\b/i },
  { key: "F", pattern: /\b(farm|sanctuary|aviary|breed|breeds|bloodline|peacock|peafowl|mor\b|morni)\b/i },
  { key: "G", pattern: /\b(gallery|photos?|pics?|pictures?|images?|tasveer|tasweer)\b/i },
  { key: "C", pattern: /\b(contact|catalog|catalogue|rabta|collections?)\b/i },
  { key: "E", pattern: /\b(enquir|inquir|pooch|maloom|detail|details)\b/i },
  { key: "L", pattern: /\b(location|loc\b|where|kahan|kidhar|jagah|city|sangla)\b/i },
  { key: "O", pattern: /\b(order|buy|purchase|khareed|kharid|lena\s*hai)\b/i },
  { key: "T", pattern: /\b(time|timings?|timing|hours?|open|24\/?7|waqt|kb\s*khul)\b/i },
  { key: "U", pattern: /\b(url|website|web\s*site|site|link|vercel)\b/i },
  { key: "M", pattern: /\b(menu|more|commands?|help|options?|list|cmd)\b/i },
  { key: "Q", pattern: /\b(questions?|sawal|sawalat|ask)\b/i },
  { key: "X", pattern: /\b(extra|aur\s*kya|benefits?|faida|fayda)\b/i },
  { key: "I", pattern: /\b(info|information)\b/i },
  { key: "H", pattern: /\b(hello|helo|hi|hii+|hey|hy|heyy+)\b/i },
  { key: "Y", pattern: /\b(yes|yeah|yep|yup|ji\b|jee\b|haan|han\b|ok\b|okay|bilkul|theek|thik)\b/i },
];

function getJuttAiReply(input: string): string {
  const normalized = input.trim().toLowerCase().replace(/\s+/g, " ");
  if (!normalized) return REPLIES.Z;

  // Support single-letter A–Z quick commands directly.
  if (/^[a-z]$/.test(normalized)) {
    const letter = normalized.toUpperCase() as ReplyKey;
    return REPLIES[letter];
  }

  for (const rule of INTENT_RULES) {
    if (rule.pattern.test(normalized)) {
      return REPLIES[rule.key];
    }
  }

  return REPLIES.Z;
}

export function Chatbot() {
  const { siteConfig, playClick } = useApp();
  const { juttAi, sections } = siteConfig;
  const isVisible = sections.enabled.juttAi && juttAi.enabled;

  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      role: "assistant",
      text: juttAi.welcomeMessage,
    },
  ]);
  const [input, setInput] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMessages((prev) =>
      prev.length > 0 && prev[0].id === "welcome"
        ? [{ ...prev[0], text: juttAi.welcomeMessage }, ...prev.slice(1)]
        : prev,
    );
  }, [juttAi.welcomeMessage]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isOpen]);

  if (!isVisible) return null;

  const sendMessage = (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed) return;

    const userMsg: Message = {
      id: `u-${Date.now()}`,
      role: "user",
      text: trimmed,
    };

    const botMsg: Message = {
      id: `a-${Date.now() + 1}`,
      role: "assistant",
      text: getJuttAiReply(trimmed),
    };

    setMessages((prev) => [...prev, userMsg, botMsg]);
    setInput("");
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {isOpen ? (
        <div
          role="dialog"
          aria-label={`${juttAi.botName} Assistant`}
          className="w-[calc(100vw-2.5rem)] sm:w-[360px] h-[480px] max-h-[75vh] bg-white border border-neutral-200 shadow-2xl flex flex-col overflow-hidden animate-[fadeIn_0.18s_ease-out]"
          style={{ borderRadius: "var(--radius)" }}
        >
          <div
            className="text-white px-5 py-4 flex items-center justify-between"
            style={{ backgroundColor: "var(--bg-primary)" }}
          >
            <div>
              <h3 className="font-serif text-base font-semibold tracking-[0.06em]">
                {juttAi.botName}
              </h3>
              <p className="text-xs text-neutral-300">{juttAi.subtitle}</p>
            </div>
            <button
              type="button"
              onClick={() => {
                playClick();
                setIsOpen(false);
              }}
              aria-label="Close chat"
              className="p-2 -mr-1 text-neutral-300 hover:text-white transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div
            className="flex-1 overflow-y-auto p-4 space-y-3"
            style={{ backgroundColor: "var(--surface)" }}
          >
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed break-words ${
                    msg.role === "user"
                      ? "text-white"
                      : "bg-white border border-neutral-200/80 text-neutral-800"
                  }`}
                  style={msg.role === "user" ? { backgroundColor: "var(--bg-primary)" } : undefined}
                >
                  {msg.text}
                </div>
              </div>
            ))}

            {messages.length === 1 && juttAi.quickReplies.length > 0 && (
              <div className="pt-2 space-y-1.5">
                {juttAi.quickReplies.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => {
                      playClick();
                      sendMessage(prompt);
                    }}
                    className="block w-full text-left text-xs text-neutral-700 bg-white border border-neutral-200 hover:border-neutral-400 px-3 py-2 transition-colors"
                    style={{ borderRadius: "var(--btn-radius)" }}
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            )}

            <div ref={bottomRef} />
          </div>

          <form onSubmit={handleSubmit} className="p-3 bg-white border-t border-neutral-200 flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about price, delivery, VIP..."
              className="flex-1 px-3 py-2 text-sm border border-neutral-300 focus:outline-none focus:ring-2 focus:ring-neutral-800"
              style={{ borderRadius: "var(--btn-radius)" }}
            />
            <button
              type="submit"
              disabled={!input.trim()}
              aria-label="Send message"
              className="px-3.5 py-2 text-white disabled:opacity-40 transition-opacity hover:opacity-90 flex items-center justify-center min-w-[42px]"
              style={{
                backgroundColor: "var(--bg-primary)",
                borderRadius: "var(--btn-radius)",
              }}
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => {
            playClick();
            setIsOpen(true);
          }}
          className="text-white border border-white/15 rounded-full shadow-lg transition-transform hover:scale-[1.03] px-5 py-3 flex items-center gap-2.5 min-h-[48px]"
          style={{ backgroundColor: "var(--bg-primary)" }}
        >
          <MessageCircle className="w-4 h-4" style={{ color: "var(--accent)" }} />
          <span className="font-serif text-sm font-semibold tracking-[0.08em] whitespace-nowrap">
            {juttAi.botName}
          </span>
        </button>
      )}
    </div>
  );
}
