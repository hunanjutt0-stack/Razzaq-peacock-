import { useEffect, useMemo, useRef } from "react";
import { useApp } from "../contexts/AppContext";
import { extractScriptElementsFromHtml } from "../lib/adFreeGate";

const SOCIAL_BAR_MARKER = "data-rjb-adsterra-social";
const SOCIAL_BAR_STYLE_ID = "rjb-adsterra-social-clearance";

// Track active social bar src globally so React StrictMode double-mounts don't duplicate it.
let activeSocialBarSrc: string | null = null;
let preExistingBodyIds = new Set<Element>();

function cleanupSocialBarNodes() {
  if (typeof document === "undefined") return;
  document.querySelectorAll(`script[${SOCIAL_BAR_MARKER}]`).forEach((el) => el.remove());

  const styleEl = document.getElementById(SOCIAL_BAR_STYLE_ID);
  if (styleEl) styleEl.remove();

  // Remove any floating containers injected by the social bar script after mount
  if (activeSocialBarSrc) {
    document
      .querySelectorAll(
        'div[style*="z-index: 2147483647"], div[style*="z-index:2147483647"], iframe[src*="bauval"], div[class*="social-bar"], div[id*="social-bar"]',
      )
      .forEach((node) => {
        if (!preExistingBodyIds.has(node) && !node.closest("[data-rjb-app-root]")) {
          node.remove();
        }
      });
  }
  activeSocialBarSrc = null;
}

export function NativeBannerAdSlot() {
  const { siteConfig, isAdFree, route } = useApp();
  const { adsterra } = siteConfig;
  const shouldRender =
    route !== "/admin" &&
    adsterra.enabled &&
    !isAdFree &&
    adsterra.slots.nativeBanner.enabled &&
    Boolean(adsterra.slots.nativeBanner.code.trim());

  const hostRef = useRef<HTMLDivElement>(null);
  const injectedSignatureRef = useRef<string | null>(null);

  const code = adsterra.slots.nativeBanner.code.trim();

  useEffect(() => {
    const host = hostRef.current;
    if (!shouldRender || !host) {
      if (host) host.innerHTML = "";
      injectedSignatureRef.current = null;
      return;
    }

    const parsed = extractScriptElementsFromHtml(code);
    const signature = `${parsed.containerId || "native"}::${code}`;

    // Guard against React StrictMode double-mount for the same slot ID/code
    if (injectedSignatureRef.current === signature) return;

    // Clear previous contents before mounting new unit
    host.innerHTML = "";
    injectedSignatureRef.current = signature;

    const targetDiv = document.createElement("div");
    if (parsed.containerId) {
      targetDiv.id = parsed.containerId;
    }
    targetDiv.className = "w-full flex justify-center";
    host.appendChild(targetDiv);

    const mountedScripts: HTMLScriptElement[] = [];

    parsed.externalScripts.forEach((meta) => {
      // Avoid double-inserting the exact same external script inside the host
      const script = document.createElement("script");
      script.src = meta.src;
      if (meta.async) script.async = true;
      if (meta.fetchPriority) script.setAttribute("fetchpriority", meta.fetchPriority);
      if (meta.cfAsync) script.setAttribute("data-cfasync", meta.cfAsync);
      script.setAttribute("data-rjb-adsterra-native", parsed.containerId || "unit");
      host.appendChild(script);
      mountedScripts.push(script);
    });

    parsed.inlineScripts.forEach((inlineCode) => {
      const script = document.createElement("script");
      script.text = inlineCode;
      script.setAttribute("data-rjb-adsterra-native", "inline");
      host.appendChild(script);
      mountedScripts.push(script);
    });

    return () => {
      mountedScripts.forEach((s) => s.remove());
      if (host) host.innerHTML = "";
      injectedSignatureRef.current = null;
    };
  }, [shouldRender, code]);

  if (!shouldRender) return null;

  return (
    <aside
      aria-label="Sponsored placement"
      className="w-full py-6 border-y border-neutral-200/70"
      style={{ backgroundColor: "var(--surface)" }}
    >
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <p
          className="text-[10px] tracking-[0.14em] uppercase text-center mb-2"
          style={{ color: "var(--text-muted)" }}
        >
          Sponsored
        </p>
        <div
          ref={hostRef}
          className="w-full min-h-[120px] flex items-center justify-center overflow-hidden rounded-lg bg-white border border-neutral-200/80"
        />
      </div>
    </aside>
  );
}

