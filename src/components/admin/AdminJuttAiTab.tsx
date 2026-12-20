import { useState } from "react";
import { Bot, Plus, Trash2 } from "lucide-react";
import { type JuttAiFaqRule, type SiteConfig } from "../../types/siteConfig";

interface AdminJuttAiTabProps {
  draft: SiteConfig;
  onChange: (next: SiteConfig) => void;
}

export function AdminJuttAiTab({ draft, onChange }: AdminJuttAiTabProps) {
  const { juttAi } = draft;
  const [newQuickReply, setNewQuickReply] = useState("");
  const [newKeywords, setNewKeywords] = useState("");
  const [newReplyEn, setNewReplyEn] = useState("");
  const [newReplyUr, setNewReplyUr] = useState("");

  const updateAi = (patch: Partial<SiteConfig["juttAi"]>) => {
    const nextAi = { ...juttAi, ...patch };
    onChange({
      ...draft,
      juttAi: nextAi,
      ...(typeof patch.enabled === "boolean"
        ? {
            sections: {
              ...draft.sections,
              enabled: { ...draft.sections.enabled, juttAi: patch.enabled },
            },
          }
        : {}),
    });
  };

  const addQuickReply = () => {
    const val = newQuickReply.trim().slice(0, 120);
    if (!val || juttAi.quickReplies.length >= 8) return;
    updateAi({ quickReplies: [...juttAi.quickReplies, val] });
    setNewQuickReply("");
  };

  const updateQuickReply = (idx: number, val: string) => {
    const next = [...juttAi.quickReplies];
    next[idx] = val.slice(0, 120);
    updateAi({ quickReplies: next });
  };

  const removeQuickReply = (idx: number) => {
    updateAi({ quickReplies: juttAi.quickReplies.filter((_, i) => i !== idx) });
  };

  const addFaqRule = () => {
    if (!newKeywords.trim() || (!newReplyEn.trim() && !newReplyUr.trim())) return;
    const rule: JuttAiFaqRule = {
      id: `faq-${Date.now()}`,
      keywords: newKeywords.trim().slice(0, 200),
      replyEn: newReplyEn.trim().slice(0, 600),
      replyUr: newReplyUr.trim().slice(0, 600),
    };
    updateAi({ faqRules: [...juttAi.faqRules, rule] });
    setNewKeywords("");
    setNewReplyEn("");
    setNewReplyUr("");
  };

  const updateFaqRule = (id: string, patch: Partial<JuttAiFaqRule>) => {
    updateAi({
      faqRules: juttAi.faqRules.map((r) => (r.id === id ? { ...r, ...patch } : r)),
    });
  };

  const removeFaqRule = (id: string) => {
    updateAi({ faqRules: juttAi.faqRules.filter((r) => r.id !== id) });
  };

  return (
    <div className="space-y-6">
      {/* Identity & Behavior */}
      <section className="bg-white border border-neutral-200 rounded-xl p-5 sm:p-6 space-y-5">
        <div className="flex items-center gap-2">
          <Bot className="w-4 h-4 text-[#C9A434]" />
          <h2 className="font-serif text-lg font-semibold text-[#0D0D0D]">
            JUTT AI Widget Settings
          </h2>
        </div>

        <label className="flex items-center justify-between gap-4 p-3.5 rounded-lg bg-[#F9F9F7] border border-neutral-200 cursor-pointer">
          <div>
            <p className="text-sm font-medium text-[#0D0D0D]">Enable JUTT AI Floating Widget</p>
            <p className="text-xs text-neutral-500">
              Synchronized with the Sections Manager toggle. No API keys are stored in Firestore.
            </p>
          </div>
          <input
            type="checkbox"
            checked={juttAi.enabled}
            onChange={(e) => updateAi({ enabled: e.target.checked })}
            className="w-4 h-4 accent-[#0D0D0D]"
          />
        </label>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-neutral-700">Bot Name</span>
            <input
              type="text"
              maxLength={40}
              value={juttAi.botName}
              onChange={(e) => updateAi({ botName: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-lg border border-neutral-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0D0D0D]"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-neutral-700">Subtitle</span>
            <input
              type="text"
              maxLength={80}
              value={juttAi.subtitle}
              onChange={(e) => updateAi({ subtitle: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-lg border border-neutral-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0D0D0D]"
            />
          </label>
        </div>

        <label className="block space-y-1.5">
          <span className="text-xs font-medium text-neutral-700">Welcome Message</span>
          <textarea
            rows={2}
            maxLength={400}
            value={juttAi.welcomeMessage}
            onChange={(e) => updateAi({ welcomeMessage: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-lg border border-neutral-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0D0D0D] resize-none"
          />
        </label>

        <label className="block space-y-1.5">
          <span className="text-xs font-medium text-neutral-700">Default Fallback Reply</span>
          <textarea
            rows={2}
            maxLength={300}
            value={juttAi.fallbackMessage}
            onChange={(e) => updateAi({ fallbackMessage: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-lg border border-neutral-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0D0D0D] resize-none"
          />
        </label>
      </section>

      {/* Quick Replies CRUD */}
      <section className="bg-white border border-neutral-200 rounded-xl p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-lg font-semibold text-[#0D0D0D]">Quick Reply Prompts</h2>
          <span className="text-xs text-neutral-500">{juttAi.quickReplies.length}/8</span>
        </div>

        <div className="space-y-2.5">
          {juttAi.quickReplies.map((prompt, idx) => (
            <div key={idx} className="flex items-center gap-2">
              <input
                type="text"
                value={prompt}
                onChange={(e) => updateQuickReply(idx, e.target.value)}
                className="flex-1 px-3 py-2 rounded-lg border border-neutral-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0D0D0D]"
              />
              <button
                type="button"
                onClick={() => removeQuickReply(idx)}
                aria-label="Delete quick reply"
                className="p-2.5 rounded-lg border border-neutral-200 text-red-600 hover:bg-red-50 transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>

        <div className="flex gap-2 pt-2">
          <input
            type="text"
            value={newQuickReply}
            onChange={(e) => setNewQuickReply(e.target.value)}
            placeholder="Add new quick reply prompt..."
            className="flex-1 px-3.5 py-2.5 rounded-lg border border-neutral-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0D0D0D]"
          />
          <button
            type="button"
            onClick={addQuickReply}
            disabled={!newQuickReply.trim() || juttAi.quickReplies.length >= 8}
            className="px-4 py-2.5 bg-[#0D0D0D] text-white text-xs font-semibold rounded-lg hover:bg-neutral-800 disabled:opacity-40 inline-flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" /> Add
          </button>
        </div>
      </section>

      {/* Instant FAQ Rules CRUD */}
      <section className="bg-white border border-neutral-200 rounded-xl p-5 sm:p-6 space-y-5">
        <div>
          <h2 className="font-serif text-lg font-semibold text-[#0D0D0D]">
            Instant FAQ Rules (English &amp; Roman Urdu)
          </h2>
          <p className="text-xs text-neutral-500 mt-1">
            When a customer message matches any comma-separated keyword, JUTT AI replies immediately using local matching (no external API or API key required).
          </p>
        </div>

        <div className="space-y-4">
          {juttAi.faqRules.map((rule) => (
            <div
              key={rule.id}
              className="p-4 rounded-xl bg-[#F9F9F7] border border-neutral-200 space-y-3"
            >
              <div className="flex items-start justify-between gap-3">
                <label className="block flex-1 space-y-1">
                  <span className="text-[11px] font-semibold text-neutral-600">
                    Trigger Keywords (comma-separated)
                  </span>
                  <input
                    type="text"
                    value={rule.keywords}
                    onChange={(e) => updateFaqRule(rule.id, { keywords: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-neutral-300 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-[#0D0D0D]"
                  />
                </label>
                <button
                  type="button"
                  onClick={() => removeFaqRule(rule.id)}
                  aria-label="Delete FAQ rule"
                  className="mt-5 p-2 rounded-lg border border-neutral-200 text-red-600 bg-white hover:bg-red-50 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <label className="block space-y-1">
                  <span className="text-[11px] font-semibold text-neutral-600">English Reply</span>
                  <textarea
                    rows={2}
                    value={rule.replyEn}
                    onChange={(e) => updateFaqRule(rule.id, { replyEn: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-neutral-300 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-[#0D0D0D] resize-none"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-[11px] font-semibold text-neutral-600">Roman Urdu Reply</span>
                  <textarea
                    rows={2}
                    value={rule.replyUr}
                    onChange={(e) => updateFaqRule(rule.id, { replyUr: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-neutral-300 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-[#0D0D0D] resize-none"
                  />
                </label>
              </div>
            </div>
          ))}
        </div>

        {/* Add New Rule */}
        <div className="p-4 rounded-xl border border-dashed border-neutral-300 space-y-3">
          <p className="text-xs font-semibold text-[#0D0D0D]">Add New FAQ Rule</p>
          <input
            type="text"
            value={newKeywords}
            onChange={(e) => setNewKeywords(e.target.value)}
            placeholder="Keywords e.g. egg, eggs, anda, hatch"
            className="w-full px-3 py-2 rounded-lg border border-neutral-300 text-xs focus:outline-none focus:ring-2 focus:ring-[#0D0D0D]"
          />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <textarea
              rows={2}
              value={newReplyEn}
              onChange={(e) => setNewReplyEn(e.target.value)}
              placeholder="English reply..."
              className="w-full px-3 py-2 rounded-lg border border-neutral-300 text-xs focus:outline-none focus:ring-2 focus:ring-[#0D0D0D] resize-none"
            />
            <textarea
              rows={2}
              value={newReplyUr}
              onChange={(e) => setNewReplyUr(e.target.value)}
              placeholder="Roman Urdu reply..."
              className="w-full px-3 py-2 rounded-lg border border-neutral-300 text-xs focus:outline-none focus:ring-2 focus:ring-[#0D0D0D] resize-none"
            />
          </div>
          <button
            type="button"
            onClick={addFaqRule}
            disabled={!newKeywords.trim() || (!newReplyEn.trim() && !newReplyUr.trim())}
            className="px-4 py-2 bg-[#0D0D0D] text-white text-xs font-semibold rounded-lg hover:bg-neutral-800 disabled:opacity-40 inline-flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" /> Add FAQ Rule
          </button>
        </div>
      </section>
    </div>
  );
}
