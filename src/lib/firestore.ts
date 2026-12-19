import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type Unsubscribe,
} from "firebase/firestore";
import { auth, db } from "./firebase";
import { COLLECTIONS, FARM_INFO } from "../data/catalog";
import type {
  AdminLogRecord,
  BookingRecord,
  BookingStatus,
  CatalogCollectionName,
  CatalogListing,
  FarmSettings,
  OrderRecord,
  OrderStatus,
  UserDirectoryRecord,
} from "../types/admin";
import {
  DEFAULT_SITE_CONFIG,
  mergeSiteConfig,
  type SiteConfig,
} from "../types/siteConfig";

export function formatFirestoreError(
  err: unknown,
  fallback = "A Firestore error occurred. Please try again.",
): string {
  if (typeof err === "object" && err !== null) {
    const code = "code" in err && typeof err.code === "string" ? err.code : "";
    const message = "message" in err && typeof err.message === "string" ? err.message : "";
    if (code && message) return `[${code}] ${message}`;
    if (message) return message;
    if (code) return `[${code}] ${fallback}`;
  }
  return fallback;
}

export const DEFAULT_FARM_SETTINGS: FarmSettings = {
  brandName: FARM_INFO.brandName,
  easypaisaAccountTitle: FARM_INFO.easypaisaAccount,
  easypaisaNumber: FARM_INFO.easypaisaNumber,
  easypaisaInstructions:
    "Send the exact order total to our EasyPaisa account, then submit your 11-digit sender phone number, SMS Transaction ID (TID), and payment screenshot.",
  whatsappNumber: FARM_INFO.whatsappNumber,
  contactPhone: FARM_INFO.phone,
  contactEmail: FARM_INFO.email,
  location: FARM_INFO.location,
  showPricesToGuests: false,
  requireLoginForPrices: true,
  vipMonthlyPKR: 299,
  vipYearlyPKR: 2499,
};

export function toMillis(value: unknown, fallbackMs = 0): number {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (
    typeof value === "object" &&
    value !== null &&
    "toMillis" in value &&
    typeof (value as { toMillis: unknown }).toMillis === "function"
  ) {
    return (value as { toMillis: () => number }).toMillis();
  }
  return fallbackMs;
}

export function formatPKR(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.max(0, Math.round(amount)) : 0;
  return `PKR ${safe.toLocaleString("en-PK")}`;
}

export function formatTimestamp(value: unknown, fallbackMs?: number): string {
  const ms = toMillis(value, fallbackMs || 0);
  if (!ms) return "—";
  return new Date(ms).toLocaleString("en-PK", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export async function compressImageToDataUrl(
  file: File,
  maxWidth = 760,
  quality = 0.58,
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read image file."));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Invalid image file selected."));
      img.onload = () => {
        const canvas = document.createElement("canvas");
        let { width, height } = img;
        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Canvas context unavailable."));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

// ---------- Public Storefront Listeners ----------

export function subscribeFarmSettings(
  onUpdate: (settings: FarmSettings) => void,
  onError?: (err: Error) => void,
): Unsubscribe {
  return onSnapshot(
    doc(db, "settings", "farm"),
    (snap) => {
      if (snap.exists()) {
        onUpdate({ ...DEFAULT_FARM_SETTINGS, ...(snap.data() as Partial<FarmSettings>) });
      } else {
        onUpdate(DEFAULT_FARM_SETTINGS);
      }
    },
    (err) => {
      console.error("[Firestore] settings/farm listener error:", err);
      onError?.(err);
    },
  );
}

export function subscribeSiteConfig(
  onUpdate: (config: SiteConfig) => void,
  onError?: (err: Error) => void,
): Unsubscribe {
  return onSnapshot(
    doc(db, "config", "site"),
    (snap) => {
      if (snap.exists()) {
        onUpdate(mergeSiteConfig(snap.data()));
      } else {
        onUpdate(structuredClone(DEFAULT_SITE_CONFIG));
      }
    },
    (err) => {
      console.error("[Firestore] config/site listener error:", err);
      onError?.(err);
    },
  );
}

export function subscribePublicCollections(
  onUpdate: (items: CatalogListing[]) => void,
  onError?: (err: Error) => void,
  collectionName: CatalogCollectionName = "collections",
): Unsubscribe {
  return onSnapshot(
    collection(db, collectionName),
    (snap) => {
      const items: CatalogListing[] = snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<CatalogListing, "id">),
      }));
      items.sort((a, b) => Number(b.featured) - Number(a.featured) || a.name.localeCompare(b.name));
      onUpdate(items);
    },
    (err) => {
      console.error(`[Firestore] ${collectionName} listener error:`, err);
      onError?.(err);
    },
  );
}