export function Banner300x250AdSlot() {
  const { siteConfig, isAdFree, route } = useApp();
  const { adsterra } = siteConfig;
  const shouldRender =
    route !== "/admin" &&
    adsterra.enabled &&
    !isAdFree &&
    adsterra.slots.banner300x250.enabled &&
    Boolean(adsterra.slots.banner300x250.code.trim());

  const code = adsterra.slots.banner300x250.code.trim();

  const srcDoc = useMemo(() => {
    if (!code) return "";
    return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<style>
  html, body {
    margin: 0;
    padding: 0;
    width: 300px;
    height: 250px;
    overflow: hidden;
    background: transparent;
    display: flex;
    align-items: center;
    justify-content: center;
  }
</style>
</head>
<body>
${code}
</body>
</html>`;
  }, [code]);

  if (!shouldRender) return null;

  return (
    <aside
      aria-label="Sponsored banner"
      className="w-full py-8 border-t border-neutral-200/70"
      style={{ backgroundColor: "var(--surface)" }}
    >
      <div className="max-w-5xl mx-auto px-4 flex flex-col items-center justify-center">
        <p
          className="text-[10px] tracking-[0.14em] uppercase mb-2.5"
          style={{ color: "var(--text-muted)" }}
        >
          Sponsored
        </p>
        <div className="w-[300px] h-[250px] overflow-hidden rounded-lg bg-white border border-neutral-200/80 flex items-center justify-center shrink-0">
          <iframe
            title="Advertisement 300x250"
            srcDoc={srcDoc}
            width={300}
            height={250}
            scrolling="no"
            sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox"
            className="w-[300px] h-[250px] overflow-hidden border-0 block"
          />
        </div>
      </div>
    </aside>
  );
}

export function SocialBarAdController() {
  const { siteConfig, isAdFree, route } = useApp();
  const { adsterra } = siteConfig;
  const shouldInject =
    route !== "/admin" &&
    adsterra.enabled &&
    !isAdFree &&
    adsterra.slots.socialBar.enabled &&
    Boolean(adsterra.slots.socialBar.code.trim());

  const code = adsterra.slots.socialBar.code.trim();

  useEffect(() => {
    if (!shouldInject) {
      cleanupSocialBarNodes();
      return;
    }

    const parsed = extractScriptElementsFromHtml(code);
    const key = parsed.externalScripts.map((s) => s.src).join("|") || code;

    if (activeSocialBarSrc === key) return;

    // Clean any old social bar before mounting a new one
    cleanupSocialBarNodes();

    // Snapshot pre-existing top-level nodes so cleanup only removes newly injected ad nodes
    preExistingBodyIds = new Set(Array.from(document.body.children));

    // Keep social bar clear of the bottom-right JUTT AI & WhatsApp widget zone
    if (!document.getElementById(SOCIAL_BAR_STYLE_ID)) {
      const styleEl = document.createElement("style");
      styleEl.id = SOCIAL_BAR_STYLE_ID;
      styleEl.textContent = `
        div[style*="z-index: 2147483647"],
        div[style*="z-index:2147483647"] {
          bottom: 88px !important;
        }
      `;
      document.head.appendChild(styleEl);
    }

    activeSocialBarSrc = key;

    parsed.externalScripts.forEach((meta) => {
      const script = document.createElement("script");
      script.src = meta.src;
      script.async = true;
      if (meta.cfAsync) script.setAttribute("data-cfasync", meta.cfAsync);
      script.setAttribute(SOCIAL_BAR_MARKER, "external");
      document.body.appendChild(script);
    });

    parsed.inlineScripts.forEach((inlineCode) => {
      const script = document.createElement("script");
      script.text = inlineCode;
      script.setAttribute(SOCIAL_BAR_MARKER, "inline");
      document.body.appendChild(script);
    });

    return () => {
      cleanupSocialBarNodes();
    };
  }, [shouldInject, code]);

  return null;
}
