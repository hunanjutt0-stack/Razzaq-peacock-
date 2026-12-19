import { useApp } from "../contexts/AppContext";
import { buildWhatsAppUrl, FARM_INFO, STUD_PILLARS } from "../data/catalog";
import { WhatsAppIcon } from "./Icons";

export function StudServices() {
  const { playClick } = useApp();

  const tourUrl = buildWhatsAppUrl(
    `Hello ${FARM_INFO.brandName}, I would like to schedule a private farm tour at Sangla Hill, Punjab.`,
  );

  return (
    <section
      id="stud-services"
      className="py-16 md:py-24 bg-[#F2F1EC] border-y border-neutral-200/80"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          <div className="lg:col-span-5" id="farm-tour">
            <p className="text-xs font-medium text-[#8C6D14] tracking-[0.08em] mb-3">
              Sangla Hill · Punjab, Pakistan
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#0D0D0D] tracking-[0.02em] leading-tight mb-5">
              Heritage Stud Services &amp; Private Tours
            </h2>
            <p className="text-neutral-600 text-base leading-relaxed mb-8">
              Every bird at {FARM_INFO.brandName} is raised in spacious, shaded pens under direct
              breeder supervision. Whether expanding a private estate flock or pairing for show
              quality, we guide every step from selection to safe arrival.
            </p>

            <a
              href={tourUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => playClick()}
              className="inline-flex items-center justify-center gap-2.5 px-6 py-3 bg-[#0D0D0D] text-white text-sm font-medium rounded-lg hover:bg-neutral-800 transition-colors whitespace-nowrap min-h-[44px]"
            >
              <WhatsAppIcon className="w-4 h-4" />
              Schedule a Farm Visit
            </a>
          </div>

          <div className="lg:col-span-7 divide-y divide-neutral-300/70 border-t border-b border-neutral-300/70">
            {STUD_PILLARS.map((pillar) => (
              <div
                key={pillar.index}
                className="py-7 grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-6 items-baseline"
              >
                <span className="sm:col-span-2 font-serif text-lg font-semibold text-[#8C6D14] tabular-nums">
                  {pillar.index}
                </span>
                <div className="sm:col-span-10">
                  <h3 className="font-serif text-xl font-semibold text-[#0D0D0D] mb-2">
                    {pillar.title}
                  </h3>
                  <p className="text-neutral-600 text-sm sm:text-base leading-relaxed">
                    {pillar.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
