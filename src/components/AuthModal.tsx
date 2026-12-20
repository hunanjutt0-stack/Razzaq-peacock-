import { useEffect, useState, type FormEvent } from "react";
import { Loader2, X } from "lucide-react";
import { useApp, type FirebaseAuthFailure } from "../contexts/AppContext";
import { GoogleIcon } from "./Icons";
import rpbSquareLogo from "../assets/images/rpb_square_logo_1797750315863.jpg";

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
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [authError, setAuthError] = useState<FirebaseAuthFailure | null>(null);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [isEmailLoading, setIsEmailLoading] = useState(false);

  // Never keep stale errors or passwords when opening/closing the modal.
  useEffect(() => {
    if (isAuthModalOpen) {
      setAuthError(redirectError);
    } else {
      setAuthError(null);
      setPassword("");
      setConfirmPassword("");
      setMode("login");
    }
  }, [isAuthModalOpen, redirectError]);

  if (!isAuthModalOpen) return null;

  const isBusy = isGoogleLoading || isEmailLoading;

  const resetAndClose = () => {
    if (isBusy) return;
    setAuthError(null);
    clearRedirectError();
    setPassword("");
    setConfirmPassword("");
    setMode("login");
    setAuthModalOpen(false);
  };

  const handleGoogleSignIn = async () => {
    playClick();
    setAuthError(null);
    clearRedirectError();
    setIsGoogleLoading(true);
    try {
      const { redirected } = await loginWithGoogle();
      if (!redirected) {
        playSuccess();
        setPassword("");
        setConfirmPassword("");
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

  const handleSubmit = async (e: FormEvent) => {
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

  return (
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center bg-black/75 backdrop-blur-md p-4"
      onClick={resetAndClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="auth-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[420px] rounded-2xl bg-[#171717] border border-white/10 p-7 sm:p-8 shadow-[0_24px_80px_rgba(0,0,0,0.65)] relative animate-[fadeIn_0.18s_ease-out] max-h-[92vh] overflow-y-auto text-neutral-100"
      >
        <button
          type="button"
          onClick={() => {
            playClick();
            resetAndClose();
          }}
          disabled={isBusy}
          aria-label="Close sign in dialog"
          className="absolute top-4 right-4 w-9 h-9 rounded-full text-neutral-400 hover:text-white hover:bg-white/10 flex items-center justify-center transition-colors disabled:opacity-40"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Centered square brand logo & heading */}
        <div className="flex flex-col items-center text-center mb-6">
          <div className="w-14 h-14 rounded-2xl overflow-hidden border border-white/10 bg-[#0F0F0F] shadow-lg mb-4 shrink-0">
            <img
              src={rpbSquareLogo}
              alt="Razzaq Peacock Birds"
              className="w-full h-full object-cover scale-[1.06]"
            />
          </div>
          <h2
            id="auth-modal-title"
            className="text-xl sm:text-[22px] font-semibold tracking-tight text-white leading-snug"
          >
            {mode === "login" ? "Sign in to Razzaq Peacock Birds" : "Create your account"}
          </h2>
          <p className="text-sm text-neutral-400 mt-1.5 max-w-[300px] leading-relaxed">
            {mode === "login"
              ? "Unlock live reference prices and order directly from our sanctuary."
              : "Join Razzaq Peacock Birds to view pricing and manage your orders."}
          </p>
        </div>

        {/* Mode toggle */}
        <div className="grid grid-cols-2 gap-1 p-1 bg-[#212121] border border-white/[0.06] rounded-xl mb-5">
          <button
            type="button"
            disabled={isBusy}
            onClick={() => {
              playClick();
              setAuthError(null);
              clearRedirectError();
              setMode("login");
            }}
            className={`py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors ${
              mode === "login"
                ? "bg-[#2F2F2F] text-white shadow-sm"
                : "text-neutral-400 hover:text-neutral-200"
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
              clearRedirectError();
              setMode("signup");
            }}
            className={`py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors ${
              mode === "signup"
                ? "bg-[#2F2F2F] text-white shadow-sm"
                : "text-neutral-400 hover:text-neutral-200"
            }`}
          >
            Sign Up
          </button>
        </div>

        {authError && (
          <div
            role="alert"
            className="mb-4 p-3 rounded-xl bg-red-950/60 border border-red-500/30 text-xs text-red-200 leading-relaxed"
          >
            <p className="font-semibold text-red-100 break-all">{authError.code}</p>
            <p className="mt-1 break-words text-red-200/90">{authError.message}</p>
            {authError.code === "auth/unauthorized-domain" && (
              <p className="mt-1.5 text-red-200">
                Add <strong className="break-all text-white">{window.location.hostname}</strong> in
                Firebase Console → Authentication → Settings → Authorized domains.
              </p>
            )}
          </div>
        )}

        {/* Continue with Google */}
        <button
          type="button"
          onClick={handleGoogleSignIn}
          disabled={isBusy}
          className="w-full py-3 px-4 rounded-xl bg-white text-[#0D0D0D] text-sm font-semibold hover:bg-neutral-200 transition-colors inline-flex items-center justify-center gap-3 min-h-[46px] disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]"
        >
          {isGoogleLoading ? (
            <Loader2 className="w-4 h-4 animate-spin text-[#0D0D0D]" />
          ) : (
            <GoogleIcon className="w-4 h-4 shrink-0" />
          )}
          <span className="whitespace-nowrap">
            {isGoogleLoading ? "Connecting to Google..." : "Continue with Google"}
          </span>
        </button>

        {/* Subtle divider */}
        <div className="flex items-center gap-3 my-5">
          <div className="h-px bg-white/10 flex-1" />
          <span className="text-[11px] font-medium uppercase tracking-widest text-neutral-500">
            or
          </span>
          <div className="h-px bg-white/10 flex-1" />
        </div>

        {/* Email / Password form */}
        <form onSubmit={handleSubmit} className="space-y-3.5">
          {mode === "signup" && (
            <div>
              <label
                htmlFor="auth-name"
                className="block text-xs font-medium text-neutral-300 mb-1.5"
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
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#212121] border border-white/10 text-sm text-white placeholder:text-neutral-500 focus:outline-none focus:ring-2 focus:ring-white/25 focus:border-white/30 transition-colors disabled:opacity-60"
              />
            </div>
          )}

          <div>
            <label
              htmlFor="auth-email"
              className="block text-xs font-medium text-neutral-300 mb-1.5"
            >
              Email address
            </label>
            <input
              id="auth-email"
              type="email"
              autoComplete="email"
              disabled={isBusy}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#212121] border border-white/10 text-sm text-white placeholder:text-neutral-500 focus:outline-none focus:ring-2 focus:ring-white/25 focus:border-white/30 transition-colors disabled:opacity-60"
            />
          </div>

          <div>
            <label
              htmlFor="auth-password"
              className="block text-xs font-medium text-neutral-300 mb-1.5"
            >
              Password
            </label>
            <input
              id="auth-password"
              type="password"
              autoComplete={mode === "login" ? "current-password" : "new-password"}
              disabled={isBusy}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 6 characters"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#212121] border border-white/10 text-sm text-white placeholder:text-neutral-500 focus:outline-none focus:ring-2 focus:ring-white/25 focus:border-white/30 transition-colors disabled:opacity-60"
            />
          </div>

          {mode === "signup" && (
            <div>
              <label
                htmlFor="auth-confirm-password"
                className="block text-xs font-medium text-neutral-300 mb-1.5"
              >
                Confirm password
              </label>
              <input
                id="auth-confirm-password"
                type="password"
                autoComplete="new-password"
                disabled={isBusy}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter your password"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#212121] border border-white/10 text-sm text-white placeholder:text-neutral-500 focus:outline-none focus:ring-2 focus:ring-white/25 focus:border-white/30 transition-colors disabled:opacity-60"
              />
            </div>
          )}

          <button
            type="submit"
            disabled={isBusy}
            className="w-full py-3 mt-1 rounded-xl bg-[#2F2F2F] hover:bg-[#3A3A3A] border border-white/15 text-white text-sm font-semibold transition-colors min-h-[46px] inline-flex items-center justify-center gap-2 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]"
          >
            {isEmailLoading && <Loader2 className="w-4 h-4 animate-spin" />}
            {mode === "login" ? "Continue with Email" : "Create Account"}
          </button>
        </form>

        <p className="mt-5 text-center text-[11px] text-neutral-500">
          Sangla Hill, Punjab · Private access for breeders &amp; collectors
        </p>
      </div>
    </div>
  );
}
