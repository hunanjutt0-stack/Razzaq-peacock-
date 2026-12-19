import { Check, Palette } from "lucide-react";
import {
  BODY_FONT_PRESETS,
  HEADING_FONT_PRESETS,
  THEME_PRESETS,
  type ButtonStyleMode,
  type SiteConfig,
  type ThemePresetId,
} from "../../types/siteConfig";

interface AdminThemeTabProps {
  draft: SiteConfig;
  onChange: (next: SiteConfig) => void;
}

const PRESET_LIST: { id: Exclude<ThemePresetId, "custom">; label: string; note: string }[] = [
  { id: "obsidian", label: "Obsidian Heritage", note: "Crisp white ground, obsidian primary, muted gold accent." },
  { id: "gold", label: "Royal Gold", note: "Warm parchment surface, deep bronze primary, bright gold." },
  { id: "emerald", label: "Aviary Emerald", note: "Soft sage surface, forest emerald primary, classic gold." },
  { id: "ivory", label: "Warm Ivory", note: "Gallery cream ground, espresso primary, rounded pill buttons." },
];

const COLOR_FIELDS: { key: keyof Pick<SiteConfig["theme"], "primaryColor" | "secondaryColor" | "accentColor" | "surfaceColor" | "textColor" | "mutedTextColor">; label: string; hint: string }[] = [
  { key: "primaryColor", label: "Primary Color", hint: "Header CTAs, footer, dark cards" },
  { key: "secondaryColor", label: "Secondary Color", hint: "WhatsApp / success action fill" },
  { key: "accentColor", label: "Accent Color", hint: "Eyebrows, highlights, badges" },
  { key: "surfaceColor", label: "Surface Background", hint: "Main page & section canvas" },
  { key: "textColor", label: "Body Text Color", hint: "Headings and primary copy" },
  { key: "mutedTextColor", label: "Muted Text Color", hint: "Subtitles and metadata" },
];

