import { useEffect, useState } from "react";
import {
  ArrowLeft,
  Calendar,
  LayoutDashboard,
  Loader2,
  Package,
  Receipt,
  Settings,
  ShieldAlert,
  Users,
} from "lucide-react";
import { useApp } from "../../contexts/AppContext";
import { ADMIN_EMAIL } from "../../lib/firebase";
import {
  formatFirestoreError,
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
import { AdminOverviewTab } from "./AdminOverviewTab";
import { AdminOrdersTab } from "./AdminOrdersTab";
import { AdminCatalogTab } from "./AdminCatalogTab";
import { AdminBookingsTab } from "./AdminBookingsTab";
import { AdminSettingsTab } from "./AdminSettingsTab";
import { AdminUsersLogsTab } from "./AdminUsersLogsTab";

type AdminTab = "overview" | "orders" | "catalog" | "bookings" | "settings" | "users";

const TABS: { id: AdminTab; label: string; icon: typeof LayoutDashboard }[] = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "orders", label: "Orders & EasyPaisa", icon: Receipt },
  { id: "catalog", label: "Catalog", icon: Package },
  { id: "bookings", label: "Bookings", icon: Calendar },
  { id: "settings", label: "Settings", icon: Settings },
  { id: "users", label: "Users & Logs", icon: Users },
];

/**
 * Only mounts Firestore admin listeners when strict admin authorization passes.
 */
function AuthorizedAdminWorkspace() {
  const { user, navigateTo, farmSettings, catalogListings } = useApp();
  const [activeTab, setActiveTab] = useState<AdminTab>("overview");
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [users, setUsers] = useState<UserDirectoryRecord[]>([]);
  const [logs, setLogs] = useState<AdminLogRecord[]>([]);
  const [listingsItems, setListingsItems] = useState<CatalogListing[]>([]);
  const [listenerErrors, setListenerErrors] = useState<Record<string, string>>({});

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

  return (
    <div className="min-h-screen bg-[#F5F5F2] flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="bg-[#0D0D0D] text-white lg:w-64 shrink-0 flex flex-col">
        <div className="px-6 py-5 border-b border-neutral-800 flex items-center justify-between lg:block">
          <div>
            <p className="font-serif text-lg font-bold tracking-[0.06em]">
              {farmSettings.brandName}
            </p>
            <p className="text-xs text-[#D4AF37] mt-0.5">Owner Admin Console</p>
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
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 text-left ${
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
      <main className="flex-1 min-w-0 p-5 sm:p-8 lg:p-10">
        <div className="max-w-6xl mx-auto space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-neutral-200 pb-4">
            <div>
              <p className="text-xs text-neutral-500">Admin Console</p>
              <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-[#0D0D0D]">
                {TABS.find((t) => t.id === activeTab)?.label}
              </h1>
            </div>
          </div>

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
              onNavigateTab={(tab) => setActiveTab(tab)}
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
