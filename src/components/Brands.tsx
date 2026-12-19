import { BLOODLINES } from "../data/catalog";
import { useApp } from "../contexts/AppContext";

interface BrandsProps {
  onSelectBloodline: (collectionId: string) => void;
}

export function Brands({ onSelectBloodline }: BrandsProps) {
  const { playClick } = useApp();

  return (
    <section className="py-12 md:py-14 bg-white border-b border-neutral-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8">
          <h2 className="font-serif text-xl sm:text-2xl font-semibold text-[#0D0D0D] tracking-[0.04em]">
            Premium Bloodlines
          </h2>
        </div>

        <div className="flex flex-wrap justify-center items-center gap-x-8 gap-y-4 md:gap-x-14">
          {BLOODLINES.map((line) => (
            <button
              key={line.name}
              type="button"
              onClick={() => {
                playClick();
                onSelectBloodline(line.targetCollectionId);
              }}
              className="font-serif text-lg sm:text-xl md:text-2xl font-semibold text-neutral-400 hover:text-[#0D0D0D] transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A434] rounded px-1.5 py-1"
            >
              {line.name}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
