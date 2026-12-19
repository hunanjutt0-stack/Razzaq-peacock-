import { useMemo, useState } from "react";
import { ArrowLeft, ShieldCheck, Truck, MapPin, Feather } from "lucide-react";
import { useApp } from "../contexts/AppContext";
import { buildSiteWhatsAppUrl } from "../lib/applySiteTheme";
import { WhatsAppIcon } from "./Icons";
import galleryFeatherMacro from "../assets/images/gallery_feather_macro_1797686300756.jpg";
import galleryCourtyardAviary from "../assets/images/gallery_courtyard_aviary_1797686301622.jpg";
import galleryWhiteFanBack from "../assets/images/gallery_white_fan_back_1797686301858.jpg";
import galleryPiedPerch from "../assets/images/gallery_pied_perch_1797686301313.jpg";
import galleryCameoCouple from "../assets/images/gallery_cameo_couple_1797686302427.jpg";
import galleryDawnFlock from "../assets/images/gallery_dawn_flock_1797686302708.jpg";

const GALLERY_ITEMS = [
  {
    src: galleryFeatherMacro,
    filename: "gallery_feather_macro_1797686300756.jpg",
    title: "Iridescent Ocelli Detail",
    caption: "Morning light across mature sapphire and bronze train feathers",
  },
  {
    src: galleryCourtyardAviary,
    filename: "gallery_courtyard_aviary_1797686301622.jpg",
    title: "Main Aviary Courtyard",
    caption: "Shaded arches, clean stone water basins, and open flight space",
  },
  {
    src: galleryWhiteFanBack,
    filename: "gallery_white_fan_back_1797686301858.jpg",
    title: "Snow-White Plume Fan",
    caption: "Pure white cock framed against deep emerald sanctuary shrubs",
  },
  {
    src: galleryPiedPerch,
    filename: "gallery_pied_perch_1797686301313.jpg",
    title: "Pied Mutation on Perch",
    caption: "Striking royal blue and ivory plumage on natural timber roosts",
  },
  {
    src: galleryCameoCouple,
    filename: "gallery_cameo_couple_1797686302427.jpg",
    title: "Cameo Pair at Dusk",
    caption: "Rare fawn-bronze bloodline foraging across estate lawns",
  },
  {
    src: galleryDawnFlock,
    filename: "gallery_dawn_flock_1797686302708.jpg",
    title: "Sanctuary at Sunrise",
    caption: "Quiet morning mist over our Sangla Hill heritage gardens",
  },
];

const DELIVERY_STEPS = [
  {
    index: "01",
    icon: ShieldCheck,
    title: "Pre-Dispatch Health Check",
    description:
      "Every bird is inspected for alert posture, plumage condition, and hydration prior to packing.",
  },
  {
    index: "02",
    icon: Truck,
    title: "Climate-Conscious Crating",
    description:
      "Ventilated travel crates sized for safe standing clearance so birds travel calmly over distance.",
  },
  {
    index: "03",
    icon: MapPin,
    title: "Nationwide Pakistan Routes",
    description:
      "Direct dispatch coordination to Lahore, Islamabad, Faisalabad, Multan, Karachi, and nearby cities.",
  },
];

const TESTIMONIALS = [
  {
    quote:
      "The White Peafowl pair arrived in Islamabad calm and spotless. Exact match to the aviary video shared on WhatsApp.",
    name: "M. Kamran",
    city: "Islamabad",
  },
  {
    quote:
      "Honest guidance on pen space and feeding before purchase. Our Indian Blue cock settled into our farmhouse garden the same week.",
    name: "Tariq Mehmood",
    city: "Lahore",
  },
  {
    quote:
      "Strong bloodlines and straightforward booking. One of the cleanest private peacock setups we have visited in Punjab.",
    name: "Sajid Ali",
    city: "Faisalabad",
  },
];

export function AnnouncementBar() {
  const { siteConfig } = useApp();
  const { enabled, text } = siteConfig.branding.announcementBar;
  if (!enabled || !text.trim()) return null;

  return (
    <div
      className="w-full px-4 py-2 text-center text-xs sm:text-sm font-medium tracking-wide"
      style={{
        backgroundColor: "var(--bg-primary)",
        color: "var(--accent)",
      }}
    >
      <p className="max-w-7xl mx-auto truncate sm:whitespace-normal">{text}</p>
    </div>
  );
}