export function subscribeUserOrders(
  userId: string,
  onUpdate: (orders: OrderRecord[]) => void,
): Unsubscribe {
  const q = query(collection(db, "orders"), where("userId", "==", userId));
  return onSnapshot(
    q,
    (snap) => {
      const rows = snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<OrderRecord, "id">),
      }));
      rows.sort((a, b) => toMillis(b.createdAt, b.createdAtMs) - toMillis(a.createdAt, a.createdAtMs));
      onUpdate(rows);
    },
    (err) => {
      console.error("[Firestore] user orders listener error:", err);
    },
  );
}

export function subscribeUserDoc(
  userId: string,
  onUpdate: (docData: UserDirectoryRecord | null) => void,
): Unsubscribe {
  return onSnapshot(
    doc(db, "users", userId),
    (snap) => {
      if (snap.exists()) {
        onUpdate({
          id: snap.id,
          uid: snap.id,
          ...(snap.data() as Omit<UserDirectoryRecord, "id" | "uid">),
        });
      } else {
        onUpdate(null);
      }
    },
    (err) => {
      console.error("[Firestore] user profile listener error:", err);
      onUpdate(null);
    },
  );
}

// ---------- User Sync & Customer Submissions ----------

export async function syncUserProfileToFirestore(profile: {
  uid: string;
  displayName: string;
  email: string;
  phoneNumber?: string | null;
  photoURL: string | null;
  provider: string;
  emailVerified: boolean;
}): Promise<void> {
  try {
    await setDoc(
      doc(db, "users", profile.uid),
      {
        uid: profile.uid,
        displayName: profile.displayName,
        email: profile.email,
        ...(profile.phoneNumber ? { phoneNumber: profile.phoneNumber } : {}),
        photoURL: profile.photoURL,
        provider: profile.provider,
        emailVerified: profile.emailVerified,
        lastLoginAt: serverTimestamp(),
        lastLoginAtMs: Date.now(),
      },
      { merge: true },
    );
  } catch (err) {
    console.error("[Firestore] syncUserProfileToFirestore error:", err);
  }
}

export async function createOrderInFirestore(input: {
  userId?: string;
  customerName: string;
  customerEmail: string;
  phone: string;
  itemName: string;
  itemType: "bird" | "membership";
  quantity: number;
  totalPKR: number;
  easypaisaTrxId: string;
  proofImageUrl?: string;
}): Promise<OrderRecord> {
  const authUid = auth.currentUser?.uid;
  if (!authUid) {
    throw new Error("You must be signed in with Firebase Auth to place an order.");
  }

  const orderNumber = `RJB-${Date.now().toString().slice(-6)}`;
  const nowMs = Date.now();
  const payload = {
    orderNumber,
    userId: authUid,
    customerName: input.customerName.trim(),
    customerEmail: (input.customerEmail || auth.currentUser?.email || "").trim().toLowerCase(),
    phone: input.phone.trim(),
    itemName: input.itemName.trim(),
    itemType: input.itemType,
    quantity: Math.max(1, Math.round(input.quantity)),
    totalPKR: Math.max(0, Math.round(input.totalPKR)),
    easypaisaTrxId: input.easypaisaTrxId.trim(),
    proofImageUrl: input.proofImageUrl || "",
    status: "Pending Verification" as OrderStatus,
    rejectionReason: "",
    adminNotes: "",
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    createdAtMs: nowMs,
  };
  const ref = await addDoc(collection(db, "orders"), payload);
  return { id: ref.id, ...payload };
}

export async function createBookingInFirestore(input: {
  userId?: string;
  customerName: string;
  customerEmail: string;
  phone: string;
  serviceType: "Stud Service" | "Farm Tour";
  preferredDate: string;
  slotNotes: string;
}): Promise<BookingRecord> {
  const nowMs = Date.now();
  const resolvedUserId = auth.currentUser?.uid || "guest";
  const payload = {
    userId: resolvedUserId,
    customerName: input.customerName.trim(),
    customerEmail: input.customerEmail.trim().toLowerCase(),
    phone: input.phone.trim(),
    serviceType: input.serviceType,
    preferredDate: input.preferredDate.trim(),
    slotNotes: input.slotNotes.trim(),
    status: "Pending" as BookingStatus,
    adminNotes: "",
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    createdAtMs: nowMs,
  };
  const ref = await addDoc(collection(db, "bookings"), payload);
  return { id: ref.id, ...payload };
}

// ---------- Admin Audit Logger ----------

