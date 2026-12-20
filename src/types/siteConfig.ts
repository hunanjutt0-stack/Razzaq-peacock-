import { FARM_INFO, HERO_IMAGE } from "../data/catalog";

export type ThemePresetId = "emerald" | "gold" | "obsidian" | "ivory" | "custom";
export type ButtonStyleMode = "rounded" | "pill" | "sharp";

export type SectionKey =
  | "hero"
  | "bloodlines"
  | "collections"
  | "about"
  | "delivery"
  | "gallery"
  | "testimonials"
  | "studServices"
  | "pricing"
  | "footer"
  | "juttAi";

export interface ThemeConfig {
  preset: ThemePresetId;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  surfaceColor: string;
  textColor: string;
  mutedTextColor: string;
  fontHeading: string;
  fontBody: string;
  borderRadiusPx: number;
  heroOverlayOpacity: number;
  buttonStyle: ButtonStyleMode;
}

export interface AnnouncementBarConfig {
  enabled: boolean;
  text: string;
}

export interface BrandingConfig {
  siteTitle: string;
  verifiedBadge: boolean;
  locationText: string;
  heroTitle: string;
  heroSubtitle: string;
  heroImageUrl: string;
  primaryCtaText: string;
  secondaryCtaText: string;
  footerText: string;
  announcementBar: AnnouncementBarConfig;
}

export interface SocialLinksConfig {
  facebook: string;
  instagram: string;
  youtube: string;
  tiktok: string;
  telegram: string;
}

export interface ContactConfig {
  whatsappUrl: string;
  whatsappDisplay: string;
  email: string;
  phone: string;
  address: string;
  socialLinks: SocialLinksConfig;
}

export interface SectionsConfig {
  order: SectionKey[];
  enabled: Record<SectionKey, boolean>;
}

export interface JuttAiFaqRule {
  id: string;
  keywords: string;
  replyEn: string;
  replyUr: string;
}

export interface JuttAiConfig {
  enabled: boolean;
  botName: string;
  subtitle: string;
  welcomeMessage: string;
  fallbackMessage: string;
  quickReplies: string[];
  faqRules: JuttAiFaqRule[];
}

export interface SeoConfig {
  metaTitle: string;
  metaDescription: string;
}

export interface AdsterraSlotConfig {
  enabled: boolean;
  code: string;
}

export interface AdsterraConfig {
  enabled: boolean;
  hideForPaidUsers: boolean;
  slots: {
    nativeBanner: AdsterraSlotConfig;
    banner300x250: AdsterraSlotConfig;
    socialBar: AdsterraSlotConfig;
  };
}

export interface SiteConfig {
  theme: ThemeConfig;
  branding: BrandingConfig;
  contact: ContactConfig;
  sections: SectionsConfig;
  juttAi: JuttAiConfig;
  seo: SeoConfig;
  adsterra: AdsterraConfig;
  updatedAt?: unknown;
  updatedBy?: string;
}

export const SECTION_METADATA: Record<SectionKey, { label: string; description: string }> = {
  hero: {
    label: "Hero Banner",
    description: "Top full-bleed showcase with headline, background image, and order buttons.",
  },
  bloodlines: {
    label: "Premium Bloodlines",
    description: "Horizontal signature bloodline strip linking directly into collections.",
  },
  collections: {
    label: "Collections / Breeds",
    description: "Live catalog grid with category filters, member pricing, and WhatsApp CTA.",
  },
  about: {
    label: "About / Farm Story",
    description: "Concise editorial introduction to the Sangla Hill sanctuary and heritage care.",
  },
  delivery: {
    label: "Delivery Info",
    description: "Nationwide Pakistan safe live-bird transport steps and dispatch guidance.",
  },
  gallery: {
    label: "Gallery",
    description: "Curated aviary photography grid highlighting mature plumage and breeding pairs.",
  },
  testimonials: {
    label: "Testimonials",
    description: "Collector feedback notes from private estates and breeders across Pakistan.",
  },
  studServices: {
    label: "Stud Services & Tours",
    description: "Heritage pairing pillars and private farm tour appointment booking form.",
  },
  pricing: {
    label: "VIP Memberships",
    description: "Monthly and yearly EasyPaisa VIP membership tiers.",
  },
  footer: {
    label: "Contact / Footer",
    description: "Dark luxury footer with contact details, social links, and quick navigation.",
  },
  juttAi: {
    label: "JUTT AI Widget",
    description: "Floating Farm Concierge assistant supporting English and Roman Urdu.",
  },
};

