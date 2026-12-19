import { Crown, X } from "lucide-react";
import { useApp } from "../contexts/AppContext";
import { FARM_INFO } from "../data/catalog";
import { VerifiedBadgeIcon } from "./Icons";

export function VerifiedModal() {
  const { isVerifiedModalOpen, setVerifiedModalOpen, playClick } = useApp();
  if (!isVerifiedModalOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
      onClick={() => setVerifiedModalOpen(false)}
    >
      <div
        role="dialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-2xl shadow-2xl max-w-sm w-full p-8 text-center relative animate-[fadeIn_0.18s_ease-out]"
      >
        <button
          type="button"
          onClick={() => {
            playClick();
            setVerifiedModalOpen(false);
          }}
          aria-label="Close"
          className="absolute top-4 right-4 p-2 rounded-full text-neutral-400 hover:text-black hover:bg-neutral-100 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex justify-center mb-5">
          <VerifiedBadgeIcon className="w-16 h-16" />
        </div>

        <h3 className="font-serif text-xl font-semibold text-[#0D0D0D] mb-2">
          {FARM_INFO.brandName} is Verified
        </h3>
        <p className="text-sm text-neutral-600 leading-relaxed mb-7">
          This business is registered as an authentic peacock breeding farm located in{" "}
          {FARM_INFO.location}, managed by {FARM_INFO.manager}.
        </p>

        <button
          type="button"
          onClick={() => {
            playClick();
            setVerifiedModalOpen(false);
          }}
          className="w-full py-3 bg-[#0D0D0D] text-white text-sm font-semibold rounded-lg hover:bg-neutral-800 transition-colors min-h-[44px]"
        >
          Close
        </button>
      </div>
    </div>
  );
}

export function LogoutModal() {
  const { isLogoutModalOpen, setLogoutModalOpen, logout, playClick } = useApp();
  if (!isLogoutModalOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
      onClick={() => setLogoutModalOpen(false)}
    >
      <div
        role="dialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-2xl shadow-2xl max-w-sm w-full p-7 text-center animate-[fadeIn_0.18s_ease-out]"
      >
        <h3 className="font-serif text-xl font-semibold text-[#0D0D0D] mb-2">Log Out?</h3>
        <p className="text-sm text-neutral-600 mb-6">
          You will need to sign in again to view member pricing on the storefront.
        </p>
        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => {
              playClick();
              setLogoutModalOpen(false);
            }}
            className="flex-1 py-2.5 bg-neutral-100 text-neutral-800 text-sm font-medium rounded-lg hover:bg-neutral-200 transition-colors min-h-[42px]"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              playClick();
              logout();
            }}
            className="flex-1 py-2.5 bg-red-700 text-white text-sm font-medium rounded-lg hover:bg-red-800 transition-colors min-h-[42px]"
          >
            Log Out
          </button>
        </div>
      </div>
    </div>
  );
}

