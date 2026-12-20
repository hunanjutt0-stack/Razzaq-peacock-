import { useEffect, useRef, useState } from "react";
import {
  ChevronDown,
  Crown,
  LayoutDashboard,
  LogOut,
  Menu,
  User,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { useApp } from "../contexts/AppContext";
import { VerifiedBadgeIcon } from "./Icons";

interface NavItem {
  label: string;
  sectionId?: string;
  route?: "/" | "/gallery";
}

const NAV_LINKS: NavItem[] = [
  { label: "Peafowl Sales", sectionId: "collections" },
  { label: "Stud Services", sectionId: "stud-services" },
  { label: "Farm Tour", sectionId: "farm-tour" },
  { label: "Sanctuary Gallery", route: "/gallery" },
  { label: "Contact", sectionId: "contact" },
];

export function Header() {
  const {
    user,
    isAdmin,
    isAuthLoading,
    route,
    navigateTo,
    isMuted,
    toggleMute,
    playClick,
    setAuthModalOpen,
    setLogoutModalOpen,
    setVerifiedModalOpen,
    setProfileModalOpen,
    siteConfig,
  } = useApp();

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setAvatarFailed(false);
  }, [user?.photoURL]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setIsProfileOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const initials = (user?.name || user?.email || "U").trim().charAt(0).toUpperCase();
  const showPhoto = Boolean(user?.photoURL && !avatarFailed);

  const rawSiteTitle = (siteConfig.branding.siteTitle || "").trim();
  const displaySiteTitle =
    !rawSiteTitle ||
    rawSiteTitle.toLowerCase() === "razzaq jathool birds" ||
    rawSiteTitle.toLowerCase() === "razzaq peacock birds"
      ? "Razzaq Jathol Birds"
      : rawSiteTitle;

  return (
    <header className="sticky top-0 z-50 w-full max-w-full bg-white/95 backdrop-blur-sm border-b border-neutral-200/80 overflow-x-clip">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 md:h-[72px] flex items-center justify-between gap-2 sm:gap-4 md:gap-8">
        {/* Zone 1: Brand Wordmark */}
        <div className="flex items-center gap-1.5 sm:gap-2 min-w-0 flex-1 lg:flex-initial">
          <button
            type="button"
            onClick={() => {
              playClick();
              setIsMobileMenuOpen((prev) => !prev);
            }}
            className="lg:hidden p-1.5 -ml-1.5 text-neutral-700 hover:text-black transition-colors min-h-[40px] min-w-[36px] shrink-0 flex items-center justify-center"
            aria-label={isMobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
          >
            {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              playClick();
              navigateTo("/");
            }}
            className="font-serif text-[15px] sm:text-xl md:text-2xl font-bold tracking-[0.02em] sm:tracking-[0.06em] truncate min-w-0 hover:opacity-85 transition-opacity"
            style={{ color: "var(--text)" }}
          >
            {displaySiteTitle}
          </a>

          {siteConfig.branding.verifiedBadge && (
            <button
              type="button"
              onClick={() => {
                playClick();
                setVerifiedModalOpen(true);
              }}
              className="shrink-0 p-0.5 sm:p-1 rounded-full hover:scale-110 transition-transform focus-visible:outline-none focus-visible:ring-2"
              style={{ ["--tw-ring-color" as string]: "var(--accent)" }}
              title="Verified Business"
              aria-label={`Verify ${displaySiteTitle} authenticity`}
            >
              <VerifiedBadgeIcon className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
          )}
        </div>

        {/* Zone 2: Primary Navigation Links (+ Admin strictly for verified owner) */}
        <nav className="hidden lg:flex items-center gap-6 xl:gap-8" aria-label="Primary navigation">
          {NAV_LINKS.map((link) => {
            if (link.route) {
              const isActive = route === link.route;
              return (
                <button
                  key={link.label}
                  type="button"
                  onClick={() => {
                    playClick();
                    navigateTo(link.route as "/" | "/gallery");
                  }}
                  aria-current={isActive ? "page" : undefined}
                  className={`text-sm font-medium transition-colors whitespace-nowrap shrink-0 relative py-1 after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-[1px] after:bg-[#C9A434] after:transition-all after:duration-200 ${
                    isActive
                      ? "text-[#0D0D0D] after:w-full"
                      : "text-neutral-600 hover:text-[#0D0D0D] after:w-0 hover:after:w-full"
                  }`}
                >
                  {link.label}
                </button>
              );
            }
            return (
              <a
                key={link.label}
                href={`#${link.sectionId}`}
                onClick={(e) => {
                  e.preventDefault();
                  playClick();
                  navigateTo("/", link.sectionId);
                }}
                className="text-sm font-medium text-neutral-600 hover:text-[#0D0D0D] transition-colors whitespace-nowrap shrink-0 relative py-1 after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-[1px] after:w-0 after:bg-[#C9A434] hover:after:w-full after:transition-all after:duration-200"
              >
                {link.label}
              </a>
            );
          })}
          {isAdmin && (
            <button
              type="button"
              onClick={() => {
                playClick();
                navigateTo("/admin");
              }}
              className="text-sm font-semibold text-[#0D0D0D] hover:text-[#9C7C1C] transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 py-1 border-b border-[#0D0D0D]"
            >
              Admin
            </button>
          )}
        </nav>

        {/* Zone 3: Primary Action */}
        <div className="flex items-center shrink-0">
          {isAuthLoading ? (
            <div className="h-9 w-24 rounded-lg bg-neutral-100 animate-pulse" aria-hidden="true" />
          ) : user ? (
            <div className="relative" ref={profileRef}>
              <button
                type="button"
                onClick={() => {
                  playClick();
                  setIsProfileOpen((prev) => !prev);
                }}
                className="flex items-center gap-2.5 py-1.5 px-2 rounded-lg hover:bg-neutral-100 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A434] min-h-[40px]"
                aria-expanded={isProfileOpen}
                aria-haspopup="menu"
              >
                {showPhoto ? (
                  <img
                    src={user.photoURL as string}
                    alt={user.name}
                    referrerPolicy="no-referrer"
                    onError={() => setAvatarFailed(true)}
                    className="w-8 h-8 rounded-full object-cover border border-neutral-200 shrink-0"
                  />
                ) : (
                  <span className="w-8 h-8 rounded-full bg-[#0D0D0D] text-white flex items-center justify-center text-xs font-semibold shrink-0">
                    {initials}
                  </span>
                )}
                <span className="hidden lg:flex flex-col items-start leading-tight max-w-[140px]">
                  <span className="text-xs font-semibold text-[#0D0D0D] truncate w-full text-left">
                    {user.name}
                  </span>
                  <span className="text-[11px] text-neutral-500 truncate w-full text-left">
                    {user.email}
                  </span>
                </span>
                <ChevronDown className="w-4 h-4 text-neutral-500 hidden sm:block shrink-0" />
              </button>

              {isProfileOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-64 bg-white rounded-xl border border-neutral-200 shadow-lg py-2 z-50 animate-[fadeIn_0.16s_ease-out]"
                >
                  <div className="px-4 py-3 border-b border-neutral-100 flex items-center gap-3">
                    {showPhoto ? (
                      <img
                        src={user.photoURL as string}
                        alt={user.name}
                        referrerPolicy="no-referrer"
                        onError={() => setAvatarFailed(true)}
                        className="w-10 h-10 rounded-full object-cover border border-neutral-200 shrink-0"
                      />
                    ) : (
                      <span className="w-10 h-10 rounded-full bg-[#0D0D0D] text-white flex items-center justify-center text-sm font-semibold shrink-0">
                        {initials}
                      </span>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-neutral-900 truncate flex items-center gap-1.5">
                        <span className="truncate">{user.name}</span>
                        {user.isPremium && <Crown className="w-3.5 h-3.5 text-[#C9A434] shrink-0" />}
                      </p>
                      <p className="text-xs text-neutral-500 truncate mt-0.5">{user.email}</p>
                    </div>
                  </div>

                  {isAdmin && (
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        playClick();
                        setIsProfileOpen(false);
                        navigateTo("/admin");
                      }}
                      className="w-full flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-[#0D0D0D] hover:bg-neutral-50 transition-colors"
                    >
                      <LayoutDashboard className="w-4 h-4 text-[#C9A434]" />
                      Admin Panel
                    </button>
                  )}

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      playClick();
                      setIsProfileOpen(false);
                      setProfileModalOpen(true);
                    }}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-neutral-700 hover:bg-neutral-50 hover:text-black transition-colors"
                  >
                    <User className="w-4 h-4 text-neutral-400" />
                    My Profile
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      toggleMute();
                    }}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-neutral-700 hover:bg-neutral-50 hover:text-black transition-colors"
                  >
                    {isMuted ? (
                      <VolumeX className="w-4 h-4 text-neutral-400" />
                    ) : (
                      <Volume2 className="w-4 h-4 text-neutral-400" />
                    )}
                    {isMuted ? "Unmute Sounds" : "Mute Sounds"}
                  </button>

                  <div className="h-px bg-neutral-100 my-1.5" />

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      playClick();
                      setIsProfileOpen(false);
                      setLogoutModalOpen(true);
                    }}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-700 hover:bg-red-50 transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                    Log Out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={() => {
                playClick();
                setAuthModalOpen(true);
              }}
              className="px-2.5 sm:px-4 py-2 sm:py-2.5 text-white text-[11px] sm:text-sm font-medium tracking-wide hover:opacity-90 transition-opacity whitespace-nowrap shrink-0 min-h-[38px] sm:min-h-[40px] focus-visible:outline-none focus-visible:ring-2"
              style={{
                backgroundColor: "var(--bg-primary)",
                borderRadius: "var(--btn-radius)",
              }}
            >
              Login / Sign Up
            </button>
          )}
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {isMobileMenuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="lg:hidden border-t border-neutral-200 bg-white px-4 py-3 animate-[fadeIn_0.16s_ease-out]"
        >
          <div className="flex flex-col divide-y divide-neutral-100">
            {NAV_LINKS.map((link) => {
              if (link.route) {
                const isActive = route === link.route;
                return (
                  <button
                    key={link.label}
                    type="button"
                    onClick={() => {
                      playClick();
                      setIsMobileMenuOpen(false);
                      navigateTo(link.route as "/" | "/gallery");
                    }}
                    aria-current={isActive ? "page" : undefined}
                    className={`py-3 text-left text-sm font-medium transition-colors ${
                      isActive ? "text-[#9C7C1C] font-semibold" : "text-neutral-800 hover:text-[#C9A434]"
                    }`}
                  >
                    {link.label}
                  </button>
                );
              }
              return (
                <a
                  key={link.label}
                  href={`#${link.sectionId}`}
                  onClick={(e) => {
                    e.preventDefault();
                    playClick();
                    setIsMobileMenuOpen(false);
                    navigateTo("/", link.sectionId);
                  }}
                  className="py-3 text-sm font-medium text-neutral-800 hover:text-[#C9A434] transition-colors"
                >
                  {link.label}
                </a>
              );
            })}
            {isAdmin && (
              <button
                type="button"
                onClick={() => {
                  playClick();
                  setIsMobileMenuOpen(false);
                  navigateTo("/admin");
                }}
                className="py-3 text-left text-sm font-semibold text-[#0D0D0D] hover:text-[#9C7C1C] transition-colors"
              >
                Admin Panel
              </button>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