export const HEADING_FONT_PRESETS: { label: string; value: string; googleParam: string }[] = [
  { label: "Playfair Display", value: "Playfair Display", googleParam: "Playfair+Display:wght@500;600;700" },
  { label: "Cormorant Garamond", value: "Cormorant Garamond", googleParam: "Cormorant+Garamond:wght@500;600;700" },
  { label: "Lora", value: "Lora", googleParam: "Lora:wght@500;600;700" },
  { label: "Libre Baskerville", value: "Libre Baskerville", googleParam: "Libre+Baskerville:wght@400;700" },
  { label: "Cinzel", value: "Cinzel", googleParam: "Cinzel:wght@500;600;700" },
];

export const BODY_FONT_PRESETS: { label: string; value: string; googleParam: string }[] = [
  { label: "Plus Jakarta Sans", value: "Plus Jakarta Sans", googleParam: "Plus+Jakarta+Sans:wght@400;500;600;700" },
  { label: "Inter", value: "Inter", googleParam: "Inter:wght@400;500;600;700" },
  { label: "DM Sans", value: "DM Sans", googleParam: "DM+Sans:wght@400;500;600;700" },
  { label: "Manrope", value: "Manrope", googleParam: "Manrope:wght@400;500;600;700" },
  { label: "Outfit", value: "Outfit", googleParam: "Outfit:wght@400;500;600;700" },
];

export const THEME_PRESETS: Record<Exclude<ThemePresetId, "custom">, ThemeConfig> = {
  obsidian: {
    preset: "obsidian",
    primaryColor: "#0D0D0D",
    secondaryColor: "#1F9D55",
    accentColor: "#C9A434",
    surfaceColor: "#F9F9F7",
    textColor: "#111111",
    mutedTextColor: "#525252",
    fontHeading: "Playfair Display",
    fontBody: "Plus Jakarta Sans",
    borderRadiusPx: 12,
    heroOverlayOpacity: 0.52,
    buttonStyle: "rounded",
  },
  gold: {
    preset: "gold",
    primaryColor: "#1A140B",
    secondaryColor: "#B88A1E",
    accentColor: "#D4AF37",
    surfaceColor: "#FBF8F1",
    textColor: "#1F180D",
    mutedTextColor: "#6B5B40",
    fontHeading: "Cinzel",
    fontBody: "Plus Jakarta Sans",
    borderRadiusPx: 10,
    heroOverlayOpacity: 0.55,
    buttonStyle: "sharp",
  },
  emerald: {
    preset: "emerald",
    primaryColor: "#0E2920",
    secondaryColor: "#1F9D55",
    accentColor: "#C9A434",
    surfaceColor: "#F4F8F5",
    textColor: "#10211B",
    mutedTextColor: "#4A6158",
    fontHeading: "Cormorant Garamond",
    fontBody: "DM Sans",
    borderRadiusPx: 14,
    heroOverlayOpacity: 0.5,
    buttonStyle: "rounded",
  },
  ivory: {
    preset: "ivory",
    primaryColor: "#2C2925",
    secondaryColor: "#1F9D55",
    accentColor: "#A6862C",
    surfaceColor: "#FAF7F2",
    textColor: "#221F1B",
    mutedTextColor: "#6E665C",
    fontHeading: "Lora",
    fontBody: "Inter",
    borderRadiusPx: 16,
    heroOverlayOpacity: 0.42,
    buttonStyle: "pill",
  },
};

export const DEFAULT_SECTION_ORDER: SectionKey[] = [
  "hero",
  "bloodlines",
  "collections",
  "about",
  "delivery",
  "gallery",
  "testimonials",
  "studServices",
  "pricing",
  "footer",
  "juttAi",
];

