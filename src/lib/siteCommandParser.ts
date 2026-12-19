import {
  DEFAULT_SITE_CONFIG,
  sanitizeHexColor,
  sanitizeSafeUrl,
  THEME_PRESETS,
  type SectionKey,
  type SiteConfig,
  type ThemePresetId,
} from "../types/siteConfig";

export type CommandParseResult =
  | {
      ok: true;
      summary: string;
      changes: string[];
      nextConfig: SiteConfig;
    }
  | {
      ok: false;
      error: string;
    };

const SECTION_ALIASES: Record<string, SectionKey> = {
  hero: "hero",
  banner: "hero",
  bloodlines: "bloodlines",
  breeds: "bloodlines",
  collections: "collections",
  birds: "collections",
  catalog: "collections",
  about: "about",
  story: "about",
  "farm story": "about",
  delivery: "delivery",
  shipping: "delivery",
  gallery: "gallery",
  photos: "gallery",
  testimonials: "testimonials",
  reviews: "testimonials",
  "stud services": "studServices",
  stud: "studServices",
  tours: "studServices",
  pricing: "pricing",
  vip: "pricing",
  memberships: "pricing",
  footer: "footer",
  contact: "footer",
  "jutt ai": "juttAi",
  juttai: "juttAi",
  chat: "juttAi",
  chatbot: "juttAi",
};

function clone(config: SiteConfig): SiteConfig {
  return structuredClone(config);
}

/**
 * Strictly parses whitelisted natural commands into safe SiteConfig updates.
 * Never evaluates JavaScript, HTML, or unknown field paths.
 */
