import { useState } from "react";
import { Check, X } from "lucide-react";
import { useApp } from "../contexts/AppContext";
import { buildSiteWhatsAppUrl } from "../lib/applySiteTheme";
import { WhatsAppIcon } from "./Icons";

export function CollectionModal() {
  const {
    user,
    farmSettings,
    siteConfig,
    playClick,
    selectedCollection,
    setSelectedCollection,
    setAuthModalOpen,
    openOrderPaymentModal,
  } = useApp();
  const [imgError, setImgError] = useState(false);

  if (!selectedCollection) return null;

  const canSeePrice = Boolean(user || farmSettings.showPricesToGuests || !farmSettings.requireLoginForPrices);
  const parsedFallbackPrice = Number(
    selectedCollection.priceRange.replace(/,/g, "").match(/\d+/)?.[0] || 25000,
  );
  const unitPricePKR = selectedCollection.pricePKR ?? parsedFallbackPrice;

  const orderUrl = buildSiteWhatsAppUrl(
    siteConfig,
    `Hello ${siteConfig.branding.siteTitle}, I am interested in ${selectedCollection.name} (${selectedCollection.bloodline}). Please share availability and pricing.`,
  );

  return (
    <div
      className="fixed inset-0 z-[110] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
      onClick={() => setSelectedCollection(null)}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="collection-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-2xl max-w-3xl w-full overflow-hidden shadow-2xl grid grid-cols-1 md:grid-cols-2 relative animate-[fadeIn_0.18s_ease-out] max-h-[92vh]"
      >
        <button
          type="button"
          onClick={() => {
            playClick();
            setSelectedCollection(null);
          }}
          aria-label="Close details"
          className="absolute top-4 right-4 z-10 w-9 h-9 rounded-full bg-white/90 text-neutral-700 hover:text-black flex items-center justify-center shadow-sm transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="aspect-square md:aspect-auto bg-neutral-100 overflow-hidden">
          {!imgError ? (
            <img
              src={selectedCollection.image}
              alt={selectedCollection.name}
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center p-8 text-center bg-neutral-200">
              <span className="font-serif text-xl text-neutral-600">
                {selectedCollection.name}
              </span>
            </div>
          )}
        </div>

        <div className="p-6 sm:p-8 flex flex-col overflow-y-auto">
          <div className="flex items-center gap-2 text-xs text-neutral-500 mb-2">
            <span>{selectedCollection.subtitle}</span>
            <span aria-hidden="true">·</span>
            <span>{selectedCollection.availability}</span>
          </div>

          <h2
            id="collection-modal-title"
            className="font-serif text-2xl sm:text-3xl font-semibold text-[#0D0D0D] mb-2"
          >
            {selectedCollection.name}
          </h2>

          <div className="text-xs text-neutral-500 mb-5 flex flex-wrap items-center gap-x-2 gap-y-1">
            <span>{selectedCollection.ageStage}</span>
            <span aria-hidden="true">·</span>
            <span>{selectedCollection.origin}</span>
          </div>

          <p className="text-sm text-neutral-600 leading-relaxed mb-6">
            {selectedCollection.description}
          </p>

          <ul className="space-y-2.5 mb-6">
            {selectedCollection.highlights.map((note) => (
              <li key={note} className="flex items-start gap-2.5 text-sm text-neutral-700">
                <Check className="w-4 h-4 text-[#C9A434] shrink-0 mt-0.5" />
                <span>{note}</span>
              </li>
            ))}
          </ul>

          <div className="mt-auto pt-5 border-t border-neutral-100">
            <div className="flex items-baseline justify-between mb-4">
              <span className="text-xs text-neutral-500">Reference Range</span>
              {canSeePrice ? (
                <span className="text-base font-semibold text-[#0D0D0D] tabular-nums">
                  {selectedCollection.priceRange}
                </span>
              ) : (
                <span className="text-sm text-neutral-500">Sign in to reveal</span>
              )}
            </div>

            {!user ? (
              <button
                type="button"
                onClick={() => {
                  playClick();
                  setSelectedCollection(null);
                  setAuthModalOpen(true);
                }}
                className="w-full py-3 px-4 bg-[#0D0D0D] text-white text-sm font-medium rounded-lg hover:bg-neutral-800 transition-colors min-h-[44px]"
              >
                Login to View Price &amp; Order
              </button>
            ) : (
              <div className="space-y-2.5">
                {selectedCollection.inStock !== false && (
                  <button
                    type="button"
                    onClick={() => {
                      playClick();
                      const draft = {
                        itemName: selectedCollection.name,
                        itemType: "bird" as const,
                        unitPricePKR,
                        quantity: 1,
                      };
                      setSelectedCollection(null);
                      openOrderPaymentModal(draft);
                    }}
                    className="w-full py-3 px-4 bg-[#0D0D0D] text-white text-sm font-medium rounded-lg hover:bg-neutral-800 transition-colors min-h-[44px]"
                  >
                    Order via EasyPaisa
                  </button>
                )}
                <a
                  href={orderUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => playClick()}
                  className="w-full py-2.5 px-4 text-white text-sm font-medium hover:opacity-90 transition-opacity inline-flex items-center justify-center gap-2 min-h-[42px]"
                  style={{
                    backgroundColor: "var(--bg-secondary)",
                    borderRadius: "var(--btn-radius)",
                  }}
                >
                  <WhatsAppIcon className="w-4 h-4" />
                  {siteConfig.branding.primaryCtaText}
                </a>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