export const DEFAULT_SITE_CONFIG: SiteConfig = {
  theme: { ...THEME_PRESETS.obsidian },
  branding: {
    siteTitle: FARM_INFO.brandName,
    verifiedBadge: true,
    locationText: FARM_INFO.location,
    heroTitle: "Majesty & Grace",
    heroSubtitle:
      "Welcome to the premier Peacock Sales and Stud Farm. Experience the pinnacle of avian elegance with our world-class peafowl bloodlines.",
    heroImageUrl: HERO_IMAGE,
    primaryCtaText: "Order on WhatsApp",
    secondaryCtaText: "Explore Collections",
    footerText:
      "The ultimate destination for premium peafowl. Offering world-class peacock sales, expert breeding, and elite stud services across Pakistan.",
    announcementBar: {
      enabled: false,
      text: "Seasonal hatching eggs & breeding pairs open for reservation — WhatsApp us today.",
    },
  },
  contact: {
    whatsappUrl: "https://wa.me/923417975790?s=t",
    whatsappDisplay: "+92 341 7975790",
    email: FARM_INFO.email,
    phone: "+92 341 7975790",
    address: FARM_INFO.location,
    socialLinks: {
      facebook: "",
      instagram: FARM_INFO.instagramUrl,
      youtube: "",
      tiktok: FARM_INFO.tiktokUrl,
      telegram: "",
    },
  },
  sections: {
    order: [...DEFAULT_SECTION_ORDER],
    enabled: {
      hero: true,
      bloodlines: true,
      collections: true,
      about: true,
      delivery: true,
      gallery: true,
      testimonials: true,
      studServices: true,
      pricing: true,
      footer: true,
      juttAi: true,
    },
  },
  juttAi: {
    enabled: true,
    botName: "JUTT AI",
    subtitle: "Farm Concierge · English & Roman Urdu",
    welcomeMessage:
      "Assalam-o-Alaikum! Welcome to Razzaq Jathol Birds. Ask me about our peafowl bloodlines, breeding pairs, nationwide delivery, or farm visits in English or Roman Urdu.",
    fallbackMessage:
      "For tailored quotes or custom requests, please click Order on WhatsApp (+92 341 7975790) and our team will assist you right away.",
    quickReplies: [
      "Which breeds are available?",
      "Do you deliver across Pakistan?",
      "White peacock ki price kaise pata chale?",
    ],
    faqRules: [
      {
        id: "delivery",
        keywords: "delivery, ship, cargo, lahore, karachi, islamabad, bhejte",
        replyEn:
          "We arrange safe, climate-conscious live bird transport across Pakistan. Click Order on WhatsApp (+92 341 7975790) with your city for dispatch availability.",
        replyUr:
          "Ji bilkul, hum pooray Pakistan mein safe aur climate-conscious delivery dete hain. Apne shehar ke saath WhatsApp (+92 341 7975790) par message karein.",
      },
      {
        id: "pricing",
        keywords: "price, rate, cost, qeemat, kitne",
        replyEn:
          "Please log in on the website to unlock reference prices, or click Order on WhatsApp (+92 341 7975790) for tailored quotes on specific birds and pairs.",
        replyUr:
          "Reference prices dekhne ke liye website par Login karein, ya exact quote ke liye Order on WhatsApp (+92 341 7975790) par rabta karein.",
      },
    ],
  },
  seo: {
    metaTitle: "Razzaq Jathol Birds - Exotic Excellence",
    metaDescription:
      "Ultra-premium peacock sales and exclusive stud farm services featuring majestic peafowl bloodlines in Sangla Hill, Punjab, Pakistan.",
  },
  adsterra: {
    enabled: false,
    hideForPaidUsers: true,
    slots: {
      nativeBanner: {
        enabled: true,
        code: `<script async fetchpriority="high" data-cfasync="false" src="https://bauval.org/21/7ed4e7c85c00bf0d6a2afc80371fe44f"></script><div id="container-7ed4e7c85c00bf0d6a2afc80371fe44f"></div>`,
      },
      banner300x250: {
        enabled: true,
        code: `<script>atOptions = {'key':'431bbd8f87da045a2e77ec5e1ae917ba','format':'iframe','height':250,'width':300,'params':{}};</script><script data-cfasync="false" src="https://bauval.org/22/431bbd8f87da045a2e77ec5e1ae917ba"></script>`,
      },
      socialBar: {
        enabled: true,
        code: `<script data-cfasync="false" src="https://bauval.org/14/7a4b9e0205b100a2ed4aa2e86a5eea4e"></script>`,
      },
    },
  },
};

