import {
  BODY_FONT_PRESETS,
  HEADING_FONT_PRESETS,
  sanitizeSafeUrl,
  type SiteConfig,
} from "../types/siteConfig";

function computeButtonRadius(buttonStyle: SiteConfig["theme"]["buttonStyle"], basePx: number): string {
  if (buttonStyle === "pill") return "9999px";
  if (buttonStyle === "sharp") return "2px";
  return `${Math.min(16, Math.max(4, Math.round(basePx * 0.7)))}px`;
}

export function applySiteThemeToDom(config: SiteConfig): void {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  const { theme, seo } = config;

  root.style.setProperty("--bg-primary", theme.primaryColor);
  root.style.setProperty("--bg-secondary", theme.secondaryColor);
  root.style.setProperty("--accent", theme.accentColor);
  root.style.setProperty("--surface", theme.surfaceColor);
  root.style.setProperty("--text", theme.textColor);
  root.style.setProperty("--text-muted", theme.mutedTextColor);
  root.style.setProperty("--radius", `${theme.borderRadiusPx}px`);
  root.style.setProperty("--btn-radius", computeButtonRadius(theme.buttonStyle, theme.borderRadiusPx));
  root.style.setProperty("--hero-overlay", String(theme.heroOverlayOpacity));
  root.style.setProperty("--font-heading", `"${theme.fontHeading}", Georgia, serif`);
  root.style.setProperty("--font-body", `"${theme.fontBody}", -apple-system, BlinkMacSystemFont, sans-serif`);

  // Load only whitelisted Google Fonts.
  const headingPreset = HEADING_FONT_PRESETS.find((f) => f.value === theme.fontHeading);
  const bodyPreset = BODY_FONT_PRESETS.find((f) => f.value === theme.fontBody);
  const families = [headingPreset?.googleParam, bodyPreset?.googleParam].filter(Boolean);
  if (families.length > 0) {
    const href = `https://fonts.googleapis.com/css2?${families.map((f) => `family=${f}`).join("&")}&display=swap`;
    let link = document.getElementById("rjb-dynamic-fonts") as HTMLLinkElement | null;
    if (!link) {
      link = document.createElement("link");
      link.id = "rjb-dynamic-fonts";
      link.rel = "stylesheet";
      document.head.appendChild(link);
    }
    if (link.href !== href) {
      link.href = href;
    }
  }

  // Dynamic SEO updates.
  if (seo.metaTitle) {
    document.title = seo.metaTitle;
    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute("content", seo.metaTitle);
  }
  if (seo.metaDescription) {
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute("content", seo.metaDescription);
    const ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc) ogDesc.setAttribute("content", seo.metaDescription);
  }
}

export function buildSiteWhatsAppUrl(config: SiteConfig, message?: string): string {
  const fallback = "https://wa.me/923417975790?s=t";
  const baseRaw = sanitizeSafeUrl(config.contact.whatsappUrl, fallback) || fallback;
  if (!message || !message.trim()) return baseRaw;
  try {
    const parsed = new URL(baseRaw);
    parsed.searchParams.set("text", message.trim());
    return parsed.toString();
  } catch {
    return `${fallback}&text=${encodeURIComponent(message.trim())}`;
  }
}

export function matchJuttAiFaq(
  message: string,
  faqRules: SiteConfig["juttAi"]["faqRules"],
): string | null {
  const lower = message.trim().toLowerCase();
  if (!lower) return null;
  const romanUrduHint = /\b(hai|hain|kaise|kitne|kya|bhejte|rabta|chahiye|chale|shehar|ki|ka|ke|mein|aap|hum)\b/.test(
    lower,
  );

  for (const rule of faqRules) {
    const keywords = rule.keywords
      .split(",")
      .map((k) => k.trim().toLowerCase())
      .filter(Boolean);
    if (keywords.some((kw) => lower.includes(kw))) {
      if (romanUrduHint && rule.replyUr.trim()) return rule.replyUr.trim();
      if (rule.replyEn.trim()) return rule.replyEn.trim();
      if (rule.replyUr.trim()) return rule.replyUr.trim();
    }
  }
  return null;
}
