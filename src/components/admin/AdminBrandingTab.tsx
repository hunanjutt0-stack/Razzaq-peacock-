import { Globe, Megaphone, Type } from "lucide-react";
import { type SiteConfig } from "../../types/siteConfig";

interface AdminBrandingTabProps {
  draft: SiteConfig;
  onChange: (next: SiteConfig) => void;
}

export function AdminBrandingTab({ draft, onChange }: AdminBrandingTabProps) {
  const { branding, seo } = draft;

  const updateBranding = (patch: Partial<SiteConfig["branding"]>) => {
    onChange({
      ...draft,
      branding: { ...branding, ...patch },
    });
  };

  const updateSeo = (patch: Partial<SiteConfig["seo"]>) => {
    onChange({
      ...draft,
      seo: { ...seo, ...patch },
    });
  };

  return (
    <div className="space-y-6">
      {/* Brand Identity & Hero */}
      <section className="bg-white border border-neutral-200 rounded-xl p-5 sm:p-6 space-y-5">
        <div className="flex items-center gap-2">
          <Type className="w-4 h-4 text-[#C9A434]" />
          <h2 className="font-serif text-lg font-semibold text-[#0D0D0D]">
            Branding &amp; Hero Content
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-neutral-700">Site Title</span>
            <input
              type="text"
              value={branding.siteTitle}
              onChange={(e) => updateBranding({ siteTitle: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-lg border border-neutral-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0D0D0D]"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-neutral-700">Location Tagline</span>
            <input
              type="text"
              value={branding.locationText}
              onChange={(e) => updateBranding({ locationText: e.target.value })}
              placeholder="Sangla Hill, Punjab, Pakistan"
              className="w-full px-3.5 py-2.5 rounded-lg border border-neutral-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0D0D0D]"
            />
          </label>
        </div>

        <label className="flex items-center justify-between gap-4 p-3.5 rounded-lg bg-[#F9F9F7] border border-neutral-200 cursor-pointer">
          <div>
            <p className="text-sm font-medium text-[#0D0D0D]">Show Verified Business Badge</p>
            <p className="text-xs text-neutral-500">
              Displays the gold verification tick next to the site title in the header.
            </p>
          </div>
          <input
            type="checkbox"
            checked={branding.verifiedBadge}
            onChange={(e) => updateBranding({ verifiedBadge: e.target.checked })}
            className="w-4 h-4 accent-[#0D0D0D]"
          />
        </label>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-neutral-700">Hero Title</span>
            <input
              type="text"
              value={branding.heroTitle}
              onChange={(e) => updateBranding({ heroTitle: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-lg border border-neutral-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0D0D0D]"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-neutral-700">Hero Image URL</span>
            <input
              type="text"
              value={branding.heroImageUrl}
              onChange={(e) => updateBranding({ heroImageUrl: e.target.value })}
              placeholder="https://... or /src/assets/images/..."
              className="w-full px-3.5 py-2.5 rounded-lg border border-neutral-300 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[#0D0D0D]"
            />
          </label>
        </div>

        <label className="block space-y-1.5">
          <span className="text-xs font-medium text-neutral-700">Hero Subtitle</span>
          <textarea
            rows={2}
            value={branding.heroSubtitle}
            onChange={(e) => updateBranding({ heroSubtitle: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-lg border border-neutral-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0D0D0D] resize-none"
          />
        </label>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-neutral-700">Primary CTA Text</span>
            <input
              type="text"
              value={branding.primaryCtaText}
              onChange={(e) => updateBranding({ primaryCtaText: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-lg border border-neutral-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0D0D0D]"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-neutral-700">Secondary CTA Text</span>
            <input
              type="text"
              value={branding.secondaryCtaText}
              onChange={(e) => updateBranding({ secondaryCtaText: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-lg border border-neutral-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0D0D0D]"
            />
          </label>
        </div>

        <label className="block space-y-1.5">
          <span className="text-xs font-medium text-neutral-700">Footer Description</span>
          <textarea
            rows={2}
            value={branding.footerText}
            onChange={(e) => updateBranding({ footerText: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-lg border border-neutral-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0D0D0D] resize-none"
          />
        </label>
      </section>

      {/* Announcement Bar */}
      <section className="bg-white border border-neutral-200 rounded-xl p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Megaphone className="w-4 h-4 text-[#C9A434]" />
          <h2 className="font-serif text-lg font-semibold text-[#0D0D0D]">Announcement Bar</h2>
        </div>

        <label className="flex items-center justify-between gap-4 p-3.5 rounded-lg bg-[#F9F9F7] border border-neutral-200 cursor-pointer">
          <div>
            <p className="text-sm font-medium text-[#0D0D0D]">Enable Top Announcement Strip</p>
            <p className="text-xs text-neutral-500">
              Appears cleanly above the header for seasonal offers or booking updates.
            </p>
          </div>
          <input
            type="checkbox"
            checked={branding.announcementBar.enabled}
            onChange={(e) =>
              updateBranding({
                announcementBar: { ...branding.announcementBar, enabled: e.target.checked },
              })
            }
            className="w-4 h-4 accent-[#0D0D0D]"
          />
        </label>

        <label className="block space-y-1.5">
          <span className="text-xs font-medium text-neutral-700">Announcement Text</span>
          <input
            type="text"
            maxLength={180}
            value={branding.announcementBar.text}
            onChange={(e) =>
              updateBranding({
                announcementBar: { ...branding.announcementBar, text: e.target.value },
              })
            }
            className="w-full px-3.5 py-2.5 rounded-lg border border-neutral-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0D0D0D]"
          />
        </label>
      </section>

      {/* SEO */}
      <section className="bg-white border border-neutral-200 rounded-xl p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Globe className="w-4 h-4 text-[#C9A434]" />
          <h2 className="font-serif text-lg font-semibold text-[#0D0D0D]">SEO Metadata</h2>
        </div>

        <label className="block space-y-1.5">
          <span className="text-xs font-medium text-neutral-700">Meta / Browser Title</span>
          <input
            type="text"
            maxLength={100}
            value={seo.metaTitle}
            onChange={(e) => updateSeo({ metaTitle: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-lg border border-neutral-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0D0D0D]"
          />
        </label>

        <label className="block space-y-1.5">
          <span className="text-xs font-medium text-neutral-700">Meta &amp; Social Description</span>
          <textarea
            rows={2}
            maxLength={220}
            value={seo.metaDescription}
            onChange={(e) => updateSeo({ metaDescription: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-lg border border-neutral-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0D0D0D] resize-none"
          />
        </label>
      </section>
    </div>
  );
}