export async function logAdminAction(params: {
  adminEmail: string;
  action: string;
  targetType: AdminLogRecord["targetType"];
  targetId: string;
  summary: string;
}): Promise<void> {
  await addDoc(collection(db, "adminLogs"), {
    action: params.action,
    targetType: params.targetType,
    targetId: params.targetId,
    summary: params.summary,
    adminEmail: params.adminEmail.toLowerCase(),
    timestamp: serverTimestamp(),
    timestampMs: Date.now(),
  });
}

// ---------- Admin-Only Subscriptions ----------

export function subscribeAllOrders(
  onUpdate: (orders: OrderRecord[]) => void,
  onError: (err: Error) => void,
): Unsubscribe {
  const q = query(collection(db, "orders"), orderBy("createdAtMs", "desc"));
  return onSnapshot(
    q,
    (snap) => {
      onUpdate(
        snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<OrderRecord, "id">) })),
      );
    },
    (err) => {
      console.error("[Firestore Admin] orders error:", err);
      onError(err);
    },
  );
}

export function subscribeAllBookings(
  onUpdate: (bookings: BookingRecord[]) => void,
  onError: (err: Error) => void,
): Unsubscribe {
  const q = query(collection(db, "bookings"), orderBy("createdAtMs", "desc"));
  return onSnapshot(
    q,
    (snap) => {
      onUpdate(
        snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<BookingRecord, "id">) })),
      );
    },
    (err) => {
      console.error("[Firestore Admin] bookings error:", err);
      onError(err);
    },
  );
}

export function subscribeAllUsers(
  onUpdate: (users: UserDirectoryRecord[]) => void,
  onError: (err: Error) => void,
): Unsubscribe {
  return onSnapshot(
    collection(db, "users"),
    (snap) => {
      const list = snap.docs.map((d) => ({
        id: d.id,
        uid: d.id,
        ...(d.data() as Omit<UserDirectoryRecord, "id" | "uid">),
      }));
      list.sort(
        (a, b) => toMillis(b.lastLoginAt, b.lastLoginAtMs) - toMillis(a.lastLoginAt, a.lastLoginAtMs),
      );
      onUpdate(list);
    },
    (err) => {
      console.error("[Firestore Admin] users error:", err);
      onError(err);
    },
  );
}

export function subscribeAdminLogs(
  onUpdate: (logs: AdminLogRecord[]) => void,
  onError: (err: Error) => void,
): Unsubscribe {
  const q = query(collection(db, "adminLogs"), orderBy("timestampMs", "desc"));
  return onSnapshot(
    q,
    (snap) => {
      onUpdate(
        snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<AdminLogRecord, "id">) })),
      );
    },
    (err) => {
      console.error("[Firestore Admin] adminLogs error:", err);
      onError(err);
    },
  );
}

// ---------- Admin Mutations ----------

export async function updateOrderRecord(
  orderId: string,
  updates: Partial<Pick<OrderRecord, "status" | "rejectionReason" | "adminNotes">>,
  audit: { adminEmail: string; action: string; summary: string },
): Promise<void> {
  await updateDoc(doc(db, "orders", orderId), {
    ...updates,
    updatedAt: serverTimestamp(),
  });
  await logAdminAction({
    adminEmail: audit.adminEmail,
    action: audit.action,
    targetType: "order",
    targetId: orderId,
    summary: audit.summary,
  });
}

