import { useRef, useState, type ChangeEvent } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  Loader2,
  RotateCcw,
  Save,
  Upload,
} from "lucide-react";
import { DEFAULT_SITE_CONFIG, mergeSiteConfig, type SiteConfig } from "../../types/siteConfig";

interface AdminBackupTabProps {
  draft: SiteConfig;
  isDirty: boolean;
  isSaving: boolean;
  lastSavedAt?: string;
  onPublish: () => Promise<void>;
  onApplyImported: (next: SiteConfig, summary: string) => void;
  onResetDefaults: () => Promise<void>;
}

export function AdminBackupTab({
  draft,
  isDirty,
  isSaving,
  lastSavedAt,
  onPublish,
  onApplyImported,
  onResetDefaults,
}: AdminBackupTabProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [importPreview, setImportPreview] = useState<SiteConfig | null>(null);
  const [importError, setImportError] = useState("");
  const [confirmReset, setConfirmReset] = useState(false);

  const handleExportJson = () => {
    const { updatedAt: _u, updatedBy: _b, ...clean } = mergeSiteConfig(draft);
    void _u;
    void _b;
    const blob = new Blob([JSON.stringify(clean, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `rjb-site-config-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    setImportError("");
    setImportPreview(null);
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as unknown;
      if (!parsed || typeof parsed !== "object") {
        throw new Error("JSON root must be an object.");
      }
      setImportPreview(mergeSiteConfig(parsed));
    } catch (err) {
      setImportError(
        err instanceof Error ? `Invalid JSON config file: ${err.message}` : "Could not parse JSON file.",
      );
    } finally {
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  return (
    <div className="space-y-6">
      {/* Publish Card */}
      <section className="bg-white border border-neutral-200 rounded-xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-lg font-semibold text-[#0D0D0D]">
            Save &amp; Publish Live Config
          </h2>
          <p className="text-xs text-neutral-500 mt-1">
            Writes sanitized settings to Firestore <code>config/site</code> and updates every live visitor immediately.
            {lastSavedAt ? ` Last updated: ${lastSavedAt}` : ""}
          </p>
        </div>

        <button
          type="button"
          disabled={isSaving || !isDirty}
          onClick={() => void onPublish()}
          className="px-5 py-2.5 bg-[#0D0D0D] text-white text-sm font-semibold rounded-lg hover:bg-neutral-800 disabled:opacity-45 inline-flex items-center justify-center gap-2 whitespace-nowrap"
        >
          {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          {isDirty ? "Save & Publish" : "All Changes Live"}
        </button>
      </section>

      {/* Export & Import */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <section className="bg-white border border-neutral-200 rounded-xl p-5 sm:p-6 flex flex-col justify-between gap-4">
          <div>
            <h3 className="font-serif text-lg font-semibold text-[#0D0D0D]">
              Export Config (JSON)
            </h3>
            <p className="text-xs text-neutral-500 mt-1 leading-relaxed">
              Download a clean backup of your theme, branding, contact links, section order, JUTT AI rules, and SEO metadata.
            </p>
          </div>
          <button
            type="button"
            onClick={handleExportJson}
            className="w-full py-2.5 px-4 border border-neutral-300 bg-white text-[#0D0D0D] text-sm font-medium rounded-lg hover:bg-neutral-50 inline-flex items-center justify-center gap-2"
          >
            <Download className="w-4 h-4" />
            Export Config (JSON)
          </button>
        </section>

        <section className="bg-white border border-neutral-200 rounded-xl p-5 sm:p-6 flex flex-col justify-between gap-4">
          <div>
            <h3 className="font-serif text-lg font-semibold text-[#0D0D0D]">
              Import Config (JSON)
            </h3>
            <p className="text-xs text-neutral-500 mt-1 leading-relaxed">
              Every field is validated against safe URLs, hex colors, and whitelisted fonts before loading into your draft.
            </p>
          </div>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            onChange={handleFileChange}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="w-full py-2.5 px-4 border border-neutral-300 bg-white text-[#0D0D0D] text-sm font-medium rounded-lg hover:bg-neutral-50 inline-flex items-center justify-center gap-2"
          >
            <Upload className="w-4 h-4" />
            Choose JSON Backup
          </button>
        </section>
      </div>

      {importError && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800">
          {importError}
        </div>
      )}

      {importPreview && (
        <div className="p-5 rounded-xl bg-emerald-50 border border-emerald-200 space-y-3">
          <div className="flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#1F9D55] shrink-0 mt-0.5" />
            <div className="text-xs text-emerald-950 space-y-1">
              <p className="font-semibold text-sm">Backup Validated — Ready to Load Into Draft</p>
              <p>
                Theme: <span className="font-mono">{importPreview.theme.preset}</span> (
                {importPreview.theme.accentColor}) · Title:{" "}
                <span className="font-semibold">{importPreview.branding.siteTitle}</span> · JUTT AI:{" "}
                {importPreview.juttAi.enabled ? "ON" : "OFF"} · FAQ Rules:{" "}
                {importPreview.juttAi.faqRules.length}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                onApplyImported(importPreview, "Imported validated JSON backup into draft.");
                setImportPreview(null);
              }}
              className="px-4 py-2 bg-[#1F9D55] text-white text-xs font-semibold rounded-lg hover:bg-[#198246]"
            >
              Load Into Draft
            </button>
            <button
              type="button"
              onClick={() => setImportPreview(null)}
              className="px-4 py-2 bg-white border border-neutral-300 text-xs font-medium rounded-lg text-neutral-700"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Reset to Default */}
      <section className="bg-white border border-red-200 rounded-xl p-5 sm:p-6 space-y-4">
        <div className="flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
          <div>
            <h3 className="font-serif text-lg font-semibold text-[#0D0D0D]">
              Reset to Safe Defaults
            </h3>
            <p className="text-xs text-neutral-600 mt-1 leading-relaxed">
              Restores theme ({DEFAULT_SITE_CONFIG.theme.preset}), branding, WhatsApp link (
              <code>{DEFAULT_SITE_CONFIG.contact.whatsappUrl}</code>), section order, JUTT AI defaults, and SEO metadata. Does not delete orders, bookings, users, or bird catalog listings.
            </p>
          </div>
        </div>

        {!confirmReset ? (
          <button
            type="button"
            disabled={isSaving}
            onClick={() => setConfirmReset(true)}
            className="px-4 py-2.5 border border-red-300 text-red-700 text-xs font-semibold rounded-lg hover:bg-red-50 inline-flex items-center gap-2"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset to Default
          </button>
        ) : (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={isSaving}
              onClick={async () => {
                await onResetDefaults();
                setConfirmReset(false);
              }}
              className="px-4 py-2.5 bg-red-600 text-white text-xs font-semibold rounded-lg hover:bg-red-700 inline-flex items-center gap-2 disabled:opacity-60"
            >
              {isSaving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              Confirm Reset &amp; Publish Defaults
            </button>
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="px-4 py-2.5 border border-neutral-300 text-xs font-medium rounded-lg text-neutral-700 hover:bg-neutral-50"
            >
              Cancel
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