export function parseSiteCommand(rawInput: string, current: SiteConfig): CommandParseResult {
  const input = rawInput.trim();
  if (!input) {
    return { ok: false, error: "Type a command like \"set theme gold\" or \"hide jutt ai\"." };
  }

  const lower = input.toLowerCase();
  const next = clone(current);

  // reset defaults
  if (lower === "reset defaults" || lower === "reset default" || lower === "reset site") {
    return {
      ok: true,
      summary: "Reset all site config values back to safe defaults.",
      changes: ["theme, branding, contact, sections, juttAi, and seo -> defaults"],
      nextConfig: structuredClone(DEFAULT_SITE_CONFIG),
    };
  }

  // set theme <preset>
  const themeMatch = input.match(/^(?:set\s+)?theme\s+(emerald|gold|obsidian|ivory)$/i);
  if (themeMatch) {
    const presetId = themeMatch[1].toLowerCase() as Exclude<ThemePresetId, "custom">;
    next.theme = { ...THEME_PRESETS[presetId] };
    return {
      ok: true,
      summary: `Switch theme preset to "${presetId}".`,
      changes: [
        `theme.preset -> ${presetId}`,
        `primary ${next.theme.primaryColor}, accent ${next.theme.accentColor}, font ${next.theme.fontHeading}`,
      ],
      nextConfig: next,
    };
  }

  // color commands: accent #d4af37 | primary #0d0d0d | secondary #... | surface #... | text #...
  const colorMatch = input.match(
    /^(?:set\s+)?(primary|secondary|accent|surface|text)\s+(#[0-9a-fA-F]{3}|#[0-9a-fA-F]{6})$/i,
  );
  if (colorMatch) {
    const key = colorMatch[1].toLowerCase();
    const color = sanitizeHexColor(colorMatch[2], current.theme.accentColor);
    const map: Record<string, keyof SiteConfig["theme"]> = {
      primary: "primaryColor",
      secondary: "secondaryColor",
      accent: "accentColor",
      surface: "surfaceColor",
      text: "textColor",
    };
    const field = map[key];
    next.theme = {
      ...next.theme,
      preset: "custom",
      [field]: color,
    };
    return {
      ok: true,
      summary: `Update ${key} color to ${color}.`,
      changes: [`theme.${field} -> ${color}`, `theme.preset -> custom`],
      nextConfig: next,
    };
  }

  // button style: button pill | rounded | sharp
  const btnMatch = input.match(/^(?:set\s+)?buttons?\s+(rounded|pill|sharp)$/i);
  if (btnMatch) {
    const style = btnMatch[1].toLowerCase() as "rounded" | "pill" | "sharp";
    next.theme.buttonStyle = style;
    return {
      ok: true,
      summary: `Set button style to "${style}".`,
      changes: [`theme.buttonStyle -> ${style}`],
      nextConfig: next,
    };
  }

  // radius 12
  const radiusMatch = input.match(/^(?:set\s+)?radius\s+(\d{1,2})$/i);
  if (radiusMatch) {
    const px = Math.min(28, Math.max(0, Number(radiusMatch[1])));
    next.theme.borderRadiusPx = px;
    return {
      ok: true,
      summary: `Set border radius to ${px}px.`,
      changes: [`theme.borderRadiusPx -> ${px}`],
      nextConfig: next,
    };
  }

  // overlay 0.55
  const overlayMatch = input.match(/^(?:set\s+)?overlay\s+(0?\.\d+|1(?:\.0+)?)$/i);
  if (overlayMatch) {
    const op = Math.min(0.85, Math.max(0.15, Number(overlayMatch[1])));
    next.theme.heroOverlayOpacity = op;
    return {
      ok: true,
      summary: `Set hero overlay opacity to ${Math.round(op * 100)}%.`,
      changes: [`theme.heroOverlayOpacity -> ${op}`],
      nextConfig: next,
    };
  }

  // announcement bar
  if (/^hide\s+announcement$/i.test(input)) {
    next.branding.announcementBar.enabled = false;
    return {
      ok: true,
      summary: "Hide announcement bar.",
      changes: ["branding.announcementBar.enabled -> false"],
      nextConfig: next,
    };
  }
  const showAnnMatch = input.match(/^(?:show\s+)?announcement\s+(.+)$/i);
  if (showAnnMatch) {
    const text = showAnnMatch[1].trim().slice(0, 180);
    next.branding.announcementBar = { enabled: true, text };
    return {
      ok: true,
      summary: `Show announcement bar: "${text}".`,
      changes: [`branding.announcementBar.enabled -> true`, `branding.announcementBar.text -> "${text}"`],
      nextConfig: next,
    };
  }
  if (/^show\s+announcement$/i.test(input)) {
    next.branding.announcementBar.enabled = true;
    return {
      ok: true,
      summary: "Show announcement bar.",
      changes: ["branding.announcementBar.enabled -> true"],
      nextConfig: next,
    };
  }

  // show / hide sections (including jutt ai)
  const visMatch = input.match(/^(show|hide|enable|disable)\s+(.+)$/i);
  if (visMatch) {
    const show = visMatch[1].toLowerCase() === "show" || visMatch[1].toLowerCase() === "enable";
    const targetRaw = visMatch[2].trim().toLowerCase();
    const sectionKey = SECTION_ALIASES[targetRaw];
    if (sectionKey) {
      next.sections.enabled[sectionKey] = show;
      if (sectionKey === "juttAi") next.juttAi.enabled = show;
      return {
        ok: true,
        summary: `${show ? "Show" : "Hide"} "${sectionKey}".`,
        changes: [
          `sections.enabled.${sectionKey} -> ${show}`,
          ...(sectionKey === "juttAi" ? [`juttAi.enabled -> ${show}`] : []),
        ],
        nextConfig: next,
      };
    }
  }

  // whatsapp url or number
  const waMatch = input.match(/^(?:set\s+)?whatsapp\s+(.+)$/i);
  if (waMatch) {
    const val = waMatch[1].trim();
    if (/^https?:\/\//i.test(val)) {
      const safeUrl = sanitizeSafeUrl(val, "");
      if (!safeUrl) {
        return { ok: false, error: "Only valid http:// or https:// URLs are allowed for WhatsApp." };
      }
      next.contact.whatsappUrl = safeUrl;
      return {
        ok: true,
        summary: `Update WhatsApp link to ${safeUrl}.`,
        changes: [`contact.whatsappUrl -> ${safeUrl}`],
        nextConfig: next,
      };
    }
    const digits = val.replace(/\D/g, "");
    if (digits.length < 10) {
      return { ok: false, error: "Provide a valid WhatsApp URL or full international number." };
    }
    next.contact.whatsappDisplay = val.slice(0, 40);
    next.contact.phone = val.slice(0, 40);
    next.contact.whatsappUrl = `https://wa.me/${digits}?s=t`;
    return {
      ok: true,
      summary: `Update WhatsApp number to ${next.contact.whatsappDisplay}.`,
      changes: [
        `contact.whatsappDisplay -> ${next.contact.whatsappDisplay}`,
        `contact.whatsappUrl -> ${next.contact.whatsappUrl}`,
      ],
      nextConfig: next,
    };
  }

  // hero title / subtitle / image
  const heroTitleMatch = input.match(/^(?:set\s+)?hero\s+title\s+(.+)$/i);
  if (heroTitleMatch) {
    const title = heroTitleMatch[1].trim().slice(0, 100);
    next.branding.heroTitle = title;
    return {
      ok: true,
      summary: `Set hero title to "${title}".`,
      changes: [`branding.heroTitle -> "${title}"`],
      nextConfig: next,
    };
  }

  const heroSubMatch = input.match(/^(?:set\s+)?hero\s+subtitle\s+(.+)$/i);
  if (heroSubMatch) {
    const subtitle = heroSubMatch[1].trim().slice(0, 320);
    next.branding.heroSubtitle = subtitle;
    return {
      ok: true,
      summary: "Update hero subtitle.",
      changes: [`branding.heroSubtitle -> "${subtitle}"`],
      nextConfig: next,
    };
  }

  const heroImgMatch = input.match(/^(?:set\s+)?hero\s+image\s+(.+)$/i);
  if (heroImgMatch) {
    const safeUrl = sanitizeSafeUrl(heroImgMatch[1].trim(), "");
    if (!safeUrl) {
      return { ok: false, error: "Hero image must be an https://, http://, or root-relative / URL." };
    }
    next.branding.heroImageUrl = safeUrl;
    return {
      ok: true,
      summary: `Update hero image URL.`,
      changes: [`branding.heroImageUrl -> ${safeUrl}`],
      nextConfig: next,
    };
  }

  // site title / location / footer / seo
  const siteTitleMatch = input.match(/^(?:set\s+)?site\s+title\s+(.+)$/i);
  if (siteTitleMatch) {
    const title = siteTitleMatch[1].trim().slice(0, 80);
    next.branding.siteTitle = title;
    return {
      ok: true,
      summary: `Set site title to "${title}".`,
      changes: [`branding.siteTitle -> "${title}"`],
      nextConfig: next,
    };
  }

  const locMatch = input.match(/^(?:set\s+)?location\s+(.+)$/i);
  if (locMatch) {
    const loc = locMatch[1].trim().slice(0, 120);
    next.branding.locationText = loc;
    next.contact.address = loc;
    return {
      ok: true,
      summary: `Update location to "${loc}".`,
      changes: [`branding.locationText -> "${loc}"`, `contact.address -> "${loc}"`],
      nextConfig: next,
    };
  }

  const seoTitleMatch = input.match(/^(?:set\s+)?seo\s+title\s+(.+)$/i);
  if (seoTitleMatch) {
    const t = seoTitleMatch[1].trim().slice(0, 100);
    next.seo.metaTitle = t;
    return {
      ok: true,
      summary: `Update SEO title to "${t}".`,
      changes: [`seo.metaTitle -> "${t}"`],
      nextConfig: next,
    };
  }

  const seoDescMatch = input.match(/^(?:set\s+)?seo\s+description\s+(.+)$/i);
  if (seoDescMatch) {
    const desc = seoDescMatch[1].trim().slice(0, 220);
    next.seo.metaDescription = desc;
    return {
      ok: true,
      summary: "Update SEO meta description.",
      changes: [`seo.metaDescription -> "${desc}"`],
      nextConfig: next,
    };
  }

  return {
    ok: false,
    error:
      'Command not recognized. Try: "set theme gold", "accent #d4af37", "hero title Majesty & Grace", "hide jutt ai", "show announcement Eid Offer Open!", "whatsapp https://wa.me/923417975790?s=t", or "reset defaults".',
  };
}
