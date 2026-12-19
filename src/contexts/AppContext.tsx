import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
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
import { auth, googleProvider } from "../lib/firebase";
import type { CollectionItem } from "../data/catalog";

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  photoURL: string | null;
  provider: "google" | "email";
  isPremium?: boolean;
  premiumPlan?: "VIP Monthly" | "VIP Yearly";
  joinedAt: string;
}

export interface PaymentRequest {
  id: string;
  userEmail: string;
  phoneNumber: string;
  transactionId: string;
  planType: "VIP Monthly" | "VIP Yearly";
  submittedAt: string;
  status: "pending";
}

interface AppContextValue {
  user: UserProfile | null;
  isAuthLoading: boolean;
  redirectError: FirebaseAuthFailure | null;
  clearRedirectError: () => void;
  isMuted: boolean;
  toggleMute: () => void;
  playClick: () => void;
  playSuccess: () => void;
  loginWithGoogle: () => Promise<{ redirected: boolean }>;
  loginWithEmail: (email: string, password: string) => Promise<void>;
  signupWithEmail: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  submitPayment: (req: Omit<PaymentRequest, "id" | "submittedAt" | "status">) => PaymentRequest;
  paymentHistory: PaymentRequest[];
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
  openPaymentModal: (plan: "VIP Monthly" | "VIP Yearly") => void;
  closePaymentModal: () => void;
  selectedCollection: CollectionItem | null;
  setSelectedCollection: (item: CollectionItem | null) => void;
  isProfileModalOpen: boolean;
  setProfileModalOpen: (open: boolean) => void;
}

const STORAGE_MUTED_KEY = "rjb_muted_v1";
const STORAGE_PAYMENTS_KEY = "rjb_payments_v1";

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
  const fallbackName = email
    ? email
        .split("@")[0]
        .replace(/[._-]+/g, " ")
        .replace(/\b\w/g, (ch) => ch.toUpperCase())
    : "Member";

  const hasGoogle = fbUser.providerData.some((p) => p.providerId === "google.com");
  const created = fbUser.metadata.creationTime
    ? new Date(fbUser.metadata.creationTime)
    : new Date();

  return {
    uid: fbUser.uid,
    name: fbUser.displayName?.trim() || fallbackName,
    email,
    photoURL: fbUser.photoURL || null,
    provider: hasGoogle ? "google" : "email",
    isPremium: false,
    joinedAt: created.toLocaleDateString("en-US", { month: "long", year: "numeric" }),
  };
}

export interface FirebaseAuthFailure {
  code: string;
  message: string;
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

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const [redirectError, setRedirectError] = useState<FirebaseAuthFailure | null>(null);

  const [isMuted, setIsMuted] = useState<boolean>(() => {
    try {
      return localStorage.getItem(STORAGE_MUTED_KEY) === "true";
    } catch {
      return false;
    }
  });

  const [paymentHistory, setPaymentHistory] = useState<PaymentRequest[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_PAYMENTS_KEY);
      return saved ? (JSON.parse(saved) as PaymentRequest[]) : [];
    } catch {
      return [];
    }
  });

  const [isAuthModalOpen, setAuthModalOpen] = useState(false);
  const [isLogoutModalOpen, setLogoutModalOpen] = useState(false);
  const [isVerifiedModalOpen, setVerifiedModalOpen] = useState(false);
  const [isPrivacyModalOpen, setPrivacyModalOpen] = useState(false);
  const [isPaymentModalOpen, setPaymentModalOpen] = useState(false);
  const [isProfileModalOpen, setProfileModalOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<"VIP Monthly" | "VIP Yearly">("VIP Monthly");
  const [selectedCollection, setSelectedCollection] = useState<CollectionItem | null>(null);

  // Sync Firebase Auth state and complete any pending redirect sign-in.
  useEffect(() => {
    let active = true;

    getRedirectResult(auth)
      .then((result) => {
        if (active && result?.user) {
          setUser(mapFirebaseUser(result.user));
          setRedirectError(null);
          setAuthModalOpen(false);
        }
      })
      .catch((err) => {
        if (!active) return;
        const failure = extractAuthFailure(err, "getRedirectResult");
        setRedirectError({ code: failure.code, message: failure.message });
      });

    const unsubscribe = onAuthStateChanged(auth, (fbUser) => {
      if (!active) return;
      setUser(fbUser ? mapFirebaseUser(fbUser) : null);
      setIsAuthLoading(false);
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_MUTED_KEY, String(isMuted));
    } catch {
      // Ignore storage quota errors.
    }
  }, [isMuted]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_PAYMENTS_KEY, JSON.stringify(paymentHistory));
    } catch {
      // Ignore storage quota errors.
    }
  }, [paymentHistory]);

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

      // Fall back to redirect when popups are blocked or fail in iframe/mobile environments.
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
        if (name.trim()) {
          await updateProfile(result.user, { displayName: name.trim() });
        }
        setUser({
          ...mapFirebaseUser(result.user),
          name: name.trim() || mapFirebaseUser(result.user).name,
        });
      } catch (err) {
        throw extractAuthFailure(err, "createUserWithEmailAndPassword");
      }
    },
    [],
  );

  const logout = useCallback(async (): Promise<void> => {
    try {
      await signOut(auth);
      setUser(null);
      setRedirectError(null);
      setLogoutModalOpen(false);
      setProfileModalOpen(false);
    } catch (err) {
      throw extractAuthFailure(err, "signOut");
    }
  }, []);

  const openPaymentModal = useCallback((plan: "VIP Monthly" | "VIP Yearly") => {
    setSelectedPlan(plan);
    setPaymentModalOpen(true);
  }, []);

  const closePaymentModal = useCallback(() => {
    setPaymentModalOpen(false);
  }, []);

  const submitPayment = useCallback(
    (req: Omit<PaymentRequest, "id" | "submittedAt" | "status">): PaymentRequest => {
      const record: PaymentRequest = {
        ...req,
        id: `RJB-${Date.now().toString().slice(-6)}`,
        submittedAt: new Date().toLocaleString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        }),
        status: "pending",
      };
      setPaymentHistory((prev) => [record, ...prev]);
      return record;
    },
    [],
  );

  return (
    <AppContext.Provider
      value={{
        user,
        isAuthLoading,
        redirectError,
        clearRedirectError,
        isMuted,
        toggleMute,
        playClick,
        playSuccess,
        loginWithGoogle,
        loginWithEmail,
        signupWithEmail,
        logout,
        submitPayment,
        paymentHistory,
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
        openPaymentModal,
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
