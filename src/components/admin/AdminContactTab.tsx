import { PhoneCall, Share2 } from "lucide-react";
import { type SiteConfig } from "../../types/siteConfig";

interface AdminContactTabProps {
  draft: SiteConfig;
  onChange: (next: SiteConfig) => void;
}

export function AdminContactTab({ draft, onChange }: AdminContactTabProps) {
  const { contact } = draft;

  const updateContact = (patch: Partial<SiteConfig["contact"]>) => {
    onChange({
      ...draft,
      contact: { ...contact, ...patch },
    });
  };

  const updateSocial = (patch: Partial<SiteConfig["contact"]["socialLinks"]>) => {
    onChange({
      ...draft,
      contact: {
        ...contact,
        socialLinks: { ...contact.socialLinks, ...patch },
      },
    });
  };

  return (
    <div className="space-y-6">
      <section className="bg-white border border-neutral-200 rounded-xl p-5 sm:p-6 space-y-5">
        <div className="flex items-center gap-2">
          <PhoneCall className="w-4 h-4 text-[#C9A434]" />
          <h2 className="font-serif text-lg font-semibold text-[#0D0D0D]">
            WhatsApp &amp; Direct Contact
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-neutral-700">WhatsApp Link (URL)</span>
            <input
              type="url"
              value={contact.whatsappUrl}
              onChange={(e) => updateContact({ whatsappUrl: e.target.value })}
              placeholder="https://wa.me/923417975790?s=t"
              className="w-full px-3.5 py-2.5 rounded-lg border border-neutral-300 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[#0D0D0D]"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-neutral-700">WhatsApp Display Number</span>
            <input
              type="text"
              value={contact.whatsappDisplay}
              onChange={(e) => updateContact({ whatsappDisplay: e.target.value })}
              placeholder="+92 341 7975790"
              className="w-full px-3.5 py-2.5 rounded-lg border border-neutral-300 text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-[#0D0D0D]"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-neutral-700">Phone Number</span>
            <input
              type="text"
              value={contact.phone}
              onChange={(e) => updateContact({ phone: e.target.value })}
              placeholder="+92 341 7975790"
              className="w-full px-3.5 py-2.5 rounded-lg border border-neutral-300 text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-[#0D0D0D]"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-neutral-700">Email Address</span>
            <input
              type="email"
              value={contact.email}
              onChange={(e) => updateContact({ email: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-lg border border-neutral-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0D0D0D]"
            />
          </label>
        </div>

        <label className="block space-y-1.5">
          <span className="text-xs font-medium text-neutral-700">Farm Address / Location</span>
          <input
            type="text"
            value={contact.address}
            onChange={(e) => updateContact({ address: e.target.value })}
            placeholder="Sangla Hill, Punjab, Pakistan"
            className="w-full px-3.5 py-2.5 rounded-lg border border-neutral-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0D0D0D]"
          />
        </label>
      </section>

      <section className="bg-white border border-neutral-200 rounded-xl p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Share2 className="w-4 h-4 text-[#C9A434]" />
          <h2 className="font-serif text-lg font-semibold text-[#0D0D0D]">Social Links</h2>
        </div>
        <p className="text-xs text-neutral-500">
          Only valid <code>https://</code> or <code>http://</code> URLs are saved. Leave blank to hide an icon from the footer.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-neutral-700">Facebook URL</span>
            <input
              type="url"
              value={contact.socialLinks.facebook}
              onChange={(e) => updateSocial({ facebook: e.target.value })}
              placeholder="https://facebook.com/..."
              className="w-full px-3.5 py-2.5 rounded-lg border border-neutral-300 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[#0D0D0D]"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-neutral-700">Instagram URL</span>
            <input
              type="url"
              value={contact.socialLinks.instagram}
              onChange={(e) => updateSocial({ instagram: e.target.value })}
              placeholder="https://instagram.com/..."
              className="w-full px-3.5 py-2.5 rounded-lg border border-neutral-300 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[#0D0D0D]"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-neutral-700">YouTube URL</span>
            <input
              type="url"
              value={contact.socialLinks.youtube}
              onChange={(e) => updateSocial({ youtube: e.target.value })}
              placeholder="https://youtube.com/..."
              className="w-full px-3.5 py-2.5 rounded-lg border border-neutral-300 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[#0D0D0D]"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-neutral-700">TikTok URL</span>
            <input
              type="url"
              value={contact.socialLinks.tiktok}
              onChange={(e) => updateSocial({ tiktok: e.target.value })}
              placeholder="https://tiktok.com/@..."
              className="w-full px-3.5 py-2.5 rounded-lg border border-neutral-300 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[#0D0D0D]"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-neutral-700">Telegram URL</span>
            <input
              type="url"
              value={contact.socialLinks.telegram}
              onChange={(e) => updateSocial({ telegram: e.target.value })}
              placeholder="https://t.me/..."
              className="w-full px-3.5 py-2.5 rounded-lg border border-neutral-300 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[#0D0D0D]"
            />
            {contact.socialLinks.telegram.trim() !== "" &&
              !/^https?:\/\/.+/i.test(contact.socialLinks.telegram.trim()) && (
                <span className="block text-[11px] text-amber-700">
                  Enter a valid URL starting with https:// or http:// (otherwise it will be ignored on save).
                </span>
              )}
          </label>
        </div>
      </section>
    </div>
  );
}
