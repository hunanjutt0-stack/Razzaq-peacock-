import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowLeft, Loader2, Phone, X } from "lucide-react";
import {
  RecaptchaVerifier,
  signInWithPhoneNumber,
  type ConfirmationResult,
} from "firebase/auth";
import { auth } from "../lib/firebase";
import { useApp, type FirebaseAuthFailure } from "../contexts/AppContext";
import { FARM_INFO } from "../data/catalog";
import { GoogleIcon } from "./Icons";

const E164_REGEX = /^\+[1-9]\d{7,14}$/;
const DEFAULT_PHONE_PREFIX = "+92";

function toAuthFailure(err: unknown): FirebaseAuthFailure {
  const code =
    typeof err === "object" && err !== null && "code" in err && typeof err.code === "string"
      ? err.code
      : "auth/unknown";
  const message =
    typeof err === "object" && err !== null && "message" in err && typeof err.message === "string"
      ? err.message
      : "Authentication failed. Please try again.";
  return { code, message };
}

function formatPhoneAuthError(err: unknown): FirebaseAuthFailure {
  const failure = toAuthFailure(err);
  switch (failure.code) {
    case "auth/invalid-phone-number":
      return {
        code: failure.code,
        message: "Invalid phone number. Please use E.164 format (e.g., +923417975790).",
      };
    case "auth/missing-phone-number":
      return {
        code: failure.code,
        message: "Please enter your phone number including country code (e.g., +923417975790).",
      };
    case "auth/invalid-verification-code":
      return {
        code: failure.code,
        message: "Incorrect 6-digit OTP code. Please double-check the SMS and try again.",
      };
    case "auth/code-expired":
      return {
        code: failure.code,
        message: "This OTP code has expired. Tap Change Number to request a new code.",
      };
    case "auth/session-expired":
      return {
        code: failure.code,
        message: "Your SMS verification session expired. Please request a new OTP code.",
      };
    case "auth/too-many-requests":
      return {
        code: failure.code,
        message: "Too many SMS attempts. Please wait a few minutes before trying again.",
      };
    case "auth/quota-exceeded":
      return {
        code: failure.code,
        message: "SMS quota exceeded for today. Please try again later or sign in with Google.",
      };
    case "auth/operation-not-allowed":
      return {
        code: failure.code,
        message:
          "Phone Sign-In is not enabled in Firebase Console yet. Enable it under Authentication → Sign-in method → Phone.",
      };
    case "auth/billing-not-enabled":
      return {
        code: failure.code,
        message:
          "Real SMS delivery requires Firebase Blaze billing (or add test phone numbers in Firebase Console).",
      };
    case "auth/captcha-check-failed":
    case "auth/invalid-app-credential":
      return {
        code: failure.code,
        message:
          "Security verification (reCAPTCHA) failed. Please retry or check Authorized domains in Firebase Console.",
      };
    default:
      return failure;
  }
}

function normalizePhoneInput(raw: string): string {
  return raw.replace(/[\s()-]+/g, "").trim();
}

