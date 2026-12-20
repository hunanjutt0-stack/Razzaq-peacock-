import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { useApp } from "../contexts/AppContext";
import { buildSiteWhatsAppUrl } from "../lib/applySiteTheme";
import { type CollectionItem } from "../data/catalog";
import { WhatsAppIcon } from "./Icons";

type FilterCategory = "all" | "peafowl" | "breeding";

interface CollectionsProps {
  highlightedId: string | null;
  onClearHighlight: () => void;
}

const FILTERS: { value: FilterCategory; label: string }[] = [
  { value: "all", label: "All Collections" },
  { value: "peafowl", label: "Peafowl" },
  { value: "breeding", label: "Breeding & Eggs" },
];

export function Collections({ highlightedId, onClearHighlight }: CollectionsProps) {
  const {
    user,
    farmSettings,
    siteConfig,
    displayCollections,
    playClick,
    setAuthModalOpen,
    setSelectedCollection,
  } = useApp();
  const [filter, setFilter] = useState<FilterCategory>("all");
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const canSeePrice = Boolean(user || farmSettings.showPricesToGuests || !farmSettings.requireLoginForPrices);

  const visibleItems =
    filter === "all"
      ? displayCollections
      : displayCollections.filter((item) => item.category === filter);

  const handleOpenDetail = (item: CollectionItem) => {
    playClick();
    onClearHighlight();
    setSelectedCollection(item);
  };

  return (
    <section
      id="collections"
      className="py-16 md:py-24"
      style={{ backgroundColor: "var(--surface)", color: "var(--text)" }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold tracking-[0.02em]">
              Our Collections
            </h2>
            <p
              className="text-sm sm:text-base mt-2 max-w-xl leading-relaxed"
              style={{ color: "var(--text-muted)" }}
            >
              Hand-raised mature cocks, rare colour mutations, proven breeding pairs, and seasonal
              fertile eggs from our {siteConfig.branding.locationText || "Sangla Hill"} aviaries.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Filter collections"
            className="inline-flex items-center gap-1 p-1 bg-neutral-200/70 self-start md:self-auto max-w-full overflow-x-auto hide-scrollbar"
            style={{ borderRadius: "var(--btn-radius)" }}
          >
            {FILTERS.map((tab) => (
              <button
                key={tab.value}
                type="button"
                role="tab"
                aria-selected={filter === tab.value}
                onClick={() => {
                  playClick();
                  onClearHighlight();
                  setFilter(tab.value);
                }}
                className={`px-3.5 py-2 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 min-h-[36px] ${
                  filter === tab.value
                    ? "bg-white text-[#0D0D0D] shadow-sm"
                    : "text-neutral-600 hover:text-[#0D0D0D]"
                }`}
                style={{ borderRadius: "var(--btn-radius)" }}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {visibleItems.map((item) => {
            const isHighlighted = highlightedId === item.id;
            const orderUrl = buildSiteWhatsAppUrl(
              siteConfig,
              `Hello ${siteConfig.branding.siteTitle}, I am interested in placing an order for ${item.name}. Please provide more details.`,
            );

            return (
              <article
                key={item.id}
                id={`collection-${item.id}`}
                onClick={() => handleOpenDetail(item)}
                className={`group flex flex-col cursor-pointer transition-transform duration-200 hover:-translate-y-0.5 bg-white overflow-hidden border ${
                  isHighlighted ? "ring-1" : "border-neutral-200/80 hover:border-neutral-300"
                }`}
                style={{
                  borderRadius: "var(--radius)",
                  ...(isHighlighted
                    ? { borderColor: "var(--accent)", boxShadow: "0 0 0 1px var(--accent)" }
                    : {}),
                }}
              >
                <div className="relative aspect-square w-full overflow-hidden bg-neutral-100">
                  {!failedImages[item.id] ? (
                    <img
                      src={item.image}
                      alt={item.name}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedImages((prev) => ({
                          ...prev,
                          [item.id]: true,
                        }))
                      }
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-neutral-200 via-neutral-100 to-neutral-200 flex items-center justify-center p-6 text-center">
                      <span className="font-serif text-xl text-neutral-600">{item.name}</span>
                    </div>
                  )}
                </div>

                <div className="p-6 flex flex-col flex-1">
                  <div className="flex items-center gap-2 text-xs mb-2" style={{ color: "var(--text-muted)" }}>
                    <span>{item.subtitle}</span>
                    <span aria-hidden="true">·</span>
                    <span>{item.availability}</span>
                  </div>

                  <div className="flex items-start justify-between gap-2 mb-2">
                    <h3 className="font-serif text-xl font-semibold transition-colors">
                      {item.name}
                    </h3>
                    <ArrowUpRight className="w-4 h-4 text-neutral-400 shrink-0 mt-1 transition-colors" />
                  </div>

                  {canSeePrice ? (
                    <p className="text-sm font-medium tabular-nums mb-5">
                      {item.priceRange}
                    </p>
                  ) : (
                    <p className="text-sm mb-5" style={{ color: "var(--text-muted)" }}>
                      {item.ageStage} · Member pricing
                    </p>
                  )}

                  <div className="mt-auto">
                    {!user ? (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          playClick();
                          setAuthModalOpen(true);
                        }}
                        className="w-full py-2.5 px-4 bg-neutral-100 text-neutral-900 text-xs sm:text-sm font-medium hover:bg-neutral-900 hover:text-white transition-colors whitespace-nowrap min-h-[42px]"
                        style={{ borderRadius: "var(--btn-radius)" }}
                      >
                        Login to View Price
                      </button>
                    ) : (
                      <a
                        href={orderUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => {
                          e.stopPropagation();
                          playClick();
                        }}
                        className="w-full py-2.5 px-4 text-white text-xs sm:text-sm font-medium hover:opacity-90 transition-opacity inline-flex items-center justify-center gap-2 whitespace-nowrap min-h-[42px]"
                        style={{
                          backgroundColor: "var(--bg-secondary)",
                          borderRadius: "var(--btn-radius)",
                        }}
                      >
                        <WhatsAppIcon className="w-4 h-4" />
                        {siteConfig.branding.primaryCtaText}
                      </a>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        <div className="mt-14 text-center">
          <button
            type="button"
            onClick={() => {
              playClick();
              onClearHighlight();
              setFilter("all");
              document.getElementById("collections")?.scrollIntoView({ behavior: "smooth" });
            }}
            className="px-7 py-3 text-white text-sm font-medium tracking-wide hover:opacity-90 transition-opacity whitespace-nowrap min-h-[44px]"
            style={{
              backgroundColor: "var(--bg-primary)",
              borderRadius: "var(--btn-radius)",
            }}
          >
            View All Collections
          </button>
        </div>
      </div>
    </section>
  );
}
