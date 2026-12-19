import { ArrowRight, CheckCircle2, Clock } from "lucide-react";
import { formatPKR, formatTimestamp } from "../../lib/firestore";
import type {
  BookingRecord,
  CatalogListing,
  OrderRecord,
  UserDirectoryRecord,
} from "../../types/admin";
import type { SiteConfig } from "../../types/siteConfig";
import { AdminCommandBox } from "./AdminCommandBox";

interface AdminOverviewTabProps {
  orders: OrderRecord[];
  listings: CatalogListing[];
  bookings: BookingRecord[];
  users: UserDirectoryRecord[];
  draftConfig: SiteConfig;
  onApplyCommandDraft: (next: SiteConfig, summary: string) => void;
  onPublishCommandDirect: (next: SiteConfig, summary: string) => Promise<void>;
  onNavigateTab: (tab: "orders" | "catalog" | "bookings" | "users") => void;
}

export function AdminOverviewTab({
  orders,
  listings,
  bookings,
  users,
  draftConfig,
  onApplyCommandDraft,
  onPublishCommandDirect,
  onNavigateTab,
}: AdminOverviewTabProps) {
  const pendingOrders = orders.filter((o) => o.status === "Pending Verification");
  const verifiedRevenue = orders
    .filter((o) =>
      ["Verified", "Processing", "Dispatched", "Delivered"].includes(o.status),
    )
    .reduce((sum, o) => sum + Number(o.totalPKR || 0), 0);

  const kpis = [
    { label: "Total Orders", value: orders.length.toLocaleString("en-PK") },
    { label: "Pending EasyPaisa", value: pendingOrders.length.toLocaleString("en-PK") },
    { label: "Verified Revenue", value: formatPKR(verifiedRevenue) },
    { label: "Total Listings", value: listings.length.toLocaleString("en-PK") },
    { label: "Stud & Tour Bookings", value: bookings.length.toLocaleString("en-PK") },
    { label: "Active Users", value: users.length.toLocaleString("en-PK") },
  ];

  const recentOrders = orders.slice(0, 6);
  const latestProofs = orders.filter((o) => Boolean(o.proofImageUrl)).slice(0, 4);

  return (
    <div className="space-y-8">
      {/* KPI Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        {kpis.map((kpi) => (
          <div
            key={kpi.label}
            className="bg-white border border-neutral-200 rounded-xl p-5 flex flex-col justify-between"
          >
            <p className="text-xs font-medium text-neutral-500">{kpi.label}</p>
            <p className="mt-3 font-serif text-2xl sm:text-3xl font-semibold text-[#0D0D0D] tabular-nums">
              {kpi.value}
            </p>
          </div>
        ))}
      </div>

      {/* Quick Command Box */}
      <AdminCommandBox
        draft={draftConfig}
        onApplyDraft={onApplyCommandDraft}
        onPublishDirect={onPublishCommandDirect}
      />

      {/* Recent Orders & Proof Submissions */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-7 bg-white border border-neutral-200 rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-neutral-200 flex items-center justify-between">
            <h2 className="font-serif text-lg font-semibold text-[#0D0D0D]">Recent Orders</h2>
            <button
              type="button"
              onClick={() => onNavigateTab("orders")}
              className="text-xs font-medium text-neutral-600 hover:text-[#0D0D0D] inline-flex items-center gap-1"
            >
              View all <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {recentOrders.length === 0 ? (
            <div className="px-6 py-12 text-center text-sm text-neutral-500">
              No orders recorded in Firestore yet. New EasyPaisa submissions will appear here live.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-[#F9F9F7] text-xs text-neutral-500 border-b border-neutral-200">
                  <tr>
                    <th className="text-left font-medium px-6 py-3">Order</th>
                    <th className="text-left font-medium px-4 py-3">Customer</th>
                    <th className="text-left font-medium px-4 py-3">Status</th>
                    <th className="text-right font-medium px-6 py-3">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {recentOrders.map((order) => (
                    <tr key={order.id} className="hover:bg-neutral-50/70">
                      <td className="px-6 py-3.5">
                        <div className="font-medium text-[#0D0D0D] tabular-nums">
                          {order.orderNumber}
                        </div>
                        <div className="text-xs text-neutral-500 truncate max-w-[160px]">
                          {order.itemName}
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="text-neutral-900 truncate max-w-[150px]">
                          {order.customerName}
                        </div>
                        <div className="text-xs text-neutral-500 tabular-nums">{order.phone}</div>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-neutral-700 whitespace-nowrap">
                        <span className="inline-flex items-center gap-1.5">
                          {order.status === "Pending Verification" ? (
                            <Clock className="w-3.5 h-3.5 text-amber-600" />
                          ) : order.status === "Verified" || order.status === "Delivered" ? (
                            <CheckCircle2 className="w-3.5 h-3.5 text-[#1F9D55]" />
                          ) : null}
                          {order.status}
                        </span>
                      </td>
                      <td className="px-6 py-3.5 text-right font-medium tabular-nums whitespace-nowrap">
                        {formatPKR(order.totalPKR)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="xl:col-span-5 bg-white border border-neutral-200 rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-neutral-200 flex items-center justify-between">
            <h2 className="font-serif text-lg font-semibold text-[#0D0D0D]">
              Latest EasyPaisa Proofs
            </h2>
            <button
              type="button"
              onClick={() => onNavigateTab("orders")}
              className="text-xs font-medium text-neutral-600 hover:text-[#0D0D0D]"
            >
              Review queue
            </button>
          </div>

          {latestProofs.length === 0 ? (
            <div className="px-6 py-12 text-center text-sm text-neutral-500">
              No payment screenshots submitted yet.
            </div>
          ) : (
            <div className="divide-y divide-neutral-100">
              {latestProofs.map((order) => (
                <button
                  key={order.id}
                  type="button"
                  onClick={() => onNavigateTab("orders")}
                  className="w-full px-6 py-4 flex items-center gap-4 text-left hover:bg-neutral-50 transition-colors"
                >
                  <img
                    src={order.proofImageUrl}
                    alt={`EasyPaisa proof for ${order.orderNumber}`}
                    className="w-14 h-14 rounded-lg object-cover border border-neutral-200 shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-sm font-semibold text-[#0D0D0D] tabular-nums">
                        {order.orderNumber}
                      </span>
                      <span className="text-xs font-medium text-[#0D0D0D] tabular-nums">
                        {formatPKR(order.totalPKR)}
                      </span>
                    </div>
                    <p className="text-xs text-neutral-600 truncate mt-0.5">
                      TID: {order.easypaisaTrxId} · {order.status}
                    </p>
                    <p className="text-xs text-neutral-400 mt-0.5">
                      {formatTimestamp(order.createdAt, order.createdAtMs)}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
