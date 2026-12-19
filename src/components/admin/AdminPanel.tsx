import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  Bot,
  Calendar,
  CheckCircle2,
  Layers,
  LayoutDashboard,
  Loader2,
  Megaphone,
  Package,
  Palette,
  PhoneCall,
  Receipt,
  Save,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Type,
  Users,
} from "lucide-react";
import { useApp } from "../../contexts/AppContext";
import { ADMIN_EMAIL } from "../../lib/firebase";
import {
  formatFirestoreError,
  formatTimestamp,
  resetSiteConfig,
  saveAdsterraConfig,
  saveSiteConfig,
  subscribeAdminLogs,
  subscribeAllBookings,
  subscribeAllOrders,
  subscribeAllUsers,
  subscribePublicCollections,
} from "../../lib/firestore";
import type {
  AdminLogRecord,
  BookingRecord,
  CatalogListing,
  OrderRecord,
  UserDirectoryRecord,
} from "../../types/admin";
import { mergeSiteConfig, type SiteConfig } from "../../types/siteConfig";
import { AdminOverviewTab } from "./AdminOverviewTab";
import { AdminOrdersTab } from "./AdminOrdersTab";
import { AdminCatalogTab } from "./AdminCatalogTab";
import { AdminBookingsTab } from "./AdminBookingsTab";
import { AdminSettingsTab } from "./AdminSettingsTab";
import { AdminUsersLogsTab } from "./AdminUsersLogsTab";
import { AdminThemeTab } from "./AdminThemeTab";
import { AdminBrandingTab } from "./AdminBrandingTab";
import { AdminContactTab } from "./AdminContactTab";
import { AdminSectionsTab } from "./AdminSectionsTab";
import { AdminJuttAiTab } from "./AdminJuttAiTab";
import { AdminBackupTab } from "./AdminBackupTab";
import { AdminAdsTab } from "./AdminAdsTab";

type AdminTab =
  | "overview"
  | "theme"
  | "branding"
  | "contact"
  | "sections"
  | "juttAi"
  | "ads"
  | "backup"
  | "orders"
  | "catalog"
  | "bookings"
  | "settings"
  | "users";

interface TabDef {
  id: AdminTab;
  label: string;
  icon: typeof LayoutDashboard;
  group: "Control Center" | "Store Operations";
}

const TABS: TabDef[] = [
  { id: "overview", label: "Overview & Command", icon: LayoutDashboard, group: "Control Center" },
  { id: "theme", label: "Theme & Style", icon: Palette, group: "Control Center" },
  { id: "branding", label: "Branding & SEO", icon: Type, group: "Control Center" },
  { id: "contact", label: "WhatsApp & Contact", icon: PhoneCall, group: "Control Center" },
  { id: "sections", label: "Sections", icon: Layers, group: "Control Center" },
  { id: "juttAi", label: "JUTT AI", icon: Bot, group: "Control Center" },
  { id: "ads", label: "Ads Management", icon: Megaphone, group: "Control Center" },
  { id: "backup", label: "Backup & Safety", icon: ShieldCheck, group: "Control Center" },
  { id: "orders", label: "Orders & EasyPaisa", icon: Receipt, group: "Store Operations" },
  { id: "catalog", label: "Birds / Collections", icon: Package, group: "Store Operations" },
  { id: "bookings", label: "Bookings", icon: Calendar, group: "Store Operations" },
  { id: "settings", label: "Farm & Pricing", icon: Settings, group: "Store Operations" },
  { id: "users", label: "Users & Logs", icon: Users, group: "Store Operations" },
];

function serializeConfig(cfg: SiteConfig): string {
  const { updatedAt: _u, updatedBy: _b, ...rest } = mergeSiteConfig(cfg);
  void _u;
  void _b;
  return JSON.stringify(rest);
}

/**
 * Only mounts Firestore admin listeners when strict admin authorization passes.
 */
