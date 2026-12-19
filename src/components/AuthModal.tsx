import { useEffect, useState, type FormEvent } from "react";
import { Loader2, X } from "lucide-react";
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
            {mode === "login" ? "Welcome Back" : "Create Account"}
          </h2>
          <p className="text-sm text-neutral-500 mt-1.5">
            Sign in to view reference prices and order directly from {FARM_INFO.brandName}.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-1 p-1 bg-neutral-100 rounded-lg mb-5">
          <button
            type="button"
            disabled={isBusy}
            onClick={() => {
              playClick();
              setAuthError(null);
              clearRedirectError();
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
              clearRedirectError();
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

        <div className="flex items-center gap-3 my-5">
          <div className="h-px bg-neutral-200 flex-1" />
          <span className="text-xs text-neutral-400">or with email</span>
          <div className="h-px bg-neutral-200 flex-1" />
        </div>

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
            {mode === "login" ? "Log In" : "Create Account"}
          </button>
        </form>
      </div>
    </div>
  );
}