export function ProfileModal() {
  const {
    user,
    isAdmin,
    userOrders,
    navigateTo,
    isProfileModalOpen,
    setProfileModalOpen,
    playClick,
  } = useApp();
  if (!isProfileModalOpen || !user) return null;

  const initials = (user.name || user.email || user.phoneNumber || "U").trim().charAt(0).toUpperCase();

  return (
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
      onClick={() => setProfileModalOpen(false)}
    >
      <div
        role="dialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-7 relative animate-[fadeIn_0.18s_ease-out]"
      >
        <button
          type="button"
          onClick={() => {
            playClick();
            setProfileModalOpen(false);
          }}
          aria-label="Close profile"
          className="absolute top-4 right-4 p-2 rounded-full text-neutral-400 hover:text-black hover:bg-neutral-100 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-4 mb-6">
          {user.photoURL ? (
            <img
              src={user.photoURL}
              alt={user.name}
              referrerPolicy="no-referrer"
              className="w-12 h-12 rounded-full object-cover border border-neutral-200 shrink-0"
            />
          ) : (
            <span className="w-12 h-12 rounded-full bg-[#0D0D0D] text-white flex items-center justify-center text-base font-semibold shrink-0">
              {initials}
            </span>
          )}
          <div className="min-w-0">
            <h3 className="font-serif text-2xl font-semibold text-[#0D0D0D] leading-tight">
              My Profile
            </h3>
            <p className="text-xs text-neutral-500 mt-0.5">Member since {user.joinedAt}</p>
          </div>
        </div>

        <div className="space-y-3 border-t border-b border-neutral-100 py-4 text-sm">
          <div className="flex justify-between gap-4">
            <span className="text-neutral-500">Name</span>
            <span className="font-medium text-[#0D0D0D]">{user.name}</span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-neutral-500">{user.email ? "Email" : "Phone"}</span>
            <span className="font-medium text-[#0D0D0D] truncate">
              {user.email || user.phoneNumber || "—"}
            </span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-neutral-500">Sign-In Method</span>
            <span className="font-medium text-[#0D0D0D]">
              {user.provider === "google"
                ? "Google"
                : user.provider === "phone"
                  ? "Phone (SMS OTP)"
                  : "Email & Password"}
            </span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-neutral-500">Membership</span>
            <span className="font-medium text-[#0D0D0D] inline-flex items-center gap-1.5">
              {user.isPremium && <Crown className="w-3.5 h-3.5 text-[#C9A434]" />}
              {user.isPremium ? user.premiumPlan : isAdmin ? "Owner / Admin" : "Standard"}
            </span>
          </div>
        </div>

        {isAdmin && (
          <button
            type="button"
            onClick={() => {
              playClick();
              setProfileModalOpen(false);
              navigateTo("/admin");
            }}
            className="mt-4 w-full py-2.5 bg-[#0D0D0D] text-white text-sm font-medium rounded-lg hover:bg-neutral-800 transition-colors"
          >
            Open Admin Panel
          </button>
        )}

        <div className="mt-5">
          <h4 className="font-serif text-base font-semibold text-[#0D0D0D] mb-3">
            My Orders &amp; Verifications
          </h4>
          {userOrders.length === 0 ? (
            <p className="text-xs text-neutral-500">No orders or payment verifications yet.</p>
          ) : (
            <div className="space-y-2.5 max-h-44 overflow-y-auto">
              {userOrders.map((item) => (
                <div
                  key={item.id}
                  className="p-3 rounded-lg bg-[#F9F9F7] border border-neutral-200/80 text-xs"
                >
                  <div className="flex justify-between gap-2 font-medium text-[#0D0D0D]">
                    <span className="truncate">{item.itemName}</span>
                    <span className="text-neutral-600 shrink-0">{item.status}</span>
                  </div>
                  <div className="text-neutral-500 mt-1 tabular-nums">
                    {item.orderNumber} · TID {item.easypaisaTrxId} · PKR{" "}
                    {Number(item.totalPKR || 0).toLocaleString("en-PK")}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function PrivacyModal() {
  const { isPrivacyModalOpen, setPrivacyModalOpen, playClick } = useApp();
  if (!isPrivacyModalOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
      onClick={() => setPrivacyModalOpen(false)}
    >
      <div
        role="dialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-7 sm:p-8 relative animate-[fadeIn_0.18s_ease-out] max-h-[85vh] overflow-y-auto"
      >
        <button
          type="button"
          onClick={() => {
            playClick();
            setPrivacyModalOpen(false);
          }}
          aria-label="Close privacy policy"
          className="absolute top-4 right-4 p-2 rounded-full text-neutral-400 hover:text-black hover:bg-neutral-100 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        <h3 className="font-serif text-2xl font-semibold text-[#0D0D0D] mb-4">Privacy Policy</h3>
        <div className="space-y-4 text-sm text-neutral-600 leading-relaxed">
          <p>
            {FARM_INFO.brandName} values your privacy. Account sign-in is handled securely via
            Firebase Authentication (Google Sign-In or Email &amp; Password) to grant access to
            member reference pricing and inquiry features.
          </p>
          <p>
            Direct bird orders, delivery scheduling, and breeding consultations take place via
            WhatsApp ({FARM_INFO.phone}) or email ({FARM_INFO.email}). We never sell or distribute
            customer contact details to third parties.
          </p>
          <p>
            Messages sent through JUTT AI are processed solely to answer your questions about our
            peafowl bloodlines, care, and availability.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            playClick();
            setPrivacyModalOpen(false);
          }}
          className="mt-7 w-full py-2.5 bg-[#0D0D0D] text-white text-sm font-medium rounded-lg hover:bg-neutral-800 transition-colors"
        >
          Understood
        </button>
      </div>
    </div>
  );
}
