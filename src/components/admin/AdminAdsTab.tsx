import { useState } from "react";
import {
  CheckCircle2,
  EyeOff,
  Loader2,
  Megaphone,
  RotateCcw,
  Save,
  ShieldCheck,
} from "lucide-react";
import { DEFAULT_SITE_CONFIG, type AdsterraConfig, type SiteConfig } from "../../types/siteConfig";

interface AdminAdsTabProps {
  draft: SiteConfig;
  isSaving: boolean;
  onChange: (next: SiteConfig) => void;
  onSaveAds: (adsterra: AdsterraConfig) => Promise<void>;
}

const SLOT_META: {
  key: keyof AdsterraConfig["slots"];
  title: string;
  unitId: string;
  placement: string;
}[] = [
  {
    key: "nativeBanner",
    title: "Native Banner (NativeBanner_1)",
    unitId: "ID 32959813",
    placement: "Reserved min-h-[120px] container below Collections. Injected once per mount.",
  },
  {
    key: "banner300x250",
    title: "Banner 300x250",
    unitId: "ID 32959814",
    placement: "Isolated sandboxed iframe (300×250) above Footer so atOptions never collides.",
  },
  {
    key: "socialBar",
    title: "Social Bar (SocialBar_1)",
    unitId: "ID 32959815",
    placement: "Injected once per session for non-VIP visitors only; offset clear of JUTT AI & WhatsApp.",
  },
];

