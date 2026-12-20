import { useEffect, useState } from "react";
import { useApp } from "../contexts/AppContext";
import { buildSiteWhatsAppUrl } from "../lib/applySiteTheme";
import { WhatsAppIcon } from "./Icons";

export function Hero() {
  const { user, siteConfig, playClick, setAuthModalOpen } = useApp();
  const [imgError, setImgError] = useState(false);

  const heroImageUrl = siteConfig.branding.heroImageUrl;

  useEffect(() => {
    setImgError(false);
  }, [heroImageUrl]);

  const orderUrl = buildSiteWhatsAppUrl(
    siteConfig,
    `Hello ${siteConfig.branding.siteTitle}, I am interested in placing an order for a Peacock. Please provide more details.`,
  );

  return (
    <section
      id="top"
      className="relative w-full max-w-full scroll-mt-20 overflow-hidden lg:h-[70vh] lg:min-h-[560px] lg:max-h-[820px] lg:flex lg:items-center lg:justify-center"
      style={{ backgroundColor: "var(--bg-primary)" }}
    >
      {/* Wide 16:9 landscape photo frame on mobile & tablet; full-bleed background on desktop */}
      <div className="relative w-full aspect-[16/9] min-h-[260px] max-h-[460px] overflow-hidden lg:absolute lg:inset-0 lg:aspect-auto lg:min-h-0 lg:max-h-none">
        {!imgError && heroImageUrl ? (
          <img
            src={heroImageUrl}
            alt={siteConfig.branding.heroTitle || siteConfig.branding.siteTitle}
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="w-full h-full object-cover object-[75%_25%] lg:object-[center_35%]"
          />
        ) : (
          <div
            aria-hidden="true"
            className="w-full h-full bg-gradient-to-br from-[#0d1f18] via-[#11191a] to-[#0a0a0a]"
          />
        )}

        {/* Subtle bottom fade into the dark hero panel on mobile & tablet */}
        <div
          aria-hidden="true"
          className="absolute inset-0 lg:hidden"
          style={{
            background:
              "linear-gradient(to top, var(--bg-primary) 0%, rgba(0,0,0,0.22) 34%, rgba(0,0,0,0.12) 100%)",
          }}
        />

        {/* Desktop configurable contrast scrim */}
        <div
          aria-hidden="true"
          className="hidden lg:block absolute inset-0"
          style={{
            backgroundColor: "#000000",
            opacity: siteConfig.theme.heroOverlayOpacity,
          }}
        />
      </div>

      <div className="relative z-10 w-full max-w-3xl mx-auto px-5 sm:px-6 pt-3 pb-12 sm:pt-5 sm:pb-14 lg:py-0 text-center">
        {siteConfig.branding.locationText && (
          <p
            className="text-xs sm:text-sm font-medium tracking-[0.14em] mb-3 sm:mb-4"
            style={{ color: "var(--accent)" }}
          >
            {siteConfig.branding.locationText}
          </p>
        )}

        <h1 className="font-serif text-[clamp(2.25rem,7.5vw,4.5rem)] leading-[1.1] font-semibold text-white tracking-[0.02em] mb-4 sm:mb-5 break-words">
          {siteConfig.branding.heroTitle}
        </h1>

        <p className="text-neutral-200 lg:text-neutral-100 text-[15px] sm:text-lg md:text-[1.15rem] leading-relaxed font-normal max-w-2xl mx-auto mb-8 sm:mb-9">
          {siteConfig.branding.heroSubtitle}
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 sm:gap-4">
          {!user ? (
            <button
              type="button"
              onClick={() => {
                playClick();
                setAuthModalOpen(true);
              }}
              className="w-full sm:w-auto px-7 py-3.5 bg-white text-[#0D0D0D] text-sm font-semibold tracking-wide hover:bg-neutral-100 transition-colors whitespace-nowrap min-h-[46px] focus-visible:outline-none focus-visible:ring-2"
              style={{ borderRadius: "var(--btn-radius)" }}
            >
              Login to Order
            </button>
          ) : (
            <a
              href={orderUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => playClick()}
              className="w-full sm:w-auto px-7 py-3.5 text-white text-sm font-semibold tracking-wide hover:opacity-90 transition-opacity inline-flex items-center justify-center gap-2.5 whitespace-nowrap min-h-[46px] focus-visible:outline-none focus-visible:ring-2"
              style={{
                backgroundColor: "var(--bg-secondary)",
                borderRadius: "var(--btn-radius)",
              }}
            >
              <WhatsAppIcon className="w-4 h-4" />
              {siteConfig.branding.primaryCtaText}
            </a>
          )}

          <a
            href="#collections"
            onClick={() => playClick()}
            className="w-full sm:w-auto px-7 py-3.5 border border-white/50 text-white text-sm font-medium tracking-wide hover:bg-white/10 transition-colors whitespace-nowrap min-h-[46px] flex items-center justify-center"
            style={{ borderRadius: "var(--btn-radius)" }}
          >
            {siteConfig.branding.secondaryCtaText}
          </a>
        </div>
      </div>
    </section>
  );
}
