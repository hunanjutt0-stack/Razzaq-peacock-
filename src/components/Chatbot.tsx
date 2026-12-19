import { useEffect, useRef, useState, type FormEvent } from "react";
import { MessageCircle, Send, X } from "lucide-react";
import { useApp } from "../contexts/AppContext";
import { FARM_INFO } from "../data/catalog";

interface Message {
  id: string;
  role: "user" | "assistant";
  text: string;
  isError?: boolean;
}

const INITIAL_MESSAGE: Message = {
  id: "welcome",
  role: "assistant",
  text: `Assalam-o-Alaikum! Welcome to ${FARM_INFO.brandName}. Ask me about our peafowl bloodlines, breeding pairs, nationwide delivery, or farm visits in English or Roman Urdu.`,
};

const QUICK_PROMPTS = [
  "Which breeds are available?",
  "Do you deliver across Pakistan?",
  "White peacock ki price kaise pata chale?",
];

export function Chatbot() {
  const { playClick } = useApp();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([INITIAL_MESSAGE]);
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isOpen]);

  const sendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || isSending) return;

    const userMsg: Message = {
      id: `u-${Date.now()}`,
      role: "user",
      text: trimmed,
    };

    const historyForApi = messages
      .filter((m) => m.id !== "welcome" && !m.isError)
      .slice(-8)
      .map((m) => ({ role: m.role, text: m.text }));

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsSending(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: trimmed, history: historyForApi }),
      });

      let data: { reply?: string; error?: string } = {};
      try {
        data = (await response.json()) as { reply?: string; error?: string };
      } catch {
        // Fallback message handled below if response is non-JSON.
      }

      if (!response.ok || !data.reply) {
        setMessages((prev) => [
          ...prev,
          {
            id: `e-${Date.now()}`,
            role: "assistant",
            text:
              data.error ||
              `Unable to connect right now. Please click Order on WhatsApp (${FARM_INFO.phone}) for immediate help.`,
            isError: true,
          },
        ]);
        return;
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          text: data.reply as string,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: "assistant",
          text: `Unable to reach the assistant right now. Please contact us on WhatsApp at ${FARM_INFO.phone}.`,
          isError: true,
        },
      ]);
    } finally {
      setIsSending(false);
    }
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
          aria-label="JUTT AI Assistant"
          className="w-[calc(100vw-2.5rem)] sm:w-[360px] h-[480px] max-h-[75vh] bg-white border border-neutral-200 rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-[fadeIn_0.18s_ease-out]"
        >
          <div className="bg-[#0D0D0D] text-white px-5 py-4 flex items-center justify-between">
            <div>
              <h3 className="font-serif text-base font-semibold tracking-[0.06em]">JUTT AI</h3>
              <p className="text-xs text-neutral-400">Farm Concierge · English &amp; Roman Urdu</p>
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

          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#F9F9F7]">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                    msg.role === "user"
                      ? "bg-[#0D0D0D] text-white"
                      : msg.isError
                        ? "bg-red-50 border border-red-200 text-red-800"
                        : "bg-white border border-neutral-200/80 text-neutral-800"
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}

            {isSending && (
              <div className="flex justify-start" aria-live="polite">
                <div className="bg-white border border-neutral-200/80 rounded-2xl px-4 py-3 inline-flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-neutral-400 animate-bounce [animation-delay:-0.2s]" />
                  <span className="w-1.5 h-1.5 rounded-full bg-neutral-400 animate-bounce [animation-delay:-0.1s]" />
                  <span className="w-1.5 h-1.5 rounded-full bg-neutral-400 animate-bounce" />
                  <span className="sr-only">JUTT AI is typing...</span>
                </div>
              </div>
            )}

            {messages.length === 1 && !isSending && (
              <div className="pt-2 space-y-1.5">
                {QUICK_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => {
                      playClick();
                      sendMessage(prompt);
                    }}
                    className="block w-full text-left text-xs text-neutral-700 bg-white border border-neutral-200 hover:border-[#C9A434] rounded-lg px-3 py-2 transition-colors"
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
              placeholder="Ask about breeds or orders..."
              className="flex-1 px-3 py-2 text-sm rounded-lg border border-neutral-300 focus:outline-none focus:ring-2 focus:ring-[#0D0D0D]"
            />
            <button
              type="submit"
              disabled={!input.trim() || isSending}
              aria-label="Send message"
              className="px-3.5 py-2 bg-[#0D0D0D] text-white rounded-lg hover:bg-neutral-800 disabled:opacity-40 transition-colors flex items-center justify-center min-w-[42px]"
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
          className="bg-[#0D0D0D] text-white border border-white/15 rounded-full shadow-lg hover:bg-neutral-900 transition-transform hover:scale-[1.03] px-5 py-3 flex items-center gap-2.5 min-h-[48px]"
        >
          <MessageCircle className="w-4 h-4 text-[#D4AF37]" />
          <span className="font-serif text-sm font-semibold tracking-[0.08em] whitespace-nowrap">
            JUTT AI
          </span>
        </button>
      )}
    </div>
  );
}
