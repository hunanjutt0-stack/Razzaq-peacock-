import { useState } from "react";
import { ShieldCheck, Truck, MapPin, Feather } from "lucide-react";
import { useApp } from "../contexts/AppContext";
import { buildSiteWhatsAppUrl } from "../lib/applySiteTheme";
import { WhatsAppIcon } from "./Icons";

const GALLERY_ITEMS = [
  {
    src: "/src/assets/images/hero_peacock_1797658095548.jpg",
    title: "Golden Hour Train",
    caption: "Mature Indian Blue cock in full display",
  },
  {
    src: "/src/assets/images/collection_indian_blue_1797658096058.jpg",
    title: "Indian Blue Line",
    caption: "Deep iridescent neck & symmetrical eye spots",
  },
  {
    src: "/src/assets/images/collection_white_peacock_1797658096375.jpg",
    title: "Pure White Peafowl",
    caption: "Pristine snow-white plumage maintained in clean aviaries",
  },
  {
    src: "/src/assets/images/collection_spalding_java_1797658096031.jpg",
    title: "Spalding & Java Green",
    caption: "Tall upright stance and rich bronze-green sheen",
  },
  {
    src: "/src/assets/images/collection_breeding_pairs_1797658097226.jpg",
    title: "Proven Breeding Pairs",
    caption: "Bonded adult trios and pairs selected for fertility",
  },
  {
    src: "/src/assets/images/collection_peachicks_eggs_1797658096852.jpg",
    title: "Peachicks & Hatching Eggs",
    caption: "Seasonal fertility checks & careful incubation care",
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
  const [failed, setFailed] = useState<Record<string, boolean>>({});
  return (
    <section
      id="gallery"
      className="py-16 md:py-24 border-b border-neutral-200/70"
      style={{ backgroundColor: "var(--surface)", color: "var(--text)" }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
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
          {GALLERY_ITEMS.map((item) => (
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
