import { useEffect, useState, type FormEvent } from "react";
import { ArrowLeft, Loader2, MailCheck, X } from "lucide-react";
import { useApp, type FirebaseAuthFailure } from "../contexts/AppContext";
import { FARM_INFO } from "../data/catalog";
import { GoogleIcon } from "./Icons";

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

async function postJson<T>(url: string, body: Record<string, unknown>): Promise<T> {
  let response: Response;
  try {
    response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch (err) {
    throw {
      code: "otp/network-error",
      message:
        err instanceof Error && err.message
          ? `Could not reach verification server: ${err.message}`
          : "Could not reach verification server. You can still use Continue with Google.",
    };
  }

  let data: Record<string, unknown> = {};
  try {
    data = (await response.json()) as Record<string, unknown>;
  } catch {
    // Non-JSON response fallback handled below.
  }

  if (!response.ok) {
    const code = typeof data.code === "string" ? data.code : `otp/http-${response.status}`;
    const message =
      typeof data.error === "string"
        ? data.error
        : "Email OTP service is unavailable right now. Please try again or use Continue with Google.";
    const retryAfterSeconds =
      typeof data.retryAfterSeconds === "number" ? data.retryAfterSeconds : undefined;
    const challenge = typeof data.challenge === "string" ? data.challenge : undefined;
    throw { code, message, retryAfterSeconds, challenge };
  }

  return data as T;
}

export function AuthModal() {
  const {
    isAuthModalOpen,
    setAuthModalOpen,
    loginWithGoogle,
    loginWithEmail,
    signupWithEmail,
    redirectError,
    clearRedirectError,
    playClick,
    playSuccess,
  } = useApp();

  const [mode, setMode] = useState<"login" | "signup">("login");
  const [signupStep, setSignupStep] = useState<"form" | "otp">("form");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [otpChallenge, setOtpChallenge] = useState<string | null>(null);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [otpNotice, setOtpNotice] = useState<string | null>(null);
  const [authError, setAuthError] = useState<FirebaseAuthFailure | null>(null);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [isEmailLoading, setIsEmailLoading] = useState(false);
  const [isResending, setIsResending] = useState(false);

  // Never keep stale errors or passwords when opening/closing the modal.
  useEffect(() => {
    if (isAuthModalOpen) {
      setAuthError(redirectError);
    } else {
      setAuthError(null);
      setOtpNotice(null);
      setPassword("");
      setConfirmPassword("");
      setOtpCode("");
      setOtpChallenge(null);
      setSignupStep("form");
      setResendCooldown(0);
    }
  }, [isAuthModalOpen, redirectError]);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = window.setInterval(() => {
      setResendCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [resendCooldown]);

  if (!isAuthModalOpen) return null;

  const isBusy = isGoogleLoading || isEmailLoading || isResending;

  const resetAndClose = () => {
    if (isBusy) return;
    setAuthError(null);
    setOtpNotice(null);
    clearRedirectError();
    setPassword("");
    setConfirmPassword("");
    setOtpCode("");
    setOtpChallenge(null);
    setSignupStep("form");
    setResendCooldown(0);
    setAuthModalOpen(false);
  };

  const handleGoogleSignIn = async () => {
    playClick();
    setAuthError(null);
    setOtpNotice(null);
    clearRedirectError();
    setIsGoogleLoading(true);
    try {
      const { redirected } = await loginWithGoogle();
      if (!redirected) {
        playSuccess();
        setPassword("");
        setConfirmPassword("");
        setOtpCode("");
        setOtpChallenge(null);
        setSignupStep("form");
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

  const requestEmailOtp = async (isResend: boolean) => {
    const trimmedName = name.trim();
    const trimmedEmail = email.trim().toLowerCase();

    if (isResend) {
      setIsResending(true);
    } else {
      setIsEmailLoading(true);
    }
    setAuthError(null);
    setOtpNotice(null);

    try {
      const res = await postJson<{
        ok: boolean;
        challenge?: string;
        cooldownSeconds?: number;
      }>("/api/auth/send-otp", {
        name: trimmedName,
        email: trimmedEmail,
      });
      playSuccess();
      setOtpChallenge(res.challenge || null);
      setSignupStep("otp");
      setOtpCode("");
      setResendCooldown(res.cooldownSeconds || 60);
      setOtpNotice(
        isResend
          ? `A new 6-digit verification code has been sent to ${trimmedEmail}.`
          : `We sent a 6-digit verification code to ${trimmedEmail}. It expires in 10 minutes.`,
      );
    } catch (err) {
      const failure = toAuthFailure(err);
      if (
        typeof err === "object" &&
        err !== null &&
        "retryAfterSeconds" in err &&
        typeof err.retryAfterSeconds === "number"
      ) {
        setResendCooldown(err.retryAfterSeconds);
      }
      console.error("[AuthModal] Send OTP error:", failure, err);
      setAuthError(failure);
    } finally {
      setIsResending(false);
      setIsEmailLoading(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setOtpNotice(null);
    clearRedirectError();

    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setAuthError({
        code: "validation/invalid-email",
        message: "Please enter a valid email address.",
      });
      return;
    }

    if (mode === "signup" && signupStep === "form") {
      if (name.trim().length < 2) {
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

      if (password !== confirmPassword) {
        setAuthError({
          code: "validation/password-mismatch",
          message: "Passwords do not match. Please re-enter your confirm password.",
        });
        return;
      }

      await requestEmailOtp(false);
      return;
    }

    if (mode === "signup" && signupStep === "otp") {
      const cleanOtp = otpCode.replace(/\D/g, "").slice(0, 6);
      if (!/^\d{6}$/.test(cleanOtp)) {
        setAuthError({
          code: "validation/invalid-otp",
          message: "Please enter the complete 6-digit verification code.",
        });
        return;
      }

      setIsEmailLoading(true);
      try {
        await postJson<{ verified: boolean }>("/api/auth/verify-otp", {
          email: trimmedEmail,
          otp: cleanOtp,
          challenge: otpChallenge || "",
        });

        await signupWithEmail(name.trim(), trimmedEmail, password);
        playSuccess();
        setPassword("");
        setConfirmPassword("");
        setOtpCode("");
        setOtpChallenge(null);
        setSignupStep("form");
        setResendCooldown(0);
        setAuthModalOpen(false);
      } catch (err) {
        if (
          typeof err === "object" &&
          err !== null &&
          "challenge" in err &&
          typeof err.challenge === "string"
        ) {
          setOtpChallenge(err.challenge);
        }
        const failure = toAuthFailure(err);
        console.error("[AuthModal] OTP verify / signup error:", failure, err);
        setAuthError(failure);
      } finally {
        setIsEmailLoading(false);
      }
      return;
    }

    // Standard Log In flow
    if (password.length < 6) {
      setAuthError({
        code: "validation/weak-password",
        message: "Please enter a password of at least 6 characters.",
      });
      return;
    }

    setIsEmailLoading(true);
    try {
      await loginWithEmail(trimmedEmail, password);
      playSuccess();
      setPassword("");
      setAuthModalOpen(false);
    } catch (err) {
      const failure = toAuthFailure(err);
      console.error("[AuthModal] Email login error:", failure, err);
      setAuthError(failure);
    } finally {
      setIsEmailLoading(false);
    }
  };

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
            {mode === "login"
              ? "Welcome Back"
              : signupStep === "otp"
                ? "Verify Email"
                : "Create Account"}
          </h2>
          <p className="text-sm text-neutral-500 mt-1.5">
            {mode === "signup" && signupStep === "otp"
              ? `Enter the 6-digit code sent to ${email.trim().toLowerCase()}.`
              : `Sign in to view reference prices and order directly from ${FARM_INFO.brandName}.`}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-1 p-1 bg-neutral-100 rounded-lg mb-5">
          <button
            type="button"
            disabled={isBusy}
            onClick={() => {
              playClick();
              setAuthError(null);
              setOtpNotice(null);
              clearRedirectError();
              setOtpChallenge(null);
              setSignupStep("form");
              setMode("login");
            }}
            className={`py-2 text-xs sm:text-sm font-medium rounded-md transition-colors ${
              mode === "login" ? "bg-white text-[#0D0D0D] shadow-sm" : "text-neutral-600"
            }`}
          >
            Log In
          </button>
          <button
            type="button"
            disabled={isBusy}
            onClick={() => {
              playClick();
              setAuthError(null);
              setOtpNotice(null);
              clearRedirectError();
              setOtpChallenge(null);
              setSignupStep("form");
              setMode("signup");
            }}
            className={`py-2 text-xs sm:text-sm font-medium rounded-md transition-colors ${
              mode === "signup" ? "bg-white text-[#0D0D0D] shadow-sm" : "text-neutral-600"
            }`}
          >
            Sign Up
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

        {otpNotice && (
          <div className="mb-4 p-3 rounded-lg bg-[#F9F9F7] border border-neutral-200 text-xs text-neutral-700 leading-relaxed flex items-start gap-2.5">
            <MailCheck className="w-4 h-4 text-[#0D0D0D] shrink-0 mt-0.5" />
            <span>{otpNotice}</span>
          </div>
        )}

        {/* Continue with Google — always intact & active */}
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

        <div className="flex items-center gap-3 my-5">
          <div className="h-px bg-neutral-200 flex-1" />
          <span className="text-xs text-neutral-400">
            {mode === "signup" && signupStep === "otp" ? "or enter email code" : "or with email"}
          </span>
          <div className="h-px bg-neutral-200 flex-1" />
        </div>

        {mode === "signup" && signupStep === "otp" ? (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="auth-otp"
                className="block text-xs font-medium text-neutral-700 mb-1.5"
              >
                6-Digit Verification Code
              </label>
              <input
                id="auth-otp"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                disabled={isBusy}
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                placeholder="000000"
                className="w-full px-4 py-3 rounded-lg border border-neutral-300 text-center text-xl font-semibold tracking-[0.45em] font-mono tabular-nums focus:outline-none focus:ring-2 focus:ring-[#0D0D0D] disabled:bg-neutral-50"
              />
            </div>

            <button
              type="submit"
              disabled={isBusy}
              className="w-full py-3 bg-[#0D0D0D] text-white text-sm font-semibold rounded-lg hover:bg-neutral-800 transition-colors min-h-[44px] inline-flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {isEmailLoading && <Loader2 className="w-4 h-4 animate-spin" />}
              {isEmailLoading ? "Verifying..." : "Verify OTP"}
            </button>

            <div className="flex items-center justify-between pt-1 text-xs">
              <button
                type="button"
                disabled={isBusy}
                onClick={() => {
                  playClick();
                  setAuthError(null);
                  setOtpNotice(null);
                  setOtpCode("");
                  setOtpChallenge(null);
                  setSignupStep("form");
                }}
                className="inline-flex items-center gap-1 text-neutral-600 hover:text-[#0D0D0D] font-medium disabled:opacity-40"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Change Email
              </button>

              <button
                type="button"
                disabled={isBusy || resendCooldown > 0}
                onClick={() => {
                  playClick();
                  void requestEmailOtp(true);
                }}
                className="text-[#0D0D0D] font-semibold hover:underline disabled:text-neutral-400 disabled:no-underline inline-flex items-center gap-1"
              >
                {isResending && <Loader2 className="w-3 h-3 animate-spin" />}
                {resendCooldown > 0 ? `Resend OTP (${resendCooldown}s)` : "Resend OTP"}
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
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
              {mode === "login"
                ? "Log In"
                : isEmailLoading
                  ? "Sending OTP..."
                  : "Create Account"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
