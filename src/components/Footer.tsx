import { Facebook, Instagram, Mail, MapPin, Phone, Volume2, VolumeX, Youtube } from "lucide-react";
import { useApp } from "../contexts/AppContext";
import { FARM_INFO } from "../data/catalog";
import { buildSiteWhatsAppUrl } from "../lib/applySiteTheme";
import { TelegramIcon, TikTokIcon, WhatsAppIcon } from "./Icons";

export function Footer() {
  const { siteConfig, isMuted, toggleMute, playClick, setPrivacyModalOpen, navigateTo } = useApp();
  const { branding, contact } = siteConfig;
  const waUrl = buildSiteWhatsAppUrl(siteConfig);

  const phoneDisplay = contact.phone || contact.whatsappDisplay || "+92 341 7975790";
  const emailDisplay = contact.email || FARM_INFO.email;
  const addressDisplay = contact.address || branding.locationText || FARM_INFO.location;

  return (
    <footer
      id="contact"
      className="text-white pt-16 pb-10"
      style={{ backgroundColor: "var(--bg-primary)" }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 pb-12 border-b border-white/15">
          <div>
            <h3 className="font-serif text-xl sm:text-2xl font-bold tracking-[0.06em] mb-4">
              {branding.siteTitle}
            </h3>
            <p className="text-neutral-300 text-sm leading-relaxed max-w-sm mb-6">
              {branding.footerText}
            </p>
            <div className="flex flex-wrap items-center gap-3">
              {contact.socialLinks.facebook && (
                <a
                  href={contact.socialLinks.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => playClick()}
                  className="text-neutral-300 hover:text-white transition-colors p-2"
                  aria-label={`Follow ${branding.siteTitle} on Facebook`}
                >
                  <Facebook className="w-5 h-5" />
                </a>
              )}
              {contact.socialLinks.instagram && (
                <a
                  href={contact.socialLinks.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => playClick()}
                  className="text-neutral-300 hover:text-white transition-colors p-2"
                  aria-label={`Follow ${branding.siteTitle} on Instagram`}
                >
                  <Instagram className="w-5 h-5" />
                </a>
              )}
              {contact.socialLinks.youtube && (
                <a
                  href={contact.socialLinks.youtube}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => playClick()}
                  className="text-neutral-300 hover:text-white transition-colors p-2"
                  aria-label={`Follow ${branding.siteTitle} on YouTube`}
                >
                  <Youtube className="w-5 h-5" />
                </a>
              )}
              {contact.socialLinks.tiktok && (
                <a
                  href={contact.socialLinks.tiktok}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => playClick()}
                  className="text-neutral-300 hover:text-white transition-colors p-2"
                  aria-label={`Follow ${branding.siteTitle} on TikTok`}
                >
                  <TikTokIcon className="w-5 h-5" />
                </a>
              )}
              {contact.socialLinks.telegram && (
                <a
                  href={contact.socialLinks.telegram}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => playClick()}
                  className="text-neutral-300 hover:text-white transition-colors p-2"
                  aria-label="Telegram"
                >
                  <TelegramIcon className="w-5 h-5" />
                </a>
              )}
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => playClick()}
                className="text-neutral-300 hover:text-white transition-colors p-2"
                aria-label={`Message ${branding.siteTitle} on WhatsApp`}
              >
                <WhatsAppIcon className="w-5 h-5" />
              </a>
            </div>
          </div>

          <div>
            <h4 className="font-serif text-lg font-semibold tracking-[0.04em] mb-5">
              Quick Links
            </h4>
            <ul className="space-y-3 text-sm text-neutral-300">
              <li>
                <a
                  href="#collections"
                  onClick={(e) => {
                    e.preventDefault();
                    playClick();
                    navigateTo("/", "collections");
                  }}
                  className="hover:text-white transition-colors"
                >
                  Shop Collections
                </a>
              </li>
              <li>
                <a
                  href="#stud-services"
                  onClick={(e) => {
                    e.preventDefault();
                    playClick();
                    navigateTo("/", "stud-services");
                  }}
                  className="hover:text-white transition-colors"
                >
                  Stud Services
                </a>
              </li>
              <li>
                <a
                  href="#farm-tour"
                  onClick={(e) => {
                    e.preventDefault();
                    playClick();
                    navigateTo("/", "farm-tour");
                  }}
                  className="hover:text-white transition-colors"
                >
                  Farm Tour
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => {
                    playClick();
                    navigateTo("/gallery");
                  }}
                  className="hover:text-white transition-colors"
                >
                  Sanctuary Gallery
                </button>
              </li>
              <li>
                <a
                  href="#pricing"
                  onClick={(e) => {
                    e.preventDefault();
                    playClick();
                    navigateTo("/", "pricing");
                  }}
                  className="hover:text-white transition-colors"
                >
                  VIP Memberships
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => {
                    playClick();
                    setPrivacyModalOpen(true);
                  }}
                  className="hover:text-white transition-colors"
                >
                  Privacy Policy
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-serif text-lg font-semibold tracking-[0.04em] mb-5">
              Contact Us
            </h4>
            <ul className="space-y-4 text-sm text-neutral-300">
              <li className="flex items-start gap-3">
                <WhatsAppIcon className="w-4 h-4 mt-0.5 shrink-0" />
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors tabular-nums"
                >
                  {contact.whatsappDisplay || phoneDisplay}
                </a>
              </li>
              <li className="flex items-start gap-3">
                <Phone className="w-4 h-4 mt-0.5 shrink-0" style={{ color: "var(--accent)" }} />
                <a
                  href={`tel:${phoneDisplay.replace(/\s+/g, "")}`}
                  className="hover:text-white transition-colors tabular-nums"
                >
                  {phoneDisplay}
                </a>
              </li>
              <li className="flex items-start gap-3">
                <Mail className="w-4 h-4 mt-0.5 shrink-0" style={{ color: "var(--accent)" }} />
                <a
                  href={`mailto:${emailDisplay}`}
                  className="hover:text-white transition-colors break-all"
                >
                  {emailDisplay}
                </a>
              </li>
              <li className="flex items-start gap-3">
                <MapPin className="w-4 h-4 mt-0.5 shrink-0" style={{ color: "var(--accent)" }} />
                <span>{addressDisplay}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs sm:text-sm text-neutral-300">
          <div className="text-center sm:text-left space-y-1">
            <p>© {new Date().getFullYear()} {branding.siteTitle}. All Rights Reserved.</p>
            <p className="text-xs tracking-wide text-neutral-400">
              Managed By{" "}
              <span className="font-semibold" style={{ color: "var(--accent)" }}>
                {FARM_INFO.manager}
              </span>
            </p>
          </div>

          <button
            type="button"
            onClick={() => toggleMute()}
            className="inline-flex items-center gap-2 text-xs text-neutral-300 hover:text-white transition-colors py-2 px-3 border border-white/20 hover:border-white/40"
            style={{ borderRadius: "var(--btn-radius)" }}
          >
            {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            <span>{isMuted ? "Sound Off" : "Sound On"}</span>
          </button>
        </div>
      </div>
    </footer>
  );
}