export function sanitizeHexColor(value: unknown, fallback: string): string {
  if (typeof value !== "string") return fallback;
  const trimmed = value.trim();
  if (/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(trimmed)) return trimmed;
  return fallback;
}

export function sanitizeSafeUrl(value: unknown, fallback: string): string {
  if (typeof value !== "string") return fallback;
  const trimmed = value.trim();
  if (!trimmed) return "";
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.toString();
    }
  } catch {
    return fallback;
  }
  return fallback;
}

export function sanitizeHttpUrl(value: unknown, fallback: string): string {
  if (typeof value !== "string") return fallback;
  const trimmed = value.trim();
  if (!trimmed) return "";
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.toString();
    }
  } catch {
    return fallback;
  }
  return fallback;
}

export function sanitizeHeadingFont(value: unknown, fallback: string): string {
  if (typeof value !== "string") return fallback;
  return HEADING_FONT_PRESETS.some((f) => f.value === value) ? value : fallback;
}

export function sanitizeBodyFont(value: unknown, fallback: string): string {
  if (typeof value !== "string") return fallback;
  return BODY_FONT_PRESETS.some((f) => f.value === value) ? value : fallback;
}

function asString(value: unknown, fallback: string, maxLen = 500): string {
  if (typeof value !== "string") return fallback;
  return value.trim().slice(0, maxLen);
}

function asBool(value: unknown, fallback: boolean): boolean {
  return typeof value === "boolean" ? value : fallback;
}

function asClampedNumber(value: unknown, fallback: number, min: number, max: number): number {
  const num = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.min(max, Math.max(min, num));
}