export function AboutSection() {
  const { siteConfig } = useApp();
  return (
    <section
      id="about"
      className="py-16 md:py-24 border-b border-neutral-200/70"
      style={{ backgroundColor: "var(--surface)", color: "var(--text)" }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
        <div className="lg:col-span-6">
          <p
            className="text-xs font-semibold tracking-[0.12em] uppercase mb-3 flex items-center gap-2"
            style={{ color: "var(--accent)" }}
          >
            <Feather className="w-3.5 h-3.5" />
            Sanctuary Heritage
          </p>
          <h2 className="text-3xl sm:text-4xl font-semibold leading-tight mb-5">
            Raised for Longevity, Temperament &amp; True Plumage
          </h2>
          <p
            className="text-base leading-relaxed mb-4"
            style={{ color: "var(--text-muted)" }}
          >
            Situated in {siteConfig.branding.locationText || "Sangla Hill, Punjab, Pakistan"},{" "}
            {siteConfig.branding.siteTitle} maintains shaded aviaries built around clean water,
            balanced nutrition, and low-stress breeding flocks.
          </p>
          <p className="text-sm sm:text-base leading-relaxed" style={{ color: "var(--text-muted)" }}>
            We work directly with private estate owners, farmhouses, and dedicated breeders so
            every bird leaves with practical care guidance and honest lineage context.
          </p>
        </div>

        <div className="lg:col-span-6 grid grid-cols-2 gap-4 sm:gap-6">
          <div
            className="bg-white border border-neutral-200/80 p-6 sm:p-7"
            style={{ borderRadius: "var(--radius)" }}
          >
            <p className="text-2xl sm:text-3xl font-semibold mb-1" style={{ color: "var(--text)" }}>
              6+
            </p>
            <p className="text-xs sm:text-sm" style={{ color: "var(--text-muted)" }}>
              Signature Bloodlines
            </p>
          </div>
          <div
            className="bg-white border border-neutral-200/80 p-6 sm:p-7"
            style={{ borderRadius: "var(--radius)" }}
          >
            <p className="text-2xl sm:text-3xl font-semibold mb-1" style={{ color: "var(--text)" }}>
              100%
            </p>
            <p className="text-xs sm:text-sm" style={{ color: "var(--text-muted)" }}>
              Direct Breeder Care
            </p>
          </div>
          <div
            className="col-span-2 p-6 sm:p-7 text-white"
            style={{
              backgroundColor: "var(--bg-primary)",
              borderRadius: "var(--radius)",
            }}
          >
            <p
              className="text-xs uppercase tracking-[0.1em] font-semibold mb-2"
              style={{ color: "var(--accent)" }}
            >
              Visit By Appointment
            </p>
            <p className="text-sm sm:text-base text-neutral-200 leading-relaxed">
              Inspect live birds, compare colour mutations side-by-side, and speak with our farm
              management before reserving your pair.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

export function DeliverySection() {
  const { siteConfig, playClick } = useApp();
  const waUrl = buildSiteWhatsAppUrl(
    siteConfig,
    `Assalam-o-Alaikum ${siteConfig.branding.siteTitle}, please share live bird delivery options for my city.`,
  );

  return (
    <section
      id="delivery"
      className="py-16 md:py-24 bg-white border-b border-neutral-200/70"
      style={{ color: "var(--text)" }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div className="max-w-xl">
            <p
              className="text-xs font-semibold tracking-[0.12em] uppercase mb-2"
              style={{ color: "var(--accent)" }}
            >
              Nationwide Dispatch
            </p>
            <h2 className="text-3xl sm:text-4xl font-semibold leading-tight">
              Safe Live-Bird Delivery Across Pakistan
            </h2>
          </div>

          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => playClick()}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 text-white text-sm font-medium transition-opacity hover:opacity-90 whitespace-nowrap self-start md:self-auto min-h-[44px]"
            style={{
              backgroundColor: "var(--bg-secondary)",
              borderRadius: "var(--btn-radius)",
            }}
          >
            <WhatsAppIcon className="w-4 h-4" />
            Check City Availability
          </a>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {DELIVERY_STEPS.map((step) => {
            const Icon = step.icon;
            return (
              <div
                key={step.index}
                className="p-6 sm:p-7 border border-neutral-200/80"
                style={{
                  backgroundColor: "var(--surface)",
                  borderRadius: "var(--radius)",
                }}
              >
                <div className="flex items-center justify-between mb-5">
                  <span
                    className="w-10 h-10 flex items-center justify-center border border-neutral-200 bg-white"
                    style={{ borderRadius: "var(--btn-radius)", color: "var(--accent)" }}
                  >
                    <Icon className="w-5 h-5" />
                  </span>
                  <span className="text-sm font-semibold tabular-nums" style={{ color: "var(--accent)" }}>
                    {step.index}
                  </span>
                </div>
                <h3 className="text-xl font-semibold mb-2">{step.title}</h3>
                <p className="text-sm leading-relaxed" style={{ color: "var(--text-muted)" }}>
                  {step.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function GallerySection() {
  const { displayCollections, siteConfig, navigateTo, playClick, route } = useApp();
  const [failed, setFailed] = useState<Record<string, boolean>>({});

  // Exclude any image URL or filename already rendered in Our Collections or Hero
  const visibleGalleryItems = useMemo(() => {
    const usedUrls = new Set<string>();
    const pushUrl = (raw?: string) => {
      if (!raw) return;
      const trimmed = raw.trim().toLowerCase();
      if (!trimmed) return;
      usedUrls.add(trimmed);
      const basename = trimmed.split("?")[0].split("/").pop();
      if (basename) usedUrls.add(basename);
    };

    displayCollections.forEach((item) => pushUrl(item.image));
    pushUrl(siteConfig.branding.heroImageUrl);

    return GALLERY_ITEMS.filter((item) => {
      const normalizedSrc = item.src.trim().toLowerCase();
      const normalizedFile = item.filename.trim().toLowerCase();
      return !usedUrls.has(normalizedSrc) && !usedUrls.has(normalizedFile);
    });
  }, [displayCollections, siteConfig.branding.heroImageUrl]);

  if (visibleGalleryItems.length === 0) return null;

  return (
    <section
      id="gallery"
      className="py-16 md:py-24 border-b border-neutral-200/70"
      style={{ backgroundColor: "var(--surface)", color: "var(--text)" }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {route === "/gallery" && (
          <div className="mb-8">
            <button
              type="button"
              onClick={() => {
                playClick();
                navigateTo("/");
              }}
              className="inline-flex items-center gap-2 text-sm font-medium text-neutral-600 hover:text-[#0D0D0D] transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Home
            </button>
          </div>
        )}
        <div className="text-center max-w-2xl mx-auto mb-12">
          <p
            className="text-xs font-semibold tracking-[0.12em] uppercase mb-2"
            style={{ color: "var(--accent)" }}
          >
            From The Aviaries
          </p>
          <h2 className="text-3xl sm:text-4xl font-semibold">Sanctuary Gallery</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {visibleGalleryItems.map((item) => (
            <figure
              key={item.title}
              className="group bg-white border border-neutral-200/80 overflow-hidden"
              style={{ borderRadius: "var(--radius)" }}
            >
              <div className="aspect-[4/3] w-full bg-neutral-100 overflow-hidden">
                {!failed[item.title] ? (
                  <img
                    src={item.src}
                    alt={item.title}
                    onError={() => setFailed((prev) => ({ ...prev, [item.title]: true }))}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center p-4 text-sm text-neutral-500">
                    {item.title}
                  </div>
                )}
              </div>
              <figcaption className="px-5 py-4">
                <p className="font-semibold text-sm sm:text-base">{item.title}</p>
                <p className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>
                  {item.caption}
                </p>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

export function TestimonialsSection() {
  return (
    <section
      id="testimonials"
      className="py-16 md:py-24 bg-white border-b border-neutral-200/70"
      style={{ color: "var(--text)" }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <p
            className="text-xs font-semibold tracking-[0.12em] uppercase mb-2"
            style={{ color: "var(--accent)" }}
          >
            Collector Notes
          </p>
          <h2 className="text-3xl sm:text-4xl font-semibold">Trusted by Bird Enthusiasts</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {TESTIMONIALS.map((item) => (
            <blockquote
              key={item.name}
              className="p-6 sm:p-7 border border-neutral-200/80 flex flex-col justify-between"
              style={{
                backgroundColor: "var(--surface)",
                borderRadius: "var(--radius)",
              }}
            >
              <p className="text-sm sm:text-base leading-relaxed mb-6">“{item.quote}”</p>
              <footer className="pt-4 border-t border-neutral-200/70 flex items-center justify-between text-xs">
                <span className="font-semibold">{item.name}</span>
                <span style={{ color: "var(--text-muted)" }}>{item.city}</span>
              </footer>
            </blockquote>
          ))}
        </div>
      </div>
    </section>
  );
}
