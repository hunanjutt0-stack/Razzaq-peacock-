import { useState } from "react";
import { useApp } from "../contexts/AppContext";
import { buildWhatsAppUrl, FARM_INFO, HERO_IMAGE } from "../data/catalog";
import { WhatsAppIcon } from "./Icons";

export function Hero() {
  const { user, playClick, setAuthModalOpen } = useApp();
  const [imgError, setImgError] = useState(false);

  const orderUrl = buildWhatsAppUrl(
    `Hello ${FARM_INFO.brandName}, I am interested in placing an order for a Peacock. Please provide more details.`,
  );

  return (
    <section
      id="top"
      className="relative w-full h-[70vh] min-h-[520px] max-h-[820px] flex items-center justify-center overflow-hidden bg-[#101412]"
    >
      {!imgError ? (
        <img
          src={HERO_IMAGE}
          alt="Majestic Indian Blue peacock standing on a garden stone wall at golden hour"
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="absolute inset-0 w-full h-full object-cover object-[center_35%]"
        />
      ) : (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-br from-[#0d1f18] via-[#11191a] to-[#0a0a0a]"
        />
      )}

      {/* Measured contrast scrim */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/45 to-black/30"
      />

      <div className="relative z-10 max-w-3xl mx-auto px-6 text-center">
        <p className="text-xs sm:text-sm font-medium text-[#E5C96E] tracking-[0.14em] mb-4">
          {FARM_INFO.location}
        </p>

        <h1 className="font-serif text-[clamp(2.5rem,5.2vw,4.5rem)] leading-[1.08] font-semibold text-white tracking-[0.02em] mb-5">
          Majesty &amp; Grace
        </h1>

        <p className="text-neutral-200 text-base sm:text-lg md:text-[1.15rem] leading-relaxed font-normal max-w-2xl mx-auto mb-9">
          Welcome to the premier Peacock Sales and Stud Farm. Experience the pinnacle of avian
          elegance with our world-class peafowl bloodlines.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          {!user ? (
            <button
              type="button"
              onClick={() => {
                playClick();
                setAuthModalOpen(true);
              }}
              className="w-full sm:w-auto px-7 py-3.5 bg-white text-[#0D0D0D] text-sm font-semibold tracking-wide rounded-lg hover:bg-neutral-100 transition-colors whitespace-nowrap min-h-[46px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]"
            >
              Login to Order
            </button>
          ) : (
            <a
              href={orderUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => playClick()}
              className="w-full sm:w-auto px-7 py-3.5 bg-[#1F9D55] text-white text-sm font-semibold tracking-wide rounded-lg hover:bg-[#198246] transition-colors inline-flex items-center justify-center gap-2.5 whitespace-nowrap min-h-[46px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]"
            >
              <WhatsAppIcon className="w-4 h-4" />
              Order on WhatsApp
            </a>
          )}

          <a
            href="#collections"
            onClick={() => playClick()}
            className="w-full sm:w-auto px-7 py-3.5 border border-white/50 text-white text-sm font-medium tracking-wide rounded-lg hover:bg-white/10 transition-colors whitespace-nowrap min-h-[46px] flex items-center justify-center"
          >
            Explore Collections
          </a>
        </div>
      </div>
    </section>
  );
}