export function mergeSiteConfig(raw: unknown): SiteConfig {
  if (!raw || typeof raw !== "object") return structuredClone(DEFAULT_SITE_CONFIG);
  const src = raw as Partial<Record<keyof SiteConfig, Record<string, unknown>>>;
  const d = DEFAULT_SITE_CONFIG;

  const rawTheme = src.theme && typeof src.theme === "object" ? src.theme : {};
  const presetCandidate = rawTheme.preset;
  const preset: ThemePresetId =
    presetCandidate === "emerald" ||
    presetCandidate === "gold" ||
    presetCandidate === "obsidian" ||
    presetCandidate === "ivory" ||
    presetCandidate === "custom"
      ? presetCandidate
      : d.theme.preset;

  const btnCandidate = rawTheme.buttonStyle;
  const buttonStyle: ButtonStyleMode =
    btnCandidate === "rounded" || btnCandidate === "pill" || btnCandidate === "sharp"
      ? btnCandidate
      : d.theme.buttonStyle;

  const rawBranding = src.branding && typeof src.branding === "object" ? src.branding : {};
  const rawAnnouncement =
    rawBranding.announcementBar && typeof rawBranding.announcementBar === "object"
      ? (rawBranding.announcementBar as Record<string, unknown>)
      : {};

  const rawContact = src.contact && typeof src.contact === "object" ? src.contact : {};
  const rawSocial =
    rawContact.socialLinks && typeof rawContact.socialLinks === "object"
      ? (rawContact.socialLinks as Record<string, unknown>)
      : {};

  const rawSections = src.sections && typeof src.sections === "object" ? src.sections : {};
  const rawEnabled =
    rawSections.enabled && typeof rawSections.enabled === "object"
      ? (rawSections.enabled as Record<string, unknown>)
      : {};
  const enabled: Record<SectionKey, boolean> = { ...d.sections.enabled };
  for (const key of DEFAULT_SECTION_ORDER) {
    enabled[key] = asBool(rawEnabled[key], d.sections.enabled[key]);
  }
  const incomingOrder = Array.isArray(rawSections.order)
    ? rawSections.order.filter(
        (k): k is SectionKey =>
          typeof k === "string" && DEFAULT_SECTION_ORDER.includes(k as SectionKey),
      )
    : [];
  const uniqueOrder: SectionKey[] = [];
  for (const k of [...incomingOrder, ...DEFAULT_SECTION_ORDER]) {
    if (!uniqueOrder.includes(k)) uniqueOrder.push(k);
  }

  const rawAi = src.juttAi && typeof src.juttAi === "object" ? src.juttAi : {};
  const quickReplies = Array.isArray(rawAi.quickReplies)
    ? rawAi.quickReplies
        .filter((q): q is string => typeof q === "string" && q.trim().length > 0)
        .map((q) => q.trim().slice(0, 120))
        .slice(0, 8)
    : [...d.juttAi.quickReplies];

  const faqRules: JuttAiFaqRule[] = Array.isArray(rawAi.faqRules)
    ? rawAi.faqRules
        .filter((r): r is Record<string, unknown> => Boolean(r) && typeof r === "object")
        .map((r, idx) => ({
          id: asString(r.id, `faq-${idx + 1}`, 60),
          keywords: asString(r.keywords, "", 200),
          replyEn: asString(r.replyEn, "", 600),
          replyUr: asString(r.replyUr, "", 600),
        }))
        .filter((r) => r.keywords && (r.replyEn || r.replyUr))
        .slice(0, 30)
    : structuredClone(d.juttAi.faqRules);

  const rawSeo = src.seo && typeof src.seo === "object" ? src.seo : {};

  const rawAdsterra = src.adsterra && typeof src.adsterra === "object" ? src.adsterra : {};
  const rawAdSlots =
    rawAdsterra.slots && typeof rawAdsterra.slots === "object"
      ? (rawAdsterra.slots as Record<string, unknown>)
      : {};
  const parseSlot = (slotRaw: unknown, fallbackSlot: AdsterraSlotConfig): AdsterraSlotConfig => {
    const obj = slotRaw && typeof slotRaw === "object" ? (slotRaw as Record<string, unknown>) : {};
    return {
      enabled: asBool(obj.enabled, fallbackSlot.enabled),
      code:
        typeof obj.code === "string"
          ? obj.code.trim().slice(0, 5000)
          : fallbackSlot.code,
    };
  };

  return {
    theme: {
      preset,
      primaryColor: sanitizeHexColor(rawTheme.primaryColor, d.theme.primaryColor),
      secondaryColor: sanitizeHexColor(rawTheme.secondaryColor, d.theme.secondaryColor),
      accentColor: sanitizeHexColor(rawTheme.accentColor, d.theme.accentColor),
      surfaceColor: sanitizeHexColor(rawTheme.surfaceColor, d.theme.surfaceColor),
      textColor: sanitizeHexColor(rawTheme.textColor, d.theme.textColor),
      mutedTextColor: sanitizeHexColor(rawTheme.mutedTextColor, d.theme.mutedTextColor),
      fontHeading: sanitizeHeadingFont(rawTheme.fontHeading, d.theme.fontHeading),
      fontBody: sanitizeBodyFont(rawTheme.fontBody, d.theme.fontBody),
      borderRadiusPx: asClampedNumber(rawTheme.borderRadiusPx, d.theme.borderRadiusPx, 0, 28),
      heroOverlayOpacity: asClampedNumber(
        rawTheme.heroOverlayOpacity,
        d.theme.heroOverlayOpacity,
        0.15,
        0.85,
      ),
      buttonStyle,
    },
    branding: {
      siteTitle: (() => {
        const val = asString(rawBranding.siteTitle, d.branding.siteTitle, 80) || d.branding.siteTitle;
        const lower = val.toLowerCase();
        if (lower === "razzaq jathool birds" || lower === "razzaq peacock birds") {
          return "Razzaq Jathol Birds";
        }
        return val;
      })(),
      verifiedBadge: asBool(rawBranding.verifiedBadge, d.branding.verifiedBadge),
      locationText: asString(rawBranding.locationText, d.branding.locationText, 120),
      heroTitle: asString(rawBranding.heroTitle, d.branding.heroTitle, 100),
      heroSubtitle: asString(rawBranding.heroSubtitle, d.branding.heroSubtitle, 320),
      heroImageUrl: sanitizeSafeUrl(rawBranding.heroImageUrl, d.branding.heroImageUrl) || d.branding.heroImageUrl,
      primaryCtaText: asString(rawBranding.primaryCtaText, d.branding.primaryCtaText, 40) || d.branding.primaryCtaText,
      secondaryCtaText: asString(rawBranding.secondaryCtaText, d.branding.secondaryCtaText, 40) || d.branding.secondaryCtaText,
      footerText: asString(rawBranding.footerText, d.branding.footerText, 300),
      announcementBar: {
        enabled: asBool(rawAnnouncement.enabled, d.branding.announcementBar.enabled),
        text: asString(rawAnnouncement.text, d.branding.announcementBar.text, 180),
      },
    },
    contact: {
      whatsappUrl: sanitizeSafeUrl(rawContact.whatsappUrl, d.contact.whatsappUrl) || d.contact.whatsappUrl,
      whatsappDisplay: asString(rawContact.whatsappDisplay, d.contact.whatsappDisplay, 40),
      email: asString(rawContact.email, d.contact.email, 120),
      phone: asString(rawContact.phone, d.contact.phone, 40),
      address: asString(rawContact.address, d.contact.address, 160),
      socialLinks: {
        facebook: sanitizeHttpUrl(rawSocial.facebook, ""),
        instagram: sanitizeHttpUrl(rawSocial.instagram, d.contact.socialLinks.instagram),
        youtube: sanitizeHttpUrl(rawSocial.youtube, ""),
        tiktok: sanitizeHttpUrl(rawSocial.tiktok, d.contact.socialLinks.tiktok),
        telegram: sanitizeHttpUrl(rawSocial.telegram, ""),
      },
    },
    sections: {
      order: uniqueOrder,
      enabled,
    },
    juttAi: {
      enabled: asBool(rawAi.enabled, d.juttAi.enabled),
      botName: asString(rawAi.botName, d.juttAi.botName, 40) || d.juttAi.botName,
      subtitle: asString(rawAi.subtitle, d.juttAi.subtitle, 80),
      welcomeMessage: asString(rawAi.welcomeMessage, d.juttAi.welcomeMessage, 400),
      fallbackMessage: asString(rawAi.fallbackMessage, d.juttAi.fallbackMessage, 300),
      quickReplies,
      faqRules,
    },
    seo: {
      metaTitle: (() => {
        const val = asString(rawSeo.metaTitle, d.seo.metaTitle, 100) || d.seo.metaTitle;
        return val
          .replace(/razzaq jathool birds/gi, "Razzaq Jathol Birds")
          .replace(/razzaq peacock birds/gi, "Razzaq Jathol Birds");
      })(),
      metaDescription: asString(rawSeo.metaDescription, d.seo.metaDescription, 220),
    },
    adsterra: {
      enabled: asBool(rawAdsterra.enabled, d.adsterra.enabled),
      hideForPaidUsers: asBool(rawAdsterra.hideForPaidUsers, d.adsterra.hideForPaidUsers),
      slots: {
        nativeBanner: parseSlot(rawAdSlots.nativeBanner, d.adsterra.slots.nativeBanner),
        banner300x250: parseSlot(rawAdSlots.banner300x250, d.adsterra.slots.banner300x250),
        socialBar: parseSlot(rawAdSlots.socialBar, d.adsterra.slots.socialBar),
      },
    },
    updatedAt: (raw as { updatedAt?: unknown }).updatedAt,
    updatedBy: typeof (raw as { updatedBy?: unknown }).updatedBy === "string"
      ? (raw as { updatedBy?: string }).updatedBy
      : undefined,
  };
}
