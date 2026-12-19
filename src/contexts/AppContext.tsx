import React, { createContext, useContext, useEffect, useState, useCallback, useMemo } from "react";
import {
  createUserWithEmailAndPassword,
  getRedirectResult,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  updateProfile,
  type User as FirebaseUser,
} from "firebase/auth";
import { auth, googleProvider, isAuthorizedAdmin } from "../lib/firebase";
import {
  createOrderInFirestore,
  DEFAULT_FARM_SETTINGS,
  subscribeFarmSettings,
  subscribePublicCollections,
  subscribeSiteConfig,
  subscribeUserDoc,
  subscribeUserOrders,
  syncUserProfileToFirestore,
} from "../lib/firestore";
import { hasActiveMembershipOrder, hasActivePaidPlan, isAdFreeUser } from "../lib/adFreeGate";
import { applySiteThemeToDom } from "../lib/applySiteTheme";
import { COLLECTIONS, type CollectionItem } from "../data/catalog";
import type { CatalogListing, FarmSettings, OrderRecord, UserDirectoryRecord } from "../types/admin";
import { DEFAULT_SITE_CONFIG, type SiteConfig } from "../types/siteConfig";

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  phoneNumber?: string;
  emailVerified: boolean;
  photoURL: string | null;
  provider: "google" | "email" | "phone";
  isPremium?: boolean;
  premiumPlan?: "VIP Monthly" | "VIP Yearly";
  joinedAt: string;
}

export interface FirebaseAuthFailure {
  code: string;
  message: string;
}

export interface OrderDraft {
  itemName: string;
  itemType: "bird" | "membership";
  unitPricePKR: number;
  quantity: number;
  planType?: "VIP Monthly" | "VIP Yearly";
}

interface AppContextValue {
  user: UserProfile | null;
  isAdmin: boolean;
  isAuthLoading: boolean;
  redirectError: FirebaseAuthFailure | null;
  clearRedirectError: () => void;
  route: AppRoute;
  navigateTo: (path: AppRoute, sectionId?: string) => void;
  farmSettings: FarmSettings;
  siteConfig: SiteConfig;
  catalogListings: CatalogListing[];
  displayCollections: CollectionItem[];
  userOrders: OrderRecord[];
  userDoc: UserDirectoryRecord | null;
  isAdFree: boolean;
  isMuted: boolean;
  toggleMute: () => void;
  playClick: () => void;
  playSuccess: () => void;
  loginWithGoogle: () => Promise<{ redirected: boolean }>;
  loginWithEmail: (email: string, password: string) => Promise<void>;
  signupWithEmail: (name: string, email: string, password: string) => Promise<void>;
  completePhoneSignIn: (fbUser: FirebaseUser) => Promise<void>;
  logout: () => Promise<void>;
  submitOrder: (input: {
    phone: string;
    easypaisaTrxId: string;
    quantity: number;
    proofImageUrl?: string;
    itemName: string;
    itemType: "bird" | "membership";
    totalPKR: number;
  }) => Promise<OrderRecord>;
  isAuthModalOpen: boolean;
  setAuthModalOpen: (open: boolean) => void;
  isLogoutModalOpen: boolean;
  setLogoutModalOpen: (open: boolean) => void;
  isVerifiedModalOpen: boolean;
  setVerifiedModalOpen: (open: boolean) => void;
  isPrivacyModalOpen: boolean;
  setPrivacyModalOpen: (open: boolean) => void;
  isPaymentModalOpen: boolean;
  selectedPlan: "VIP Monthly" | "VIP Yearly";
  orderDraft: OrderDraft | null;
  openPaymentModal: (plan: "VIP Monthly" | "VIP Yearly") => void;
  openOrderPaymentModal: (draft: OrderDraft) => void;
  closePaymentModal: () => void;
  selectedCollection: CollectionItem | null;
  setSelectedCollection: (item: CollectionItem | null) => void;
  isProfileModalOpen: boolean;
  setProfileModalOpen: (open: boolean) => void;
}

const STORAGE_MUTED_KEY = "rjb_muted_v1";

