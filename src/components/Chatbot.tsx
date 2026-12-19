import { useEffect, useRef, useState, type FormEvent } from "react";
import { MessageCircle, Send, X } from "lucide-react";
import { useApp } from "../contexts/AppContext";
import { matchJuttAiFaq } from "../lib/applySiteTheme";

interface Message {
  id: string;
  role: "user" | "assistant";
  text: string;
  isError?: boolean;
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
  const [isSending, setIsSending] = useState(false);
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

    // Check configured English/Roman Urdu FAQ rules first for instant replies.
    const faqReply = matchJuttAiFaq(trimmed, juttAi.faqRules);
    if (faqReply) {
      setMessages((prev) => [
        ...prev,
        {
          id: `faq-${Date.now()}`,
          role: "assistant",
          text: faqReply,
        },
      ]);
      return;
    }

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
            text: data.error || juttAi.fallbackMessage,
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
          text: juttAi.fallbackMessage,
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
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                    msg.role === "user"
                      ? "text-white"
                      : msg.isError
                        ? "bg-red-50 border border-red-200 text-red-800"
                        : "bg-white border border-neutral-200/80 text-neutral-800"
                  }`}
                  style={msg.role === "user" ? { backgroundColor: "var(--bg-primary)" } : undefined}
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
                  <span className="sr-only">{juttAi.botName} is typing...</span>
                </div>
              </div>
            )}

            {messages.length === 1 && !isSending && juttAi.quickReplies.length > 0 && (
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
              placeholder="Ask about breeds or orders..."
              className="flex-1 px-3 py-2 text-sm border border-neutral-300 focus:outline-none focus:ring-2 focus:ring-neutral-800"
              style={{ borderRadius: "var(--btn-radius)" }}
            />
            <button
              type="submit"
              disabled={!input.trim() || isSending}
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
