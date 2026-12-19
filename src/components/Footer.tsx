import { Instagram, Mail, MapPin, Phone, Volume2, VolumeX } from "lucide-react";
import { useApp } from "../contexts/AppContext";
import { FARM_INFO } from "../data/catalog";
import { TikTokIcon } from "./Icons";

export function Footer() {
  const { farmSettings, isMuted, toggleMute, playClick, setPrivacyModalOpen } = useApp();

  return (
    <footer id="contact" className="bg-[#0D0D0D] text-white pt-16 pb-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 pb-12 border-b border-neutral-800">
          <div>
            <h3 className="font-serif text-xl sm:text-2xl font-bold tracking-[0.06em] mb-4">
              {farmSettings.brandName}
            </h3>
            <p className="text-neutral-400 text-sm leading-relaxed max-w-sm mb-6">
              The ultimate destination for premium peafowl. Offering world-class peacock sales,
              expert breeding, and elite stud services across Pakistan.
            </p>
            <div className="flex items-center gap-4">
              <a
                href={FARM_INFO.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => playClick()}
                className="text-neutral-400 hover:text-white transition-colors p-2 -ml-2"
                aria-label="Follow Razzaq Jathool Birds on Instagram"
              >
                <Instagram className="w-5 h-5" />
              </a>
              <a
                href={FARM_INFO.tiktokUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => playClick()}
                className="text-neutral-400 hover:text-white transition-colors p-2"
                aria-label="Follow Razzaq Jathool Birds on TikTok"
              >
                <TikTokIcon className="w-5 h-5" />
              </a>
            </div>
          </div>

          <div>
            <h4 className="font-serif text-lg font-semibold tracking-[0.04em] mb-5">
              Quick Links
            </h4>
            <ul className="space-y-3 text-sm text-neutral-400">
              <li>
                <a href="#collections" className="hover:text-white transition-colors">
                  Shop Collections
                </a>
              </li>
              <li>
                <a href="#stud-services" className="hover:text-white transition-colors">
                  Stud Services
                </a>
              </li>
              <li>
                <a href="#farm-tour" className="hover:text-white transition-colors">
                  Farm Tour
                </a>
              </li>
              <li>
                <a href="#pricing" className="hover:text-white transition-colors">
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
            <ul className="space-y-4 text-sm text-neutral-400">
              <li className="flex items-start gap-3">
                <Phone className="w-4 h-4 mt-0.5 text-[#D4AF37] shrink-0" />
                <a
                  href={`tel:${farmSettings.contactPhone.replace(/\s+/g, "")}`}
                  className="hover:text-white transition-colors tabular-nums"
                >
                  {farmSettings.contactPhone}
                </a>
              </li>
              <li className="flex items-start gap-3">
                <Mail className="w-4 h-4 mt-0.5 text-[#D4AF37] shrink-0" />
                <a
                  href={`mailto:${farmSettings.contactEmail}`}
                  className="hover:text-white transition-colors break-all"
                >
                  {farmSettings.contactEmail}
                </a>
              </li>
              <li className="flex items-start gap-3">
                <MapPin className="w-4 h-4 mt-0.5 text-[#D4AF37] shrink-0" />
                <span>{farmSettings.location}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs sm:text-sm text-neutral-400">
          <div className="text-center sm:text-left space-y-1">
            <p>© {new Date().getFullYear()} {FARM_INFO.brandName}. All Rights Reserved.</p>
            <p className="text-xs tracking-wide text-neutral-500">
              Managed By{" "}
              <span className="text-[#D4AF37] font-semibold">{FARM_INFO.manager}</span>
            </p>
          </div>

          <button
            type="button"
            onClick={() => toggleMute()}
            className="inline-flex items-center gap-2 text-xs text-neutral-400 hover:text-white transition-colors py-2 px-3 rounded-lg border border-neutral-800 hover:border-neutral-700"
          >
            {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            <span>{isMuted ? "Sound Off" : "Sound On"}</span>
          </button>
        </div>
      </div>
    </footer>
  );
}