export async function saveCatalogListing(
  listing: Omit<CatalogListing, "id" | "createdAt" | "updatedAt">,
  existingId: string | null,
  adminEmail: string,
  options?: {
    collectionName?: CatalogCollectionName;
    previousPricePKR?: number;
  },
): Promise<string> {
  const collectionName: CatalogCollectionName = options?.collectionName || "collections";
  const targetType: AdminLogRecord["targetType"] =
    collectionName === "listings" ? "listing" : "collection";

  if (existingId) {
    await updateDoc(doc(db, collectionName, existingId), {
      ...listing,
      updatedAt: serverTimestamp(),
    });
    const priceChanged =
      typeof options?.previousPricePKR === "number" &&
      options.previousPricePKR !== listing.pricePKR;
    await logAdminAction({
      adminEmail,
      action: priceChanged ? "PRICE_CHANGE" : "CATALOG_UPDATE",
      targetType,
      targetId: `${collectionName}/${existingId}`,
      summary: priceChanged
        ? `Changed price of "${listing.name}" (${collectionName}) from PKR ${options!.previousPricePKR!.toLocaleString()} to PKR ${listing.pricePKR.toLocaleString()}`
        : `Updated ${collectionName} item "${listing.name}" (PKR ${listing.pricePKR.toLocaleString()}, stock ${listing.stockQty})`,
    });
    return existingId;
  }

  const ref = await addDoc(collection(db, collectionName), {
    ...listing,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  await logAdminAction({
    adminEmail,
    action: "CATALOG_CREATE",
    targetType,
    targetId: `${collectionName}/${ref.id}`,
    summary: `Added new ${collectionName} item "${listing.name}" (PKR ${listing.pricePKR.toLocaleString()})`,
  });
  return ref.id;
}

export async function toggleListingStock(
  item: CatalogListing,
  adminEmail: string,
  collectionName: CatalogCollectionName = "collections",
): Promise<void> {
  const nextInStock = !item.inStock;
  const targetType: AdminLogRecord["targetType"] =
    collectionName === "listings" ? "listing" : "collection";
  await updateDoc(doc(db, collectionName, item.id), {
    inStock: nextInStock,
    updatedAt: serverTimestamp(),
  });
  await logAdminAction({
    adminEmail,
    action: "CATALOG_STOCK_TOGGLE",
    targetType,
    targetId: `${collectionName}/${item.id}`,
    summary: `Marked "${item.name}" (${collectionName}) as ${nextInStock ? "In Stock" : "Sold Out"}`,
  });
}

export async function deleteCatalogListing(
  item: CatalogListing,
  adminEmail: string,
  collectionName: CatalogCollectionName = "collections",
): Promise<void> {
  const targetType: AdminLogRecord["targetType"] =
    collectionName === "listings" ? "listing" : "collection";
  await deleteDoc(doc(db, collectionName, item.id));
  await logAdminAction({
    adminEmail,
    action: "CATALOG_DELETE",
    targetType,
    targetId: `${collectionName}/${item.id}`,
    summary: `Deleted "${item.name}" from ${collectionName}`,
  });
}

export async function seedDefaultCatalog(
  adminEmail: string,
  collectionName: CatalogCollectionName = "collections",
): Promise<number> {
  const targetType: AdminLogRecord["targetType"] =
    collectionName === "listings" ? "listing" : "collection";
  let count = 0;
  for (const item of COLLECTIONS) {
    const basePriceMatch = item.priceRange.replace(/,/g, "").match(/\d+/);
    const pricePKR = basePriceMatch ? Number(basePriceMatch[0]) : 25000;
    await setDoc(doc(db, collectionName, item.id), {
      name: item.name,
      category: item.category === "breeding" ? "Breeding & Eggs" : "Peafowl",
      bloodline: item.bloodline,
      pricePKR,
      priceRangeLabel: item.priceRange,
      stockQty: item.availability === "Limited Stock" ? 2 : 5,
      inStock: true,
      description: item.description,
      imageUrl: item.image,
      featured: item.id === "indian-blue" || item.id === "white-peacock" || item.id === "spalding-java",
      ageStage: item.ageStage,
      origin: item.origin,
      highlights: item.highlights,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    count += 1;
  }
  await logAdminAction({
    adminEmail,
    action: "CATALOG_SEED",
    targetType,
    targetId: `${collectionName}/default-pack`,
    summary: `Seeded ${count} default peafowl items into Firestore "${collectionName}"`,
  });
  return count;
}

export async function updateBookingRecord(
  bookingId: string,
  updates: Partial<Pick<BookingRecord, "status" | "slotNotes" | "adminNotes">>,
  audit: { adminEmail: string; action: string; summary: string },
): Promise<void> {
  await updateDoc(doc(db, "bookings", bookingId), {
    ...updates,
    updatedAt: serverTimestamp(),
  });
  await logAdminAction({
    adminEmail: audit.adminEmail,
    action: audit.action,
    targetType: "booking",
    targetId: bookingId,
    summary: audit.summary,
  });
}

export async function saveFarmSettings(
  settings: FarmSettings,
  adminEmail: string,
  previousSettings?: FarmSettings,
): Promise<void> {
  await setDoc(
    doc(db, "settings", "farm"),
    {
      ...settings,
      updatedAt: serverTimestamp(),
      updatedBy: adminEmail.toLowerCase(),
    },
    { merge: true },
  );
  const priceChanged =
    previousSettings &&
    (previousSettings.vipMonthlyPKR !== settings.vipMonthlyPKR ||
      previousSettings.vipYearlyPKR !== settings.vipYearlyPKR);
  await logAdminAction({
    adminEmail,
    action: priceChanged ? "PRICE_CHANGE" : "SETTINGS_UPDATE",
    targetType: "settings",
    targetId: "settings/farm",
    summary: priceChanged
      ? `Updated farm settings & VIP pricing (Monthly: PKR ${previousSettings.vipMonthlyPKR}→${settings.vipMonthlyPKR}, Yearly: PKR ${previousSettings.vipYearlyPKR}→${settings.vipYearlyPKR})`
      : `Updated farm settings (EasyPaisa: ${settings.easypaisaNumber}, Monthly: PKR ${settings.vipMonthlyPKR}, Yearly: PKR ${settings.vipYearlyPKR})`,
  });
}

export async function updateUserDirectoryMeta(
  userRecord: UserDirectoryRecord,
  updates: { role: "customer" | "vip" | "admin"; adminNotes: string },
  adminEmail: string,
): Promise<void> {
  await setDoc(
    doc(db, "users", userRecord.uid),
    {
      role: updates.role,
      adminNotes: updates.adminNotes.trim(),
    },
    { merge: true },
  );
  await logAdminAction({
    adminEmail,
    action: "USER_UPDATE",
    targetType: "user",
    targetId: userRecord.uid,
    summary: `Updated role/notes for ${userRecord.email} (role: ${updates.role})`,
  });
}

export async function saveSiteConfig(
  config: SiteConfig,
  adminEmail: string,
  actionSummary?: string,
): Promise<SiteConfig> {
  const sanitized = mergeSiteConfig(config);
  const { updatedAt: _u, updatedBy: _b, ...persistable } = sanitized;
  void _u;
  void _b;
  await setDoc(
    doc(db, "config", "site"),
    {
      ...persistable,
      updatedAt: serverTimestamp(),
      updatedBy: adminEmail.toLowerCase(),
    },
    { merge: true },
  );
  await logAdminAction({
    adminEmail,
    action: "SITE_CONFIG_PUBLISH",
    targetType: "config",
    targetId: "config/site",
    summary:
      actionSummary?.trim() ||
      `Published live site config (theme: ${sanitized.theme.preset}, accent: ${sanitized.theme.accentColor}, JUTT AI: ${sanitized.juttAi.enabled ? "ON" : "OFF"})`,
  });
  return sanitized;
}

export async function resetSiteConfig(adminEmail: string): Promise<SiteConfig> {
  return saveSiteConfig(
    structuredClone(DEFAULT_SITE_CONFIG),
    adminEmail,
    "Reset live site config (config/site) back to safe defaults",
  );
}

export async function saveAdsterraConfig(
  adsterra: SiteConfig["adsterra"],
  adminEmail: string,
): Promise<SiteConfig["adsterra"]> {
  const sanitized = mergeSiteConfig({ adsterra }).adsterra;
  await setDoc(
    doc(db, "config", "site"),
    {
      adsterra: sanitized,
      updatedAt: serverTimestamp(),
      updatedBy: adminEmail.toLowerCase(),
    },
    { merge: true },
  );
  await logAdminAction({
    adminEmail,
    action: "ADS_CONFIG_UPDATE",
    targetType: "config",
    targetId: "config/site",
    summary: `Updated Adsterra ads config (master: ${sanitized.enabled ? "ON" : "OFF"}, hideForPaidUsers: ${sanitized.hideForPaidUsers ? "ON" : "OFF"}, native: ${sanitized.slots.nativeBanner.enabled ? "ON" : "OFF"}, 300x250: ${sanitized.slots.banner300x250.enabled ? "ON" : "OFF"}, socialBar: ${sanitized.slots.socialBar.enabled ? "ON" : "OFF"})`,
  });
  return sanitized;
}

export async function activateVipUserFromOrder(
  order: OrderRecord,
  adminEmail: string,
): Promise<void> {
  if (!order.userId || order.userId === "guest") return;
  const isYearly =
    order.itemName.toLowerCase().includes("year") || Number(order.totalPKR) >= 2400;
  const durationMs = isYearly ? 365 * 24 * 60 * 60 * 1000 : 30 * 24 * 60 * 60 * 1000;
  await setDoc(
    doc(db, "users", order.userId),
    {
      role: "vip",
      isVip: true,
      isPremium: true,
      adFree: true,
      planStatus: "active",
      planName: order.itemName,
      premiumPlan: isYearly ? "VIP Yearly" : "VIP Monthly",
      tier: isYearly ? "yearly" : "vip",
      subscriptionExpiresAtMs: Date.now() + durationMs,
    },
    { merge: true },
  );
  await logAdminAction({
    adminEmail,
    action: "VIP_ACTIVATED",
    targetType: "user",
    targetId: order.userId,
    summary: `Activated ad-free ${isYearly ? "VIP Yearly" : "VIP Monthly"} plan for ${order.customerEmail} (Order ${order.orderNumber})`,
  });
}