export function AuthModal() {
  const {
    isAuthModalOpen,
    setAuthModalOpen,
    loginWithGoogle,
    loginWithEmail,
    signupWithEmail,
    completePhoneSignIn,
    redirectError,
    clearRedirectError,
    playClick,
    playSuccess,
  } = useApp();

  const [mode, setMode] = useState<"login" | "signup" | "phone">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [authError, setAuthError] = useState<FirebaseAuthFailure | null>(null);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [isEmailLoading, setIsEmailLoading] = useState(false);

  // Phone SMS OTP state
  const [phoneStep, setPhoneStep] = useState<"number" | "otp">("number");
  const [phoneInput, setPhoneInput] = useState(DEFAULT_PHONE_PREFIX);
  const [sentPhoneNumber, setSentPhoneNumber] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [isPhoneSending, setIsPhoneSending] = useState(false);
  const [isPhoneVerifying, setIsPhoneVerifying] = useState(false);

  const recaptchaContainerRef = useRef<HTMLDivElement | null>(null);
  const recaptchaVerifierRef = useRef<RecaptchaVerifier | null>(null);
  const confirmationResultRef = useRef<ConfirmationResult | null>(null);

  const clearRecaptcha = useCallback(() => {
    if (recaptchaVerifierRef.current) {
      try {
        recaptchaVerifierRef.current.clear();
      } catch {
        // Ignore cleanup errors if the widget was already torn down.
      }
      recaptchaVerifierRef.current = null;
    }
    if (recaptchaContainerRef.current) {
      recaptchaContainerRef.current.innerHTML = "";
    }
  }, []);

  const resetPhoneState = useCallback(() => {
    clearRecaptcha();
    confirmationResultRef.current = null;
    setPhoneStep("number");
    setOtpCode("");
    setSentPhoneNumber("");
  }, [clearRecaptcha]);

  // Never keep stale errors, passwords, or active reCAPTCHA instances across open/close.
  useEffect(() => {
    if (isAuthModalOpen) {
      setAuthError(redirectError);
    } else {
      setAuthError(null);
      setPassword("");
      setConfirmPassword("");
      resetPhoneState();
      setPhoneInput(DEFAULT_PHONE_PREFIX);
      setMode("login");
    }
  }, [isAuthModalOpen, redirectError, resetPhoneState]);

  useEffect(() => {
    return () => {
      clearRecaptcha();
    };
  }, [clearRecaptcha]);

  if (!isAuthModalOpen) return null;

  const isBusy = isGoogleLoading || isEmailLoading || isPhoneSending || isPhoneVerifying;

  const resetAndClose = () => {
    if (isBusy) return;
    setAuthError(null);
    clearRedirectError();
    setPassword("");
    setConfirmPassword("");
    resetPhoneState();
    setPhoneInput(DEFAULT_PHONE_PREFIX);
    setMode("login");
    setAuthModalOpen(false);
  };

  const handleGoogleSignIn = async () => {
    playClick();
    setAuthError(null);
    clearRedirectError();
    clearRecaptcha();
    setIsGoogleLoading(true);
    try {
      const { redirected } = await loginWithGoogle();
      if (!redirected) {
        playSuccess();
        setPassword("");
        setConfirmPassword("");
        resetPhoneState();
        setAuthModalOpen(false);
      }
    } catch (err) {
      const failure = toAuthFailure(err);
      console.error("[AuthModal] Google sign-in error:", failure, err);
      setAuthError(failure);
    } finally {
      setIsGoogleLoading(false);
    }
  };

  const handleEmailSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    clearRedirectError();

    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setAuthError({
        code: "validation/invalid-email",
        message: "Please enter a valid email address.",
      });
      return;
    }

    if (mode === "signup" && name.trim().length < 2) {
      setAuthError({
        code: "validation/invalid-name",
        message: "Please enter your full name.",
      });
      return;
    }

    if (password.length < 6) {
      setAuthError({
        code: "validation/weak-password",
        message: "Please enter a password of at least 6 characters.",
      });
      return;
    }

    if (mode === "signup" && password !== confirmPassword) {
      setAuthError({
        code: "validation/password-mismatch",
        message: "Passwords do not match. Please re-enter your confirm password.",
      });
      return;
    }

    setIsEmailLoading(true);
    try {
      if (mode === "signup") {
        await signupWithEmail(name.trim(), trimmedEmail, password);
      } else {
        await loginWithEmail(trimmedEmail, password);
      }
      playSuccess();
      setPassword("");
      setConfirmPassword("");
      setAuthModalOpen(false);
    } catch (err) {
      const failure = toAuthFailure(err);
      console.error("[AuthModal] Email auth error:", failure, err);
      setAuthError(failure);
    } finally {
      setIsEmailLoading(false);
    }
  };

  const handleSendOtp = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    clearRedirectError();

    const normalized = normalizePhoneInput(phoneInput);
    if (!E164_REGEX.test(normalized)) {
      setAuthError({
        code: "auth/invalid-phone-number",
        message:
          "Please enter a valid number in E.164 format starting with + and country code (e.g., +923417975790).",
      });
      return;
    }

    if (!recaptchaContainerRef.current) {
      setAuthError({
        code: "auth/captcha-check-failed",
        message: "Verification container is not ready. Please reopen the dialog and try again.",
      });
      return;
    }

    setIsPhoneSending(true);
    try {
      // Always start with a fresh invisible RecaptchaVerifier to prevent duplicate-render errors.
      clearRecaptcha();
      const verifier = new RecaptchaVerifier(auth, recaptchaContainerRef.current, {
        size: "invisible",
        callback: () => {
          // reCAPTCHA solved automatically before SMS dispatch.
        },
        "expired-callback": () => {
          clearRecaptcha();
          setAuthError({
            code: "auth/captcha-check-failed",
            message: "reCAPTCHA expired. Please tap Send OTP again.",
          });
        },
      });
      recaptchaVerifierRef.current = verifier;
      await verifier.render();

      const confirmation = await signInWithPhoneNumber(auth, normalized, verifier);
      confirmationResultRef.current = confirmation;
      setSentPhoneNumber(normalized);
      setOtpCode("");
      setPhoneStep("otp");
      playSuccess();
    } catch (err) {
      clearRecaptcha();
      const failure = formatPhoneAuthError(err);
      console.error("[AuthModal] Phone send OTP error:", failure, err);
      setAuthError(failure);
    } finally {
      setIsPhoneSending(false);
    }
  };

  const handleVerifyOtp = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    clearRedirectError();

    const cleanedCode = otpCode.replace(/\D+/g, "");
    if (cleanedCode.length !== 6) {
      setAuthError({
        code: "auth/invalid-verification-code",
        message: "Please enter the 6-digit verification code sent to your phone.",
      });
      return;
    }

    if (!confirmationResultRef.current) {
      setPhoneStep("number");
      clearRecaptcha();
      setAuthError({
        code: "auth/session-expired",
        message: "Verification session expired. Please request a new OTP code.",
      });
      return;
    }

    setIsPhoneVerifying(true);
    try {
      const credential = await confirmationResultRef.current.confirm(cleanedCode);
      await completePhoneSignIn(credential.user);
      playSuccess();
      resetPhoneState();
      setPhoneInput(DEFAULT_PHONE_PREFIX);
      setAuthModalOpen(false);
    } catch (err) {
      const failure = formatPhoneAuthError(err);
      console.error("[AuthModal] Phone verify OTP error:", failure, err);
      setAuthError(failure);
    } finally {
      setIsPhoneVerifying(false);
    }
  };

  const switchMode = (nextMode: "login" | "signup" | "phone") => {
    if (isBusy) return;
    playClick();
    setAuthError(null);
    clearRedirectError();
    if (nextMode !== "phone") {
      resetPhoneState();
    }
    setMode(nextMode);
  };

  const headingTitle =
    mode === "phone"
      ? phoneStep === "otp"
        ? "Verify OTP"
        : "Sign In with Phone"
      : mode === "login"
        ? "Welcome Back"
        : "Create Account";

  return (
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
      onClick={resetAndClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="auth-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="bg-white max-w-md w-full rounded-2xl p-7 sm:p-8 shadow-2xl relative animate-[fadeIn_0.18s_ease-out] max-h-[92vh] overflow-y-auto"
      >
        <button
          type="button"
          onClick={() => {
            playClick();
            resetAndClose();
          }}
          disabled={isBusy}
          aria-label="Close sign in dialog"
          className="absolute top-4 right-4 w-9 h-9 rounded-full text-neutral-500 hover:text-black hover:bg-neutral-100 flex items-center justify-center transition-colors disabled:opacity-40"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="text-center mb-6">
          <h2 id="auth-modal-title" className="font-serif text-2xl font-semibold text-[#0D0D0D]">
            {headingTitle}
          </h2>
          <p className="text-sm text-neutral-500 mt-1.5">
            {mode === "phone" && phoneStep === "otp"
              ? `Enter the 6-digit SMS code sent to ${sentPhoneNumber}.`
              : `Sign in to view reference prices and order directly from ${FARM_INFO.brandName}.`}
          </p>
        </div>

        <div className="grid grid-cols-3 gap-1 p-1 bg-neutral-100 rounded-lg mb-5">
          <button
            type="button"
            disabled={isBusy}
            onClick={() => switchMode("login")}
            className={`py-2 text-xs sm:text-sm font-medium rounded-md transition-colors ${
              mode === "login" ? "bg-white text-[#0D0D0D] shadow-sm" : "text-neutral-600"
            }`}
          >
            Log In
          </button>
          <button
            type="button"
            disabled={isBusy}
            onClick={() => switchMode("signup")}
            className={`py-2 text-xs sm:text-sm font-medium rounded-md transition-colors ${
              mode === "signup" ? "bg-white text-[#0D0D0D] shadow-sm" : "text-neutral-600"
            }`}
          >
            Sign Up
          </button>
          <button
            type="button"
            disabled={isBusy}
            onClick={() => switchMode("phone")}
            className={`py-2 text-xs sm:text-sm font-medium rounded-md transition-colors ${
              mode === "phone" ? "bg-white text-[#0D0D0D] shadow-sm" : "text-neutral-600"
            }`}
          >
            Phone
          </button>
        </div>

        {authError && (
          <div
            role="alert"
            className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800 leading-relaxed"
          >
            <p className="font-semibold break-all">{authError.code}</p>
            <p className="mt-1 break-words">{authError.message}</p>
            {authError.code === "auth/unauthorized-domain" && (
              <p className="mt-1.5 text-red-700">
                Add <strong className="break-all">{window.location.hostname}</strong> in Firebase
                Console → Authentication → Settings → Authorized domains.
              </p>
            )}
          </div>
        )}

        {mode === "phone" ? (
          <div className="space-y-4">
            {phoneStep === "number" ? (
              <form onSubmit={handleSendOtp} className="space-y-4">
                <div>
                  <label
                    htmlFor="auth-phone"
                    className="block text-xs font-medium text-neutral-700 mb-1.5"
                  >
                    Phone Number
                  </label>
                  <input
                    id="auth-phone"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    disabled={isBusy}
                    value={phoneInput}
                    onChange={(e) => setPhoneInput(e.target.value)}
                    placeholder="+923417975790"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-neutral-300 text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-[#0D0D0D] disabled:bg-neutral-50"
                  />
                  <p className="text-[11px] text-neutral-500 mt-1.5">
                    Default country code is Pakistan (+92). Use E.164 format, e.g.{" "}
                    <span className="font-mono text-neutral-700">+923417975790</span>.
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={isBusy}
                  className="w-full py-3 bg-[#0D0D0D] text-white text-sm font-semibold rounded-lg hover:bg-neutral-800 transition-colors min-h-[44px] inline-flex items-center justify-center gap-2 disabled:opacity-60"
                >
                  {isPhoneSending && <Loader2 className="w-4 h-4 animate-spin" />}
                  {isPhoneSending ? "Sending OTP..." : "Send OTP"}
                </button>
              </form>
            ) : (
              <form onSubmit={handleVerifyOtp} className="space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label
                      htmlFor="auth-otp"
                      className="block text-xs font-medium text-neutral-700"
                    >
                      6-Digit Verification Code
                    </label>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => {
                        playClick();
                        setAuthError(null);
                        resetPhoneState();
                      }}
                      className="text-xs font-medium text-[#9C7C1C] hover:text-[#0D0D0D] transition-colors disabled:opacity-50"
                    >
                      Change Number
                    </button>
                  </div>
                  <input
                    id="auth-otp"
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={6}
                    disabled={isBusy}
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value.replace(/\D+/g, "").slice(0, 6))}
                    placeholder="123456"
                    className="w-full px-3.5 py-3 rounded-lg border border-neutral-300 text-center text-lg font-semibold tracking-[0.45em] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#0D0D0D] disabled:bg-neutral-50"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isBusy}
                  className="w-full py-3 bg-[#0D0D0D] text-white text-sm font-semibold rounded-lg hover:bg-neutral-800 transition-colors min-h-[44px] inline-flex items-center justify-center gap-2 disabled:opacity-60"
                >
                  {isPhoneVerifying && <Loader2 className="w-4 h-4 animate-spin" />}
                  {isPhoneVerifying ? "Verifying..." : "Verify & Sign In"}
                </button>
              </form>
            )}

            <button
              type="button"
              disabled={isBusy}
              onClick={() => switchMode("login")}
              className="w-full py-2 text-xs font-medium text-neutral-600 hover:text-[#0D0D0D] transition-colors inline-flex items-center justify-center gap-1.5 disabled:opacity-50"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Email &amp; Google Sign-In
            </button>
          </div>
        ) : (
          <>
            {/* Continue with Google */}
            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={isBusy}
              className="w-full py-3 px-4 rounded-lg border border-[#0D0D0D] bg-white text-[#0D0D0D] text-sm font-semibold hover:bg-[#0D0D0D] hover:text-white transition-colors inline-flex items-center justify-center gap-3 min-h-[46px] disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A434]"
            >
              {isGoogleLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <GoogleIcon className="w-4 h-4 shrink-0" />
              )}
              <span className="whitespace-nowrap">
                {isGoogleLoading ? "Connecting to Google..." : "Continue with Google"}
              </span>
            </button>

            {/* Continue with Phone */}
            <button
              type="button"
              onClick={() => switchMode("phone")}
              disabled={isBusy}
              className="w-full mt-2.5 py-2.5 px-4 rounded-lg border border-neutral-300 bg-white text-[#0D0D0D] text-sm font-medium hover:border-[#0D0D0D] hover:bg-neutral-50 transition-colors inline-flex items-center justify-center gap-2.5 min-h-[44px] disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A434]"
            >
              <Phone className="w-4 h-4 shrink-0 text-[#9C7C1C]" />
              <span className="whitespace-nowrap">Continue with Phone</span>
            </button>

            <div className="flex items-center gap-3 my-5">
              <div className="h-px bg-neutral-200 flex-1" />
              <span className="text-xs text-neutral-400">or with email</span>
              <div className="h-px bg-neutral-200 flex-1" />
            </div>

            <form onSubmit={handleEmailSubmit} className="space-y-4">
              {mode === "signup" && (
                <div>
                  <label
                    htmlFor="auth-name"
                    className="block text-xs font-medium text-neutral-700 mb-1.5"
                  >
                    Full Name
                  </label>
                  <input
                    id="auth-name"
                    type="text"
                    disabled={isBusy}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Tariq Mahmood"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-neutral-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0D0D0D] disabled:bg-neutral-50"
                  />
                </div>
              )}

              <div>
                <label
                  htmlFor="auth-email"
                  className="block text-xs font-medium text-neutral-700 mb-1.5"
                >
                  Email Address
                </label>
                <input
                  id="auth-email"
                  type="email"
                  disabled={isBusy}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-neutral-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0D0D0D] disabled:bg-neutral-50"
                />
              </div>

              <div>
                <label
                  htmlFor="auth-password"
                  className="block text-xs font-medium text-neutral-700 mb-1.5"
                >
                  Password
                </label>
                <input
                  id="auth-password"
                  type="password"
                  disabled={isBusy}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-neutral-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0D0D0D] disabled:bg-neutral-50"
                />
              </div>

              {mode === "signup" && (
                <div>
                  <label
                    htmlFor="auth-confirm-password"
                    className="block text-xs font-medium text-neutral-700 mb-1.5"
                  >
                    Confirm Password
                  </label>
                  <input
                    id="auth-confirm-password"
                    type="password"
                    disabled={isBusy}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter your password"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-neutral-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0D0D0D] disabled:bg-neutral-50"
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={isBusy}
                className="w-full py-3 bg-[#0D0D0D] text-white text-sm font-semibold rounded-lg hover:bg-neutral-800 transition-colors min-h-[44px] mt-2 inline-flex items-center justify-center gap-2 disabled:opacity-60"
              >
                {isEmailLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                {mode === "login" ? "Log In" : "Create Account"}
              </button>
            </form>
          </>
        )}

        {/* Dedicated container for Firebase invisible RecaptchaVerifier */}
        <div id="rjb-recaptcha-container" ref={recaptchaContainerRef} />
      </div>
    </div>
  );
}