export function AdminAdsTab({ draft, isSaving, onChange, onSaveAds }: AdminAdsTabProps) {
  const { adsterra } = draft;
  const [savingLocal, setSavingLocal] = useState(false);

  const updateAdsterra = (patch: Partial<AdsterraConfig>) => {
    onChange({
      ...draft,
      adsterra: { ...adsterra, ...patch },
    });
  };

  const updateSlot = (
    key: keyof AdsterraConfig["slots"],
    patch: Partial<AdsterraConfig["slots"]["nativeBanner"]>,
  ) => {
    updateAdsterra({
      slots: {
        ...adsterra.slots,
        [key]: {
          ...adsterra.slots[key],
          ...patch,
        },
      },
    });
  };

  const handleSave = async () => {
    setSavingLocal(true);
    try {
      await onSaveAds(adsterra);
    } finally {
      setSavingLocal(false);
    }
  };

  const handleRestoreDefaults = () => {
    updateAdsterra(structuredClone(DEFAULT_SITE_CONFIG.adsterra));
  };

  const activeSlotsCount = Object.values(adsterra.slots).filter((s) => s.enabled).length;
  const busy = isSaving || savingLocal;

  return (
    <div className="space-y-6">
      {/* Live Status Banner */}
      <section className="bg-white border border-neutral-200 rounded-xl p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <Megaphone className="w-4 h-4 text-[#C9A434]" />
            <h2 className="font-serif text-lg font-semibold text-[#0D0D0D]">
              Adsterra Monetization Status
            </h2>
            <span
              className={`text-[11px] font-semibold px-2 py-0.5 rounded-md border ${
                adsterra.enabled
                  ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                  : "bg-neutral-100 border-neutral-200 text-neutral-600"
              }`}
            >
              {adsterra.enabled ? `LIVE (${activeSlotsCount}/3 slots ON)` : "PAUSED (Master OFF)"}
            </span>
          </div>
          <p className="text-xs text-neutral-600 flex items-center gap-1.5">
            {adsterra.hideForPaidUsers ? (
              <>
                <ShieldCheck className="w-4 h-4 text-[#1F9D55] shrink-0" />
                <span>
                  Ads are automatically <strong>suppressed for active VIP / Paid plan buyers</strong>{" "}
                  (Monthly 299 PKR, Yearly 2,499 PKR, <code>role: &quot;vip&quot;</code>,{" "}
                  <code>isVip</code>, <code>planStatus: &quot;active&quot;</code>, or{" "}
                  <code>tier: vip/pro/yearly</code>).
                </span>
              </>
            ) : (
              <>
                <EyeOff className="w-4 h-4 text-amber-600 shrink-0" />
                <span>
                  VIP suppression is currently <strong>OFF</strong> — ads will show to paid users too when Master is ON.
                </span>
              </>
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            disabled={busy}
            onClick={handleRestoreDefaults}
            className="px-3.5 py-2.5 rounded-lg border border-neutral-300 bg-white text-xs font-medium text-neutral-700 hover:bg-neutral-50 inline-flex items-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Unit Defaults
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => void handleSave()}
            className="px-5 py-2.5 rounded-lg bg-[#0D0D0D] text-white text-xs font-semibold hover:bg-neutral-800 disabled:opacity-60 inline-flex items-center gap-2 whitespace-nowrap"
          >
            {busy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
            Save Ads Config
          </button>
        </div>
      </section>

      {/* Master Toggles */}
      <section className="bg-white border border-neutral-200 rounded-xl p-5 sm:p-6 space-y-3">
        <h3 className="font-serif text-base font-semibold text-[#0D0D0D] mb-2">
          Global Controls
        </h3>

        <label className="flex items-center justify-between gap-4 p-4 rounded-xl bg-[#F9F9F7] border border-neutral-200 cursor-pointer">
          <div>
            <p className="text-sm font-semibold text-[#0D0D0D]">
              Master Ad Switch (adsterra.enabled)
            </p>
            <p className="text-xs text-neutral-500 mt-0.5">
              Turns all Adsterra slots on or off globally in real time without redeploying.
            </p>
          </div>
          <input
            type="checkbox"
            checked={adsterra.enabled}
            onChange={(e) => updateAdsterra({ enabled: e.target.checked })}
            className="w-5 h-5 accent-[#1F9D55] shrink-0"
          />
        </label>

        <label className="flex items-center justify-between gap-4 p-4 rounded-xl bg-[#F9F9F7] border border-neutral-200 cursor-pointer">
          <div>
            <p className="text-sm font-semibold text-[#0D0D0D]">
              Hide ads for VIP / Paid plan buyers
            </p>
            <p className="text-xs text-neutral-500 mt-0.5">
              Honors the &ldquo;Ad-Free Browsing Experience&rdquo; promise for VIP Monthly (299 PKR) and VIP Yearly (2,499 PKR) subscribers.
            </p>
          </div>
          <input
            type="checkbox"
            checked={adsterra.hideForPaidUsers}
            onChange={(e) => updateAdsterra({ hideForPaidUsers: e.target.checked })}
            className="w-5 h-5 accent-[#1F9D55] shrink-0"
          />
        </label>
      </section>

      {/* Individual Slot Cards */}
      <div className="space-y-4">
        {SLOT_META.map((slotMeta) => {
          const slot = adsterra.slots[slotMeta.key];
          return (
            <section
              key={slotMeta.key}
              className="bg-white border border-neutral-200 rounded-xl p-5 sm:p-6 space-y-3"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-serif text-base font-semibold text-[#0D0D0D]">
                      {slotMeta.title}
                    </h3>
                    <span className="text-[11px] font-mono text-neutral-500 border border-neutral-200 px-1.5 py-0.5 rounded">
                      {slotMeta.unitId}
                    </span>
                  </div>
                  <p className="text-xs text-neutral-500 mt-1">{slotMeta.placement}</p>
                </div>

                <button
                  type="button"
                  onClick={() => updateSlot(slotMeta.key, { enabled: !slot.enabled })}
                  className={`px-4 py-2 rounded-lg text-xs font-semibold min-w-[78px] transition-colors shrink-0 ${
                    slot.enabled
                      ? "bg-[#1F9D55] text-white hover:bg-[#198246]"
                      : "bg-neutral-200 text-neutral-700 hover:bg-neutral-300"
                  }`}
                >
                  {slot.enabled ? "ON" : "OFF"}
                </button>
              </div>

              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-neutral-700">Embed Script Code</span>
                <textarea
                  rows={4}
                  value={slot.code}
                  onChange={(e) => updateSlot(slotMeta.key, { code: e.target.value })}
                  spellCheck={false}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-neutral-300 text-xs font-mono leading-relaxed bg-[#F9F9F7] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0D0D0D]"
                />
              </label>
            </section>
          );
        })}
      </div>

      {/* Bottom Save Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
        <p className="text-xs text-neutral-500 flex items-center gap-1.5">
          <CheckCircle2 className="w-3.5 h-3.5 text-[#1F9D55] shrink-0" />
          Stored inside Firestore <code>config/site.adsterra</code> (strictly admin-writable).
        </p>
        <button
          type="button"
          disabled={busy}
          onClick={() => void handleSave()}
          className="px-6 py-2.5 rounded-lg bg-[#1F9D55] text-white text-sm font-semibold hover:bg-[#198246] disabled:opacity-60 inline-flex items-center justify-center gap-2 whitespace-nowrap"
        >
          {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          Save Ads Config
        </button>
      </div>
    </div>
  );
}