const AppContext = createContext<AppContextValue | null>(null);

function playTone(frequency: number, duration: number, volume: number) {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(frequency, ctx.currentTime);
    gain.gain.setValueAtTime(volume, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration);
    osc.onended = () => {
      ctx.close().catch(() => {});
    };
  } catch {
    // Audio playback silently ignored if blocked by browser autoplay policy.
  }
}

function mapFirebaseUser(fbUser: FirebaseUser): UserProfile {
  const email = fbUser.email || "";
  const phoneNumber = fbUser.phoneNumber || undefined;
  const fallbackName = email
    ? email
        .split("@")[0]
        .replace(/[._-]+/g, " ")
        .replace(/\b\w/g, (ch) => ch.toUpperCase())
    : phoneNumber || "Member";

  const hasGoogle = fbUser.providerData.some((p) => p.providerId === "google.com");
  const hasPhone =
    fbUser.providerData.some((p) => p.providerId === "phone") || (Boolean(phoneNumber) && !email);
  const created = fbUser.metadata.creationTime
    ? new Date(fbUser.metadata.creationTime)
    : new Date();

  return {
    uid: fbUser.uid,
    name: fbUser.displayName?.trim() || fallbackName,
    email,
    phoneNumber,
    emailVerified: fbUser.emailVerified === true,
    photoURL: fbUser.photoURL || null,
    provider: hasGoogle ? "google" : hasPhone ? "phone" : "email",
    isPremium: false,
    joinedAt: created.toLocaleDateString("en-US", { month: "long", year: "numeric" }),
  };
}

function extractAuthFailure(err: unknown, context: string): FirebaseAuthFailure & Error {
  const code =
    typeof err === "object" && err !== null && "code" in err && typeof err.code === "string"
      ? err.code
      : "auth/unknown";
  const message =
    typeof err === "object" && err !== null && "message" in err && typeof err.message === "string"
      ? err.message
      : "An unexpected authentication error occurred.";

  console.error(`[Firebase Auth] ${context}:`, { code, message, error: err });

  const wrapped = new Error(message) as FirebaseAuthFailure & Error;
  wrapped.code = code;
  wrapped.message = message;
  return wrapped;
}

const REDIRECT_FALLBACK_CODES = new Set([
  "auth/popup-blocked",
  "auth/operation-not-supported-in-this-environment",
  "auth/web-storage-unsupported",
  "auth/internal-error",
]);

export type AppRoute = "/" | "/gallery" | "/admin";

function readCurrentRoute(): AppRoute {
  if (typeof window === "undefined") return "/";
  const path = window.location.pathname;
  if (path.startsWith("/admin")) return "/admin";
  if (path.startsWith("/gallery")) return "/gallery";
  return "/";
}

function listingToCollectionItem(item: CatalogListing): CollectionItem {
  const category: "peafowl" | "breeding" =
    item.category === "Breeding & Eggs" ? "breeding" : "peafowl";
  const priceText =
    item.priceRangeLabel?.trim() || `PKR ${Number(item.pricePKR || 0).toLocaleString("en-PK")}`;
  return {
    id: item.id,
    name: item.name,
    category,
    bloodline: item.bloodline,
    subtitle: item.category,
    availability: item.inStock ? (item.stockQty <= 2 ? "Limited Stock" : "Available") : "Sold Out",
    priceRange: priceText,
    pricePKR: Number(item.pricePKR || 0),
    inStock: item.inStock,
    ageStage: item.ageStage || "Contact for age details",
    origin: item.origin || FARM_SETTINGS_FALLBACK_ORIGIN,
    description: item.description,
    highlights:
      Array.isArray(item.highlights) && item.highlights.length > 0
        ? item.highlights
        : ["Health-checked prior to dispatch", "Direct breeder consultation included"],
    image: item.imageUrl || "/src/assets/images/collection_indian_blue_1797658096058.jpg",
  };
}

