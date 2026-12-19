import { useEffect, useState, type FormEvent } from "react";
import { Loader2 } from "lucide-react";
import { formatFirestoreError, saveFarmSettings } from "../../lib/firestore";
import type { FarmSettings } from "../../types/admin";

interface AdminSettingsTabProps {
  settings: FarmSettings;
  adminEmail: string;
}

export function AdminSettingsTab({ settings, adminEmail }: AdminSettingsTabProps) {
  const [form, setForm] = useState<FarmSettings>(settings);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setFeedback(null);
    try {
      await saveFarmSettings(
        {
          ...form,
          vipMonthlyPKR: Math.max(0, Number(form.vipMonthlyPKR) || 0),
          vipYearlyPKR: Math.max(0, Number(form.vipYearlyPKR) || 0),
        },
        adminEmail,
        settings,
      );
      setFeedback({ type: "ok", text: "Saved settings/farm to Firestore." });
    } catch (err) {
      console.error("[AdminSettingsTab] save error:", err);
      setFeedback({
        type: "err",
        text: formatFirestoreError(err, "Failed to save farm settings."),
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-3xl">
      <div>
        <h2 className="font-serif text-xl font-semibold text-[#0D0D0D]">
          Pricing &amp; Farm Settings
        </h2>
        <p className="text-xs text-neutral-500 mt-0.5">
          Stored in Firestore document <code className="font-mono">settings/farm</code> and applied
          live across the storefront and payment modal.
        </p>
      </div>

      {feedback && (
        <div
          className={`p-3 rounded-lg text-xs font-medium border ${
            feedback.type === "ok"
              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
              : "bg-red-50 border-red-200 text-red-700"
          }`}
        >
          {feedback.text}
        </div>
      )}

      {/* EasyPaisa */}
      <div className="bg-white border border-neutral-200 rounded-xl p-6 space-y-4">
        <h3 className="font-serif text-lg font-semibold text-[#0D0D0D]">EasyPaisa Account</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-neutral-700 mb-1">
              Account Title
            </label>
            <input
              type="text"
              value={form.easypaisaAccountTitle}
              onChange={(e) => setForm({ ...form, easypaisaAccountTitle: e.target.value })}
              className="w-full px-3.5 py-2.5 border border-neutral-300 rounded-lg text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-neutral-700 mb-1">
              EasyPaisa Number
            </label>
            <input
              type="text"
              value={form.easypaisaNumber}
              onChange={(e) => setForm({ ...form, easypaisaNumber: e.target.value })}
              className="w-full px-3.5 py-2.5 border border-neutral-300 rounded-lg text-sm tabular-nums"
            />
          </div>
        </div>
        <div>
          <label className="block text-xs font-medium text-neutral-700 mb-1">
            Payment Instructions
          </label>
          <textarea
            rows={3}
            value={form.easypaisaInstructions}
            onChange={(e) => setForm({ ...form, easypaisaInstructions: e.target.value })}
            className="w-full px-3.5 py-2.5 border border-neutral-300 rounded-lg text-sm resize-none"
          />
        </div>
      </div>

      {/* Contact & Brand */}
      <div className="bg-white border border-neutral-200 rounded-xl p-6 space-y-4">
        <h3 className="font-serif text-lg font-semibold text-[#0D0D0D]">Contact &amp; WhatsApp</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-neutral-700 mb-1">Brand Name</label>
            <input
              type="text"
              value={form.brandName}
              onChange={(e) => setForm({ ...form, brandName: e.target.value })}
              className="w-full px-3.5 py-2.5 border border-neutral-300 rounded-lg text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-neutral-700 mb-1">
              WhatsApp Number (digits only, e.g. 923417975790)
            </label>
            <input
              type="text"
              value={form.whatsappNumber}
              onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })}
              className="w-full px-3.5 py-2.5 border border-neutral-300 rounded-lg text-sm tabular-nums"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-neutral-700 mb-1">
              Display Phone
            </label>
            <input
              type="text"
              value={form.contactPhone}
              onChange={(e) => setForm({ ...form, contactPhone: e.target.value })}
              className="w-full px-3.5 py-2.5 border border-neutral-300 rounded-lg text-sm tabular-nums"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-neutral-700 mb-1">
              Contact Email
            </label>
            <input
              type="email"
              value={form.contactEmail}
              onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
              className="w-full px-3.5 py-2.5 border border-neutral-300 rounded-lg text-sm"
            />
          </div>
        </div>
        <div>
          <label className="block text-xs font-medium text-neutral-700 mb-1">Farm Location</label>
          <input
            type="text"
            value={form.location}
            onChange={(e) => setForm({ ...form, location: e.target.value })}
            className="w-full px-3.5 py-2.5 border border-neutral-300 rounded-lg text-sm"
          />
        </div>
      </div>

      {/* Pricing Rules */}
      <div className="bg-white border border-neutral-200 rounded-xl p-6 space-y-4">
        <h3 className="font-serif text-lg font-semibold text-[#0D0D0D]">
          VIP Pricing &amp; Visibility Rules
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-neutral-700 mb-1">
              VIP Monthly (PKR)
            </label>
            <input
              type="number"
              min={0}
              value={form.vipMonthlyPKR}
              onChange={(e) => setForm({ ...form, vipMonthlyPKR: Number(e.target.value) })}
              className="w-full px-3.5 py-2.5 border border-neutral-300 rounded-lg text-sm tabular-nums"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-neutral-700 mb-1">
              VIP Yearly (PKR)
            </label>
            <input
              type="number"
              min={0}
              value={form.vipYearlyPKR}
              onChange={(e) => setForm({ ...form, vipYearlyPKR: Number(e.target.value) })}
              className="w-full px-3.5 py-2.5 border border-neutral-300 rounded-lg text-sm tabular-nums"
            />
          </div>
        </div>

        <div className="space-y-2.5 pt-2">
          <label className="flex items-start gap-2.5 text-sm text-neutral-700">
            <input
              type="checkbox"
              className="mt-0.5"
              checked={form.requireLoginForPrices}
              onChange={(e) => setForm({ ...form, requireLoginForPrices: e.target.checked })}
            />
            <span>Require customer login to view reference pricing on collection cards</span>
          </label>
          <label className="flex items-start gap-2.5 text-sm text-neutral-700">
            <input
              type="checkbox"
              className="mt-0.5"
              checked={form.showPricesToGuests}
              onChange={(e) => setForm({ ...form, showPricesToGuests: e.target.checked })}
            />
            <span>Override and display reference prices to guests as well</span>
          </label>
        </div>
      </div>

      <button
        type="submit"
        disabled={busy}
        className="px-7 py-3 bg-[#0D0D0D] text-white text-sm font-semibold rounded-lg hover:bg-neutral-800 inline-flex items-center gap-2 disabled:opacity-50"
      >
        {busy && <Loader2 className="w-4 h-4 animate-spin" />}
        Save Farm Settings
      </button>
    </form>
  );
}
