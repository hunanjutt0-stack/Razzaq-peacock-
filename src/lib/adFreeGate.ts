import type { OrderRecord, UserDirectoryRecord } from "../types/admin";
import type { SiteConfig } from "../types/siteConfig";

export interface MinimalUserLike {
  uid?: string;
  email?: string;
  isPremium?: boolean;
  premiumPlan?: string;
}

const PAID_TIERS = new Set(["vip", "pro", "yearly", "monthly", "premium"]);
const ACTIVE_ORDER_STATUSES = new Set(["Verified", "Processing", "Dispatched", "Delivered"]);

function isSubscriptionExpired(expiresAtMs?: number): boolean {
  if (typeof expiresAtMs !== "number" || !Number.isFinite(expiresAtMs) || expiresAtMs <= 0) {
    return false;
  }
  return expiresAtMs < Date.now();
}

export function hasActiveMembershipOrder(orders?: OrderRecord[] | null): {
  active: boolean;
  planName?: "VIP Monthly" | "VIP Yearly";
} {
  if (!Array.isArray(orders) || orders.length === 0) return { active: false };

  const now = Date.now();
  const MONTH_MS = 31 * 24 * 60 * 60 * 1000;
  const YEAR_MS = 366 * 24 * 60 * 60 * 1000;

  for (const order of orders) {
    if (!ACTIVE_ORDER_STATUSES.has(order.status)) continue;
    const itemNameLower = (order.itemName || "").toLowerCase();
    const isMembership =
      order.itemType === "membership" ||
      itemNameLower.includes("vip monthly") ||
      itemNameLower.includes("vip yearly") ||
      itemNameLower.includes("ad-free");
    if (!isMembership) continue;

    const isYearly = itemNameLower.includes("year") || Number(order.totalPKR) >= 2400;
    const createdMs = typeof order.createdAtMs === "number" ? order.createdAtMs : 0;
    if (createdMs > 0) {
      const windowMs = isYearly ? YEAR_MS : MONTH_MS;
      if (now - createdMs > windowMs) continue;
    }

    return {
      active: true,
      planName: isYearly ? "VIP Yearly" : "VIP Monthly",
    };
  }

  return { active: false };
}

export function hasActivePaidPlan(
  user?: MinimalUserLike | null,
  userDoc?: Partial<UserDirectoryRecord> | null,
  userOrders?: OrderRecord[] | null,
): boolean {
  if (user?.isPremium) return true;
  if (user?.premiumPlan && /vip|yearly|monthly|pro/i.test(user.premiumPlan)) return true;

  if (userDoc) {
    if (!isSubscriptionExpired(userDoc.subscriptionExpiresAtMs)) {
      if (userDoc.isVip === true || userDoc.isPremium === true || userDoc.adFree === true) {
        return true;
      }
      if (typeof userDoc.role === "string" && userDoc.role.toLowerCase() === "vip") {
        return true;
      }
      if (typeof userDoc.planStatus === "string" && userDoc.planStatus.toLowerCase() === "active") {
        return true;
      }
      if (typeof userDoc.tier === "string" && PAID_TIERS.has(userDoc.tier.toLowerCase().trim())) {
        return true;
      }
      if (
        typeof userDoc.planName === "string" &&
        /vip|yearly|monthly|ad-free|pro/i.test(userDoc.planName) &&
        userDoc.planStatus?.toLowerCase() !== "cancelled" &&
        userDoc.planStatus?.toLowerCase() !== "expired"
      ) {
        return true;
      }
      if (
        typeof userDoc.premiumPlan === "string" &&
        /vip|yearly|monthly|ad-free|pro/i.test(userDoc.premiumPlan)
      ) {
        return true;
      }
    }
  }

  if (hasActiveMembershipOrder(userOrders).active) {
    return true;
  }

  return false;
}

/**
 * Central Paid/VIP ad-free gate.
 * Returns true if config.adsterra.hideForPaidUsers is enabled AND the user holds an active paid/VIP plan.
 */
export function isAdFreeUser(
  user: MinimalUserLike | null | undefined,
  userDoc: Partial<UserDirectoryRecord> | null | undefined,
  config: SiteConfig | null | undefined,
  userOrders?: OrderRecord[] | null,
): boolean {
  if (!config?.adsterra?.hideForPaidUsers) return false;
  return hasActivePaidPlan(user, userDoc, userOrders);
}

/**
 * Parses an HTML snippet containing <script> tags and optional container markup
 * into safe DOM descriptors (never using eval).
 */
export function extractScriptElementsFromHtml(code: string): {
  externalScripts: {
    src: string;
    async: boolean;
    fetchPriority?: string;
    cfAsync?: string;
  }[];
  inlineScripts: string[];
  containerId: string | null;
} {
  const externalScripts: {
    src: string;
    async: boolean;
    fetchPriority?: string;
    cfAsync?: string;
  }[] = [];
  const inlineScripts: string[] = [];

  if (typeof document === "undefined" || !code.trim()) {
    return { externalScripts, inlineScripts, containerId: null };
  }

  const template = document.createElement("template");
  template.innerHTML = code;

  const scripts = template.content.querySelectorAll("script");
  scripts.forEach((scriptEl) => {
    const src = scriptEl.getAttribute("src")?.trim();
    if (src && /^https?:\/\//i.test(src)) {
      externalScripts.push({
        src,
        async: scriptEl.hasAttribute("async"),
        fetchPriority: scriptEl.getAttribute("fetchpriority") || undefined,
        cfAsync: scriptEl.getAttribute("data-cfasync") || undefined,
      });
    } else if (!src && scriptEl.textContent?.trim()) {
      inlineScripts.push(scriptEl.textContent.trim());
    }
  });

  const divWithId = template.content.querySelector("div[id]");
  const containerId = divWithId?.getAttribute("id")?.trim() || null;

  return { externalScripts, inlineScripts, containerId };
}