const FARM_SETTINGS_FALLBACK_ORIGIN = "Sangla Hill Sanctuary";

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const [redirectError, setRedirectError] = useState<FirebaseAuthFailure | null>(null);
  const [route, setRoute] = useState<AppRoute>(readCurrentRoute);

  const [farmSettings, setFarmSettings] = useState<FarmSettings>(DEFAULT_FARM_SETTINGS);
  const [siteConfig, setSiteConfig] = useState<SiteConfig>(() => structuredClone(DEFAULT_SITE_CONFIG));
  const [catalogListings, setCatalogListings] = useState<CatalogListing[]>([]);
  const [userOrders, setUserOrders] = useState<OrderRecord[]>([]);
  const [userDoc, setUserDoc] = useState<UserDirectoryRecord | null>(null);

  const [isMuted, setIsMuted] = useState<boolean>(() => {
    try {
      return localStorage.getItem(STORAGE_MUTED_KEY) === "true";
    } catch {
      return false;
    }
  });

  const [isAuthModalOpen, setAuthModalOpen] = useState(false);
  const [isLogoutModalOpen, setLogoutModalOpen] = useState(false);
  const [isVerifiedModalOpen, setVerifiedModalOpen] = useState(false);
  const [isPrivacyModalOpen, setPrivacyModalOpen] = useState(false);
  const [isPaymentModalOpen, setPaymentModalOpen] = useState(false);
  const [isProfileModalOpen, setProfileModalOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<"VIP Monthly" | "VIP Yearly">("VIP Monthly");
  const [orderDraft, setOrderDraft] = useState<OrderDraft | null>(null);
  const [selectedCollection, setSelectedCollection] = useState<CollectionItem | null>(null);

  const isAdmin = useMemo(() => isAuthorizedAdmin(user), [user]);

  const navigateTo = useCallback((path: AppRoute, sectionId?: string) => {
    const nextUrl = sectionId ? `${path}#${sectionId}` : path;
    if (window.location.pathname !== path || window.location.hash !== (sectionId ? `#${sectionId}` : "")) {
      window.history.pushState({}, "", nextUrl);
    }
    setRoute(path);
    if (sectionId) {
      window.setTimeout(() => {
        const target = document.getElementById(sectionId);
        if (target) {
          target.scrollIntoView({ behavior: "smooth" });
        } else {
          window.scrollTo({ top: 0, behavior: "smooth" });
        }
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, []);

  useEffect(() => {
    const onPopState = () => setRoute(readCurrentRoute());
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  // Subscribe to public settings/farm, config/site, and public collections
  useEffect(() => {
    const unsubSettings = subscribeFarmSettings(setFarmSettings);
    const unsubSiteConfig = subscribeSiteConfig(setSiteConfig);
    const unsubCatalog = subscribePublicCollections(setCatalogListings);
    return () => {
      unsubSettings();
      unsubSiteConfig();
      unsubCatalog();
    };
  }, []);

  // Apply live theme CSS custom properties, Google fonts, and SEO metadata
  useEffect(() => {
    applySiteThemeToDom(siteConfig);
  }, [siteConfig]);

  // Sync Firebase Auth state and complete any pending redirect sign-in.
  useEffect(() => {
    let active = true;

    getRedirectResult(auth)
      .then((result) => {
        if (active && result?.user) {
          const profile = mapFirebaseUser(result.user);
          setUser(profile);
          setRedirectError(null);
          setAuthModalOpen(false);
          syncUserProfileToFirestore({
            uid: profile.uid,
            displayName: profile.name,
            email: profile.email,
            photoURL: profile.photoURL,
            provider: profile.provider,
            emailVerified: profile.emailVerified,
          });
        }
      })
      .catch((err) => {
        if (!active) return;
        const failure = extractAuthFailure(err, "getRedirectResult");
        setRedirectError({ code: failure.code, message: failure.message });
      });

    const unsubscribe = onAuthStateChanged(auth, (fbUser) => {
      if (!active) return;
      if (fbUser) {
        const profile = mapFirebaseUser(fbUser);
        setUser(profile);
        syncUserProfileToFirestore({
          uid: profile.uid,
          displayName: profile.name,
          email: profile.email,
          phoneNumber: profile.phoneNumber,
          photoURL: profile.photoURL,
          provider: profile.provider,
          emailVerified: profile.emailVerified,
        });
      } else {
        setUser(null);
      }
      setIsAuthLoading(false);
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  // Subscribe strictly to the logged-in user's own orders and profile doc
  useEffect(() => {
    if (!user?.uid) {
      setUserOrders([]);
      setUserDoc(null);
      return;
    }
    const unsubOrders = subscribeUserOrders(user.uid, setUserOrders);
    const unsubDoc = subscribeUserDoc(user.uid, setUserDoc);
    return () => {
      unsubOrders();
      unsubDoc();
    };
  }, [user?.uid]);

  const effectiveUser = useMemo<UserProfile | null>(() => {
    if (!user) return null;
    const paid = hasActivePaidPlan(user, userDoc, userOrders);
    const membershipOrder = hasActiveMembershipOrder(userOrders);
    const resolvedPlan =
      membershipOrder.planName ||
      (userDoc?.premiumPlan === "VIP Yearly" || userDoc?.tier === "yearly"
        ? "VIP Yearly"
        : userDoc?.premiumPlan === "VIP Monthly" || paid
          ? "VIP Monthly"
          : undefined);
    return {
      ...user,
      isPremium: paid,
      premiumPlan: paid ? resolvedPlan : undefined,
    };
  }, [user, userDoc, userOrders]);

  const isAdFree = useMemo(
    () => isAdFreeUser(effectiveUser, userDoc, siteConfig, userOrders),
    [effectiveUser, userDoc, siteConfig, userOrders],
  );

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_MUTED_KEY, String(isMuted));
    } catch {
      // Ignore storage quota errors.
    }
  }, [isMuted]);

  const displayCollections = useMemo<CollectionItem[]>(() => {
    if (catalogListings.length > 0) {
      return catalogListings.map(listingToCollectionItem);
    }
    return COLLECTIONS;
  }, [catalogListings]);

  const toggleMute = useCallback(() => {
    setIsMuted((prev) => !prev);
  }, []);

  const playClick = useCallback(() => {
    if (!isMuted) playTone(520, 0.055, 0.03);
  }, [isMuted]);

  const playSuccess = useCallback(() => {
    if (!isMuted) {
      playTone(587.33, 0.12, 0.045);
      setTimeout(() => playTone(880, 0.18, 0.04), 90);
    }
  }, [isMuted]);

  const clearRedirectError = useCallback(() => {
    setRedirectError(null);
  }, []);

  const loginWithGoogle = useCallback(async (): Promise<{ redirected: boolean }> => {
    setRedirectError(null);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      setUser(mapFirebaseUser(result.user));
      return { redirected: false };
    } catch (err: unknown) {
      const failure = extractAuthFailure(err, "signInWithPopup");

      if (REDIRECT_FALLBACK_CODES.has(failure.code)) {
        try {
          await signInWithRedirect(auth, googleProvider);
          return { redirected: true };
        } catch (redirectErr) {
          throw extractAuthFailure(redirectErr, "signInWithRedirect");
        }
      }

      throw failure;
    }
  }, []);

  const loginWithEmail = useCallback(async (email: string, password: string): Promise<void> => {
    try {
      const result = await signInWithEmailAndPassword(auth, email.trim(), password);
      setUser(mapFirebaseUser(result.user));
    } catch (err) {
      throw extractAuthFailure(err, "signInWithEmailAndPassword");
    }
  }, []);

  const signupWithEmail = useCallback(
    async (name: string, email: string, password: string): Promise<void> => {
      try {
        const result = await createUserWithEmailAndPassword(auth, email.trim(), password);
        const trimmedName = name.trim();
        if (trimmedName) {
          await updateProfile(result.user, { displayName: trimmedName });
        }
        const profile: UserProfile = {
          ...mapFirebaseUser(result.user),
          name: trimmedName || mapFirebaseUser(result.user).name,
        };
        setUser(profile);
        await syncUserProfileToFirestore({
          uid: profile.uid,
          displayName: profile.name,
          email: profile.email,
          photoURL: profile.photoURL,
          provider: profile.provider,
          emailVerified: profile.emailVerified,
        });
      } catch (err) {
        throw extractAuthFailure(err, "createUserWithEmailAndPassword");
      }
    },
    [],
  );

  const completePhoneSignIn = useCallback(async (fbUser: FirebaseUser): Promise<void> => {
    const profile = mapFirebaseUser(fbUser);
    setUser(profile);
    await syncUserProfileToFirestore({
      uid: profile.uid,
      displayName: profile.name,
      email: profile.email,
      phoneNumber: profile.phoneNumber,
      photoURL: profile.photoURL,
      provider: profile.provider,
      emailVerified: profile.emailVerified,
    });
  }, []);

  const logout = useCallback(async (): Promise<void> => {
    try {
      await signOut(auth);
      setUser(null);
      setUserOrders([]);
      setUserDoc(null);
      setRedirectError(null);
      setLogoutModalOpen(false);
      setProfileModalOpen(false);
      if (window.location.pathname.startsWith("/admin")) {
        window.history.pushState({}, "", "/");
        setRoute("/");
      }
    } catch (err) {
      throw extractAuthFailure(err, "signOut");
    }
  }, []);

  const openPaymentModal = useCallback(
    (plan: "VIP Monthly" | "VIP Yearly") => {
      const unitPricePKR =
        plan === "VIP Yearly" ? farmSettings.vipYearlyPKR : farmSettings.vipMonthlyPKR;
      setSelectedPlan(plan);
      setOrderDraft({
        itemName: plan,
        itemType: "membership",
        unitPricePKR,
        quantity: 1,
        planType: plan,
      });
      setPaymentModalOpen(true);
    },
    [farmSettings.vipMonthlyPKR, farmSettings.vipYearlyPKR],
  );

  const openOrderPaymentModal = useCallback((draft: OrderDraft) => {
    setOrderDraft(draft);
    setPaymentModalOpen(true);
  }, []);

  const closePaymentModal = useCallback(() => {
    setPaymentModalOpen(false);
    setOrderDraft(null);
  }, []);

  const submitOrder = useCallback(
    async (input: {
      phone: string;
      easypaisaTrxId: string;
      quantity: number;
      proofImageUrl?: string;
      itemName: string;
      itemType: "bird" | "membership";
      totalPKR: number;
    }): Promise<OrderRecord> => {
      const activeAuthUser = auth.currentUser;
      if (!user || !activeAuthUser?.uid) {
        throw new Error("Please log in before submitting an EasyPaisa payment verification.");
      }
      return createOrderInFirestore({
        userId: activeAuthUser.uid,
        customerName: user.name,
        customerEmail: activeAuthUser.email || user.email,
        phone: input.phone,
        itemName: input.itemName,
        itemType: input.itemType,
        quantity: input.quantity,
        totalPKR: input.totalPKR,
        easypaisaTrxId: input.easypaisaTrxId,
        proofImageUrl: input.proofImageUrl,
      });
    },
    [user],
  );

  return (
    <AppContext.Provider
      value={{
        user: effectiveUser,
        isAdmin,
        isAuthLoading,
        redirectError,
        clearRedirectError,
        route,
        navigateTo,
        farmSettings,
        siteConfig,
        catalogListings,
        displayCollections,
        userOrders,
        userDoc,
        isAdFree,
        isMuted,
        toggleMute,
        playClick,
        playSuccess,
        loginWithGoogle,
        loginWithEmail,
        signupWithEmail,
        completePhoneSignIn,
        logout,
        submitOrder,
        isAuthModalOpen,
        setAuthModalOpen,
        isLogoutModalOpen,
        setLogoutModalOpen,
        isVerifiedModalOpen,
        setVerifiedModalOpen,
        isPrivacyModalOpen,
        setPrivacyModalOpen,
        isPaymentModalOpen,
        selectedPlan,
        orderDraft,
        openPaymentModal,
        openOrderPaymentModal,
        closePaymentModal,
        selectedCollection,
        setSelectedCollection,
        isProfileModalOpen,
        setProfileModalOpen,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}