function AuthorizedAdminWorkspace() {
  const { user, navigateTo, farmSettings, siteConfig, catalogListings } = useApp();
  const [activeTab, setActiveTab] = useState<AdminTab>("overview");
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [users, setUsers] = useState<UserDirectoryRecord[]>([]);
  const [logs, setLogs] = useState<AdminLogRecord[]>([]);
  const [listingsItems, setListingsItems] = useState<CatalogListing[]>([]);
  const [listenerErrors, setListenerErrors] = useState<Record<string, string>>({});

  // Site Control Center draft state synced from live Firestore config/site
  const [draftConfig, setDraftConfig] = useState<SiteConfig>(() => structuredClone(siteConfig));
  const [baselineJson, setBaselineJson] = useState<string>(() => serializeConfig(siteConfig));
  const [isSavingConfig, setIsSavingConfig] = useState(false);
  const [configNotice, setConfigNotice] = useState<{ type: "ok" | "err"; text: string } | null>(
    null,
  );

  const isDirty = useMemo(
    () => serializeConfig(draftConfig) !== baselineJson,
    [draftConfig, baselineJson],
  );

  useEffect(() => {
    const incomingJson = serializeConfig(siteConfig);
    if (!isDirty && incomingJson !== baselineJson) {
      setDraftConfig(structuredClone(siteConfig));
      setBaselineJson(incomingJson);
    }
  }, [siteConfig, isDirty, baselineJson]);

  useEffect(() => {
    const recordError = (source: string) => (err: Error) => {
      setListenerErrors((prev) => ({
        ...prev,
        [source]: formatFirestoreError(err, `Failed to load "${source}" from Firestore.`),
      }));
    };
    const clearError = (source: string) => {
      setListenerErrors((prev) => {
        if (!prev[source]) return prev;
        const next = { ...prev };
        delete next[source];
        return next;
      });
    };

    const unsubOrders = subscribeAllOrders(
      (rows) => {
        clearError("orders");
        setOrders(rows);
      },
      recordError("orders"),
    );
    const unsubBookings = subscribeAllBookings(
      (rows) => {
        clearError("bookings");
        setBookings(rows);
      },
      recordError("bookings"),
    );
    const unsubUsers = subscribeAllUsers(
      (rows) => {
        clearError("users");
        setUsers(rows);
      },
      recordError("users"),
    );
    const unsubLogs = subscribeAdminLogs(
      (rows) => {
        clearError("adminLogs");
        setLogs(rows);
      },
      recordError("adminLogs"),
    );
    const unsubListings = subscribePublicCollections(
      (rows) => {
        clearError("listings");
        setListingsItems(rows);
      },
      recordError("listings"),
      "listings",
    );

    return () => {
      unsubOrders();
      unsubBookings();
      unsubUsers();
      unsubLogs();
      unsubListings();
    };
  }, []);

  const adminEmail = user?.email || ADMIN_EMAIL;

  const publishConfig = async (cfg: SiteConfig, summary?: string) => {
    setIsSavingConfig(true);
    setConfigNotice(null);
    try {
      const saved = await saveSiteConfig(cfg, adminEmail, summary);
      setDraftConfig(structuredClone(saved));
      setBaselineJson(serializeConfig(saved));
      setConfigNotice({
        type: "ok",
        text: "Published live to Firestore (config/site). All visitors now see these updates.",
      });
    } catch (err) {
      setConfigNotice({
        type: "err",
        text: formatFirestoreError(
          err,
          "Could not publish config/site. Verify Firestore rules allow admin writes on /config/site.",
        ),
      });
    } finally {
      setIsSavingConfig(false);
    }
  };

  const handleResetDefaults = async () => {
    setIsSavingConfig(true);
    setConfigNotice(null);
    try {
      const saved = await resetSiteConfig(adminEmail);
      setDraftConfig(structuredClone(saved));
      setBaselineJson(serializeConfig(saved));
      setConfigNotice({
        type: "ok",
        text: "Site Control Center reset to safe defaults and published live.",
      });
    } catch (err) {
      setConfigNotice({
        type: "err",
        text: formatFirestoreError(err, "Could not reset config/site."),
      });
    } finally {
      setIsSavingConfig(false);
    }
  };

  const handleApplyDraftNote = (next: SiteConfig, summary: string) => {
    setDraftConfig(next);
    setConfigNotice({
      type: "ok",
      text: `Loaded into draft: ${summary} Click "Save & Publish" to push live.`,
    });
  };

  const handleSaveAds = async (adsterra: SiteConfig["adsterra"]) => {
    setIsSavingConfig(true);
    setConfigNotice(null);
    try {
      const savedAds = await saveAdsterraConfig(adsterra, adminEmail);
      const nextConfig: SiteConfig = { ...draftConfig, adsterra: savedAds };
      setDraftConfig(structuredClone(nextConfig));
      setBaselineJson(serializeConfig(nextConfig));
      setConfigNotice({
        type: "ok",
        text: `Ads config published live (Master: ${savedAds.enabled ? "ON" : "OFF"}, VIP Ad-Free Gate: ${savedAds.hideForPaidUsers ? "ON" : "OFF"}).`,
      });
    } catch (err) {
      setConfigNotice({
        type: "err",
        text: formatFirestoreError(
          err,
          "Could not save Ads config. Ensure Firestore rules allow admin writes on /config/site.",
        ),
      });
    } finally {
      setIsSavingConfig(false);
    }
  };

  const controlTabs = TABS.filter((t) => t.group === "Control Center");
  const opsTabs = TABS.filter((t) => t.group === "Store Operations");
  const lastSavedAt = siteConfig.updatedAt
    ? formatTimestamp(siteConfig.updatedAt)
    : undefined;

  return (
    <div className="min-h-screen bg-[#F5F5F2] flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="bg-[#0D0D0D] text-white lg:w-64 shrink-0 flex flex-col">
        <div className="px-6 py-5 border-b border-neutral-800 flex items-center justify-between lg:block">
          <div>
            <p className="font-serif text-lg font-bold tracking-[0.06em]">
              {siteConfig.branding.siteTitle}
            </p>
            <p className="text-xs text-[#D4AF37] mt-0.5">Site Control Center</p>
          </div>
          <button
            type="button"
            onClick={() => navigateTo("/")}
            className="lg:hidden inline-flex items-center gap-1.5 text-xs text-neutral-300 hover:text-white"
          >
            <ArrowLeft className="w-4 h-4" /> Storefront
          </button>
        </div>

        <nav className="flex lg:flex-col overflow-x-auto lg:overflow-visible px-3 py-3 gap-1 border-b lg:border-b-0 border-neutral-800 hide-scrollbar">
          <p className="hidden lg:block px-3 pt-1 pb-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-neutral-500">
            Control Center
          </p>
          {controlTabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-3 px-3.5 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 text-left ${
                  active
                    ? "bg-white text-[#0D0D0D]"
                    : "text-neutral-400 hover:text-white hover:bg-neutral-900"
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                {tab.label}
              </button>
            );
          })}

          <p className="hidden lg:block px-3 pt-4 pb-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-neutral-500">
            Store Operations
          </p>
          {opsTabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-3 px-3.5 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 text-left ${
                  active
                    ? "bg-white text-[#0D0D0D]"
                    : "text-neutral-400 hover:text-white hover:bg-neutral-900"
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                {tab.label}
              </button>
            );
          })}
        </nav>

        <div className="hidden lg:block mt-auto px-5 py-5 border-t border-neutral-800">
          <p className="text-xs text-neutral-400 truncate">{adminEmail}</p>
          <button
            type="button"
            onClick={() => navigateTo("/")}
            className="mt-3 w-full inline-flex items-center justify-center gap-2 px-3.5 py-2 border border-neutral-700 rounded-lg text-xs font-medium text-neutral-200 hover:bg-neutral-900 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Storefront
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0 p-5 sm:p-8 lg:p-10 pb-24">
        <div className="max-w-6xl mx-auto space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-neutral-200 pb-4">
            <div>
              <p className="text-xs text-neutral-500">
                {TABS.find((t) => t.id === activeTab)?.group}
              </p>
              <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-[#0D0D0D]">
                {TABS.find((t) => t.id === activeTab)?.label}
              </h1>
            </div>

            {isDirty && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setDraftConfig(structuredClone(siteConfig));
                    setBaselineJson(serializeConfig(siteConfig));
                    setConfigNotice(null);
                  }}
                  className="px-3.5 py-2 rounded-lg border border-neutral-300 bg-white text-xs font-medium text-neutral-700 hover:bg-neutral-50"
                >
                  Discard
                </button>
                <button
                  type="button"
                  disabled={isSavingConfig}
                  onClick={() => void publishConfig(draftConfig)}
                  className="px-4 py-2 rounded-lg bg-[#1F9D55] text-white text-xs font-semibold hover:bg-[#198246] disabled:opacity-60 inline-flex items-center gap-1.5"
                >
                  {isSavingConfig ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Save className="w-3.5 h-3.5" />
                  )}
                  Save &amp; Publish
                </button>
              </div>
            )}
          </div>

          {configNotice && (
            <div
              role="status"
              className={`p-3.5 rounded-xl border text-xs flex items-center justify-between gap-3 ${
                configNotice.type === "ok"
                  ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                  : "bg-red-50 border-red-200 text-red-800"
              }`}
            >
              <span className="inline-flex items-center gap-2">
                {configNotice.type === "ok" && (
                  <CheckCircle2 className="w-4 h-4 text-[#1F9D55] shrink-0" />
                )}
                {configNotice.text}
              </span>
              <button
                type="button"
                onClick={() => setConfigNotice(null)}
                className="font-medium underline shrink-0"
              >
                Dismiss
              </button>
            </div>
          )}

          {Object.keys(listenerErrors).length > 0 && (
            <div
              role="alert"
              className="p-4 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800 leading-relaxed space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="font-semibold">Firestore Access Notice (razzaq-jathool-birds-cab94)</p>
                <button
                  type="button"
                  onClick={() => setListenerErrors({})}
                  className="text-red-700 hover:underline font-medium"
                >
                  Dismiss
                </button>
              </div>
              <ul className="space-y-1 list-disc list-inside">
                {Object.entries(listenerErrors).map(([source, msg]) => (
                  <li key={source}>
                    <code className="font-mono font-semibold">{source}</code>: {msg}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {activeTab === "overview" && (
            <AdminOverviewTab
              orders={orders}
              listings={[...catalogListings, ...listingsItems]}
              bookings={bookings}
              users={users}
              draftConfig={draftConfig}
              onApplyCommandDraft={handleApplyDraftNote}
              onPublishCommandDirect={publishConfig}
              onNavigateTab={(tab) => setActiveTab(tab)}
            />
          )}
          {activeTab === "theme" && (
            <AdminThemeTab draft={draftConfig} onChange={setDraftConfig} />
          )}
          {activeTab === "branding" && (
            <AdminBrandingTab draft={draftConfig} onChange={setDraftConfig} />
          )}
          {activeTab === "contact" && (
            <AdminContactTab draft={draftConfig} onChange={setDraftConfig} />
          )}
          {activeTab === "sections" && (
            <AdminSectionsTab draft={draftConfig} onChange={setDraftConfig} />
          )}
          {activeTab === "juttAi" && (
            <AdminJuttAiTab draft={draftConfig} onChange={setDraftConfig} />
          )}
          {activeTab === "ads" && (
            <AdminAdsTab
              draft={draftConfig}
              isSaving={isSavingConfig}
              onChange={setDraftConfig}
              onSaveAds={handleSaveAds}
            />
          )}
          {activeTab === "backup" && (
            <AdminBackupTab
              draft={draftConfig}
              isDirty={isDirty}
              isSaving={isSavingConfig}
              lastSavedAt={lastSavedAt}
              onPublish={() => publishConfig(draftConfig)}
              onApplyImported={handleApplyDraftNote}
              onResetDefaults={handleResetDefaults}
            />
          )}
          {activeTab === "orders" && <AdminOrdersTab orders={orders} adminEmail={adminEmail} />}
          {activeTab === "catalog" && (
            <AdminCatalogTab
              collectionsItems={catalogListings}
              listingsItems={listingsItems}
              adminEmail={adminEmail}
            />
          )}
          {activeTab === "bookings" && (
            <AdminBookingsTab bookings={bookings} adminEmail={adminEmail} />
          )}
          {activeTab === "settings" && (
            <AdminSettingsTab settings={farmSettings} adminEmail={adminEmail} />
          )}
          {activeTab === "users" && (
            <AdminUsersLogsTab users={users} logs={logs} adminEmail={adminEmail} />
          )}
        </div>
      </main>

      {/* Sticky Unsaved Changes Bar */}
      {isDirty && (
        <div className="fixed bottom-4 left-4 right-4 lg:left-72 z-40 max-w-2xl mx-auto bg-[#0D0D0D] text-white border border-neutral-700 rounded-xl shadow-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs sm:text-sm font-medium">
            You have unsaved Site Control Center changes.
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setDraftConfig(structuredClone(siteConfig));
                setBaselineJson(serializeConfig(siteConfig));
                setConfigNotice(null);
              }}
              className="px-3 py-1.5 rounded-lg border border-neutral-600 text-xs font-medium text-neutral-200 hover:bg-neutral-800"
            >
              Discard
            </button>
            <button
              type="button"
              disabled={isSavingConfig}
              onClick={() => void publishConfig(draftConfig)}
              className="px-4 py-1.5 rounded-lg bg-[#D4AF37] text-[#0D0D0D] text-xs font-semibold hover:bg-[#c59f2a] disabled:opacity-60 inline-flex items-center gap-1.5"
            >
              {isSavingConfig ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Save className="w-3.5 h-3.5" />
              )}
              Save &amp; Publish
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export function AdminPanel() {
  const { user, isAdmin, isAuthLoading, setAuthModalOpen, navigateTo } = useApp();

  if (isAuthLoading) {
    return (
      <div className="min-h-screen bg-[#F9F9F7] flex items-center justify-center p-6">
        <Loader2 className="w-6 h-6 animate-spin text-[#0D0D0D]" />
      </div>
    );
  }

  // Strict guard: zero admin queries or admin UI rendered unless verified hunanjutt0@gmail.com
  if (!isAdmin) {
    const isOwnerUnverified =
      user?.email?.trim().toLowerCase() === ADMIN_EMAIL && !user.emailVerified;

    return (
      <div className="min-h-screen bg-[#F9F9F7] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white border border-neutral-200 rounded-2xl p-8 text-center shadow-sm">
          <div className="w-12 h-12 rounded-full bg-[#0D0D0D] text-white flex items-center justify-center mx-auto mb-5">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <h1 className="font-serif text-2xl font-semibold text-[#0D0D0D] mb-2">
            Access Restricted
          </h1>
          <p className="text-sm text-neutral-600 leading-relaxed mb-6">
            {isOwnerUnverified
              ? "Your email address must be verified before accessing the owner admin console."
              : "This admin panel is reserved exclusively for the verified owner account."}
          </p>
          <div className="flex flex-col gap-3">
            {!user && (
              <button
                type="button"
                onClick={() => setAuthModalOpen(true)}
                className="w-full py-3 bg-[#0D0D0D] text-white text-sm font-semibold rounded-lg hover:bg-neutral-800 transition-colors"
              >
                Sign In
              </button>
            )}
            <button
              type="button"
              onClick={() => navigateTo("/")}
              className="w-full py-2.5 border border-neutral-300 text-sm font-medium text-[#0D0D0D] rounded-lg hover:bg-neutral-50 transition-colors"
            >
              Return to Storefront
            </button>
          </div>
        </div>
      </div>
    );
  }

  return <AuthorizedAdminWorkspace />;
}
