import { useState, type FormEvent } from "react";
import { AlertCircle, CheckCircle2, Loader2, Terminal, X } from "lucide-react";
import { parseSiteCommand, type CommandParseResult } from "../../lib/siteCommandParser";
import type { SiteConfig } from "../../types/siteConfig";

interface AdminCommandBoxProps {
  draft: SiteConfig;
  onApplyDraft: (next: SiteConfig, summary: string) => void;
  onPublishDirect: (next: SiteConfig, summary: string) => Promise<void>;
}

const EXAMPLE_COMMANDS = [
  "set theme gold",
  "accent #d4af37",
  "hero title Majesty & Grace",
  "show announcement Eid Offer Open!",
  "hide jutt ai",
  "show jutt ai",
  "whatsapp https://wa.me/923417975790?s=t",
  "reset defaults",
];

export function AdminCommandBox({
  draft,
  onApplyDraft,
  onPublishDirect,
}: AdminCommandBoxProps) {
  const [command, setCommand] = useState("");
  const [preview, setPreview] = useState<CommandParseResult | null>(null);
  const [isPublishing, setIsPublishing] = useState(false);

  const handlePreview = (e: FormEvent) => {
    e.preventDefault();
    setPreview(parseSiteCommand(command, draft));
  };

  const handleExample = (cmd: string) => {
    setCommand(cmd);
    setPreview(parseSiteCommand(cmd, draft));
  };

  const handleApplyToDraft = () => {
    if (!preview || !preview.ok) return;
    onApplyDraft(preview.nextConfig, preview.summary);
    setCommand("");
    setPreview(null);
  };

  const handleApplyAndPublish = async () => {
    if (!preview || !preview.ok) return;
    setIsPublishing(true);
    try {
      await onPublishDirect(preview.nextConfig, `Command: ${preview.summary}`);
      setCommand("");
      setPreview(null);
    } finally {
      setIsPublishing(false);
    }
  };

  return (
    <section className="bg-white border border-neutral-200 rounded-xl p-5 sm:p-6 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Terminal className="w-4 h-4 text-[#C9A434]" />
          <h2 className="font-serif text-lg font-semibold text-[#0D0D0D]">
            Quick Command Box
          </h2>
        </div>
        <span className="text-xs text-neutral-500">
          Whitelisted parser · Preview before saving
        </span>
      </div>

      <form onSubmit={handlePreview} className="flex flex-col sm:flex-row gap-2.5">
        <input
          type="text"
          value={command}
          onChange={(e) => {
            setCommand(e.target.value);
            if (preview) setPreview(null);
          }}
          placeholder='e.g. set theme gold | hide jutt ai | show announcement Eid Offer Open!'
          className="flex-1 px-4 py-2.5 rounded-lg border border-neutral-300 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[#0D0D0D]"
        />
        <button
          type="submit"
          disabled={!command.trim()}
          className="px-5 py-2.5 bg-[#0D0D0D] text-white text-sm font-semibold rounded-lg hover:bg-neutral-800 disabled:opacity-40 whitespace-nowrap"
        >
          Preview Change
        </button>
      </form>

      <div className="flex flex-wrap gap-1.5">
        {EXAMPLE_COMMANDS.map((cmd) => (
          <button
            key={cmd}
            type="button"
            onClick={() => handleExample(cmd)}
            className="text-[11px] font-mono px-2.5 py-1 rounded-md bg-[#F5F5F2] text-neutral-700 hover:bg-neutral-200 border border-neutral-200 transition-colors"
          >
            {cmd}
          </button>
        ))}
      </div>

      {preview && (
        <div
          className={`p-4 rounded-xl border text-xs space-y-3 ${
            preview.ok
              ? "bg-emerald-50/70 border-emerald-200 text-emerald-950"
              : "bg-red-50 border-red-200 text-red-800"
          }`}
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-start gap-2">
              {preview.ok ? (
                <CheckCircle2 className="w-4 h-4 text-[#1F9D55] shrink-0 mt-0.5" />
              ) : (
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
              )}
              <div>
                <p className="font-semibold text-sm">
                  {preview.ok ? preview.summary : "Command Rejected"}
                </p>
                {preview.ok ? (
                  <ul className="mt-1.5 space-y-1 font-mono text-[11px] text-emerald-900 list-disc list-inside">
                    {preview.changes.map((c) => (
                      <li key={c}>{c}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-1 leading-relaxed">{preview.error}</p>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setPreview(null)}
              aria-label="Clear preview"
              className="p-1 text-neutral-500 hover:text-black"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          {preview.ok && (
            <div className="flex flex-wrap gap-2 pt-1">
              <button
                type="button"
                onClick={handleApplyToDraft}
                className="px-3.5 py-2 rounded-lg border border-emerald-700/30 bg-white text-emerald-900 text-xs font-semibold hover:bg-emerald-100/50 transition-colors"
              >
                Apply to Draft
              </button>
              <button
                type="button"
                disabled={isPublishing}
                onClick={handleApplyAndPublish}
                className="px-3.5 py-2 rounded-lg bg-[#1F9D55] text-white text-xs font-semibold hover:bg-[#198246] disabled:opacity-60 inline-flex items-center gap-1.5 transition-colors"
              >
                {isPublishing && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                Apply &amp; Publish Live
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