export function AdminThemeTab({ draft, onChange }: AdminThemeTabProps) {
  const { theme } = draft;

  const updateTheme = (patch: Partial<SiteConfig["theme"]>) => {
    onChange({
      ...draft,
      theme: { ...theme, ...patch },
    });
  };

  const buttonRadiusPreview =
    theme.buttonStyle === "pill"
      ? "9999px"
      : theme.buttonStyle === "sharp"
        ? "2px"
        : `${Math.min(16, Math.max(4, Math.round(theme.borderRadiusPx * 0.7)))}px`;

  return (
    <div className="space-y-6">
      {/* Presets */}
      <section className="bg-white border border-neutral-200 rounded-xl p-5 sm:p-6">
        <div className="flex items-center gap-2 mb-4">
          <Palette className="w-4 h-4 text-[#C9A434]" />
          <h2 className="font-serif text-lg font-semibold text-[#0D0D0D]">Theme Presets</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {PRESET_LIST.map((preset) => {
            const palette = THEME_PRESETS[preset.id];
            const active = theme.preset === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() =>
                  onChange({
                    ...draft,
                    theme: { ...palette },
                  })
                }
                className={`text-left p-4 rounded-xl border transition-colors ${
                  active
                    ? "border-[#0D0D0D] bg-[#F9F9F7] ring-1 ring-[#0D0D0D]"
                    : "border-neutral-200 hover:border-neutral-400"
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-1.5">
                    <span
                      className="w-4 h-4 rounded-full border border-black/10"
                      style={{ backgroundColor: palette.primaryColor }}
                    />
                    <span
                      className="w-4 h-4 rounded-full border border-black/10"
                      style={{ backgroundColor: palette.accentColor }}
                    />
                    <span
                      className="w-4 h-4 rounded-full border border-black/10"
                      style={{ backgroundColor: palette.surfaceColor }}
                    />
                  </div>
                  {active && <Check className="w-4 h-4 text-[#0D0D0D]" />}
                </div>
                <p className="text-sm font-semibold text-[#0D0D0D]">{preset.label}</p>
                <p className="text-xs text-neutral-500 mt-1 leading-relaxed">{preset.note}</p>
              </button>
            );
          })}
        </div>
      </section>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Controls */}
        <div className="xl:col-span-7 space-y-6">
          <section className="bg-white border border-neutral-200 rounded-xl p-5 sm:p-6">
            <h2 className="font-serif text-lg font-semibold text-[#0D0D0D] mb-4">Palette</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {COLOR_FIELDS.map((field) => (
                <label key={field.key} className="block space-y-1.5">
                  <span className="text-xs font-medium text-neutral-700">{field.label}</span>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={theme[field.key]}
                      onChange={(e) =>
                        updateTheme({ preset: "custom", [field.key]: e.target.value })
                      }
                      className="w-10 h-10 rounded-lg border border-neutral-300 cursor-pointer p-0.5 bg-white shrink-0"
                    />
                    <input
                      type="text"
                      value={theme[field.key]}
                      onChange={(e) =>
                        updateTheme({ preset: "custom", [field.key]: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-lg border border-neutral-300 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-[#0D0D0D]"
                    />
                  </div>
                  <span className="block text-[11px] text-neutral-500">{field.hint}</span>
                </label>
              ))}
            </div>
          </section>

          <section className="bg-white border border-neutral-200 rounded-xl p-5 sm:p-6 space-y-5">
            <h2 className="font-serif text-lg font-semibold text-[#0D0D0D]">
              Typography &amp; Geometry
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-neutral-700">Heading Font</span>
                <select
                  value={theme.fontHeading}
                  onChange={(e) => updateTheme({ fontHeading: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-lg border border-neutral-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#0D0D0D]"
                >
                  {HEADING_FONT_PRESETS.map((f) => (
                    <option key={f.value} value={f.value}>
                      {f.label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-neutral-700">Body Font</span>
                <select
                  value={theme.fontBody}
                  onChange={(e) => updateTheme({ fontBody: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-lg border border-neutral-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#0D0D0D]"
                >
                  {BODY_FONT_PRESETS.map((f) => (
                    <option key={f.value} value={f.value}>
                      {f.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="space-y-2">
              <span className="text-xs font-medium text-neutral-700 block">Button Shape</span>
              <div className="grid grid-cols-3 gap-2">
                {(["rounded", "pill", "sharp"] as ButtonStyleMode[]).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => updateTheme({ buttonStyle: mode })}
                    className={`py-2.5 px-3 text-xs font-medium capitalize border transition-colors ${
                      theme.buttonStyle === mode
                        ? "bg-[#0D0D0D] text-white border-[#0D0D0D]"
                        : "bg-white text-neutral-700 border-neutral-300 hover:border-neutral-500"
                    }`}
                    style={{
                      borderRadius: mode === "pill" ? "9999px" : mode === "sharp" ? "2px" : "8px",
                    }}
                  >
                    {mode}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <label className="block space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-neutral-700">Card Radius</span>
                  <span className="font-mono text-neutral-500">{theme.borderRadiusPx}px</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={28}
                  step={1}
                  value={theme.borderRadiusPx}
                  onChange={(e) => updateTheme({ borderRadiusPx: Number(e.target.value) })}
                  className="w-full accent-[#0D0D0D]"
                />
              </label>

              <label className="block space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-neutral-700">Hero Dark Overlay</span>
                  <span className="font-mono text-neutral-500">
                    {Math.round(theme.heroOverlayOpacity * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0.15}
                  max={0.85}
                  step={0.01}
                  value={theme.heroOverlayOpacity}
                  onChange={(e) => updateTheme({ heroOverlayOpacity: Number(e.target.value) })}
                  className="w-full accent-[#0D0D0D]"
                />
              </label>
            </div>
          </section>
        </div>

        {/* Live Mini Preview */}
        <div className="xl:col-span-5">
          <div className="bg-white border border-neutral-200 rounded-xl p-5 sm:p-6 space-y-4 sticky top-6">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-lg font-semibold text-[#0D0D0D]">Live Preview</h2>
              <span className="text-xs text-neutral-500 capitalize">Preset: {theme.preset}</span>
            </div>

            <div
              className="overflow-hidden border border-neutral-200"
              style={{
                backgroundColor: theme.surfaceColor,
                color: theme.textColor,
                borderRadius: `${theme.borderRadiusPx}px`,
                fontFamily: `"${theme.fontBody}", sans-serif`,
              }}
            >
              <div
                className="p-6 text-center relative overflow-hidden"
                style={{ backgroundColor: theme.primaryColor }}
              >
                <div
                  className="absolute inset-0 bg-black"
                  style={{ opacity: theme.heroOverlayOpacity }}
                />
                <div className="relative z-10 space-y-2">
                  <p
                    className="text-[10px] tracking-[0.14em] uppercase font-medium"
                    style={{ color: theme.accentColor }}
                  >
                    {draft.branding.locationText || "Sangla Hill, Punjab"}
                  </p>
                  <p
                    className="text-xl font-semibold text-white"
                    style={{ fontFamily: `"${theme.fontHeading}", Georgia, serif` }}
                  >
                    {draft.branding.heroTitle}
                  </p>
                  <div className="pt-2 flex justify-center gap-2">
                    <span
                      className="px-3 py-1.5 text-[11px] font-semibold text-white"
                      style={{
                        backgroundColor: theme.secondaryColor,
                        borderRadius: buttonRadiusPreview,
                      }}
                    >
                      {draft.branding.primaryCtaText}
                    </span>
                    <span
                      className="px-3 py-1.5 text-[11px] font-medium text-white border border-white/50"
                      style={{ borderRadius: buttonRadiusPreview }}
                    >
                      {draft.branding.secondaryCtaText}
                    </span>
                  </div>
                </div>
              </div>

              <div className="p-5 space-y-3">
                <div
                  className="bg-white border border-neutral-200 p-4"
                  style={{ borderRadius: `${theme.borderRadiusPx}px` }}
                >
                  <p
                    className="text-xs font-semibold"
                    style={{
                      fontFamily: `"${theme.fontHeading}", Georgia, serif`,
                      color: theme.textColor,
                    }}
                  >
                    White Peafowl Pair
                  </p>
                  <p className="text-[11px] mt-1" style={{ color: theme.mutedTextColor }}>
                    Show-grade lineage raised in shaded sanctuary aviaries.
                  </p>
                  <button
                    type="button"
                    disabled
                    className="mt-3 px-3 py-1.5 text-[11px] font-semibold text-white w-full"
                    style={{
                      backgroundColor: theme.primaryColor,
                      borderRadius: buttonRadiusPreview,
                    }}
                  >
                    Sample Action Button
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
