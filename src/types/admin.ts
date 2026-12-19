export type OrderStatus =
  | "Pending Verification"
  | "Verified"
  | "Processing"
  | "Dispatched"
  | "Delivered"
  | "Cancelled";

export type CatalogCategory = "Peafowl" | "Breeding & Eggs" | "Stud Services";

export type BloodlineType =
  | "Indian Blue"
  | "Java Green"
  | "White Peafowl"
  | "Pied Peafowl"
  | "Cameo"
  | "Spalding";

export type BookingStatus = "Pending" | "Confirmed" | "Completed" | "Cancelled";

export interface OrderRecord {
  id: string;
  orderNumber: string;
  userId: string;
  customerName: string;
  customerEmail: string;
  phone: string;
  itemName: string;
  itemType: "bird" | "membership";
  quantity: number;
  totalPKR: number;
  easypaisaTrxId: string;
  proofImageUrl?: string;
  status: OrderStatus;
  rejectionReason?: string;
  adminNotes?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
  createdAtMs?: number;
}

export interface CatalogListing {
  id: string;
  name: string;
  category: CatalogCategory;
  bloodline: BloodlineType;
  pricePKR: number;
  priceRangeLabel?: string;
  stockQty: number;
  inStock: boolean;
  description: string;
  imageUrl: string;
  featured: boolean;
  ageStage?: string;
  origin?: string;
  highlights?: string[];
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface BookingRecord {
  id: string;
  userId?: string;
  customerName: string;
  customerEmail: string;
  phone: string;
  serviceType: "Stud Service" | "Farm Tour";
  preferredDate: string;
  slotNotes: string;
  status: BookingStatus;
  adminNotes?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
  createdAtMs?: number;
}

export interface FarmSettings {
  brandName: string;
  easypaisaAccountTitle: string;
  easypaisaNumber: string;
  easypaisaInstructions: string;
  whatsappNumber: string;
  contactPhone: string;
  contactEmail: string;
  location: string;
  showPricesToGuests: boolean;
  requireLoginForPrices: boolean;
  vipMonthlyPKR: number;
  vipYearlyPKR: number;
  updatedAt?: unknown;
  updatedBy?: string;
}

export interface UserDirectoryRecord {
  id: string;
  uid: string;
  displayName: string;
  email: string;
  photoURL?: string | null;
  provider?: string;
  emailVerified?: boolean;
  role?: "customer" | "vip" | "admin";
  isVip?: boolean;
  isPremium?: boolean;
  adFree?: boolean;
  planStatus?: string;
  planName?: string;
  premiumPlan?: string;
  tier?: string;
  subscriptionExpiresAtMs?: number;
  adminNotes?: string;
  createdAt?: unknown;
  lastLoginAt?: unknown;
  lastLoginAtMs?: number;
}

export type CatalogCollectionName = "collections" | "listings";

export interface AdminLogRecord {
  id: string;
  action: string;
  targetType: "order" | "collection" | "listing" | "booking" | "settings" | "user" | "config";
  targetId: string;
  summary: string;
  adminEmail: string;
  timestamp?: unknown;
  timestampMs?: number;
}

export const ORDER_STATUSES: OrderStatus[] = [
  "Pending Verification",
  "Verified",
  "Processing",
  "Dispatched",
  "Delivered",
  "Cancelled",
];

export const CATALOG_CATEGORIES: CatalogCategory[] = [
  "Peafowl",
  "Breeding & Eggs",
  "Stud Services",
];

export const BLOODLINE_OPTIONS: BloodlineType[] = [
  "Indian Blue",
  "Java Green",
  "White Peafowl",
  "Pied Peafowl",
  "Cameo",
  "Spalding",
];

export const BOOKING_STATUSES: BookingStatus[] = [
  "Pending",
  "Confirmed",
  "Completed",
  "Cancelled",
];
