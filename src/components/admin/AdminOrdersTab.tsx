import { useMemo, useState } from "react";
import { Check, Download, Eye, Loader2, Search, X } from "lucide-react";
import {
  activateVipUserFromOrder,
  formatFirestoreError,
  formatPKR,
  formatTimestamp,
  updateOrderRecord,
} from "../../lib/firestore";
import { ORDER_STATUSES, type OrderRecord, type OrderStatus } from "../../types/admin";

interface AdminOrdersTabProps {
  orders: OrderRecord[];
  adminEmail: string;
}

export function AdminOrdersTab({ orders, adminEmail }: AdminOrdersTabProps) {
  const [statusFilter, setStatusFilter] = useState<"All" | OrderStatus>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedOrder, setSelectedOrder] = useState<OrderRecord | null>(null);
  const [proofPreviewUrl, setProofPreviewUrl] = useState<string | null>(null);
  const [rejectionInput, setRejectionInput] = useState("");
  const [notesInput, setNotesInput] = useState("");
  const [deliveryStatus, setDeliveryStatus] = useState<OrderStatus>("Processing");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return orders.filter((order) => {
      if (statusFilter !== "All" && order.status !== statusFilter) return false;
      if (!q) return true;
      return (
        order.orderNumber?.toLowerCase().includes(q) ||
        order.userId?.toLowerCase().includes(q) ||
        order.customerEmail?.toLowerCase().includes(q) ||
        order.customerName?.toLowerCase().includes(q) ||
        order.phone?.toLowerCase().includes(q) ||
        order.easypaisaTrxId?.toLowerCase().includes(q) ||
        order.itemName?.toLowerCase().includes(q)
      );
    });
  }, [orders, statusFilter, searchQuery]);

  const openOrder = (order: OrderRecord) => {
    setSelectedOrder(order);
    setRejectionInput(order.rejectionReason || "");
    setNotesInput(order.adminNotes || "");
    setDeliveryStatus(order.status);
    setFeedback(null);
  };

  const runAction = async (
    order: OrderRecord,
    updates: Partial<Pick<OrderRecord, "status" | "rejectionReason" | "adminNotes">>,
    action: string,
    summary: string,
  ) => {
    setBusyId(order.id);
    setFeedback(null);
    try {
      await updateOrderRecord(order.id, updates, { adminEmail, action, summary });
      let feedbackMsg = summary;
      if (
        updates.status === "Verified" &&
        (order.itemType === "membership" || /vip|ad-free/i.test(order.itemName || ""))
      ) {
        try {
          await activateVipUserFromOrder(order, adminEmail);
          feedbackMsg = `${summary} · User ad-free VIP plan activated.`;
        } catch (vipErr) {
          console.error("[AdminOrdersTab] VIP activation error:", vipErr);
        }
      }
      setFeedback({ type: "ok", text: feedbackMsg });
      if (selectedOrder?.id === order.id) {
        setSelectedOrder({ ...selectedOrder, ...updates });
      }
    } catch (err) {
      console.error("[AdminOrdersTab] update error:", err);
      setFeedback({
        type: "err",
        text: formatFirestoreError(err, "Failed to update order."),
      });
    } finally {
      setBusyId(null);
    }
  };

  const handleExportCsv = () => {
    const header = [
      "Order Number",
      "User ID",
      "Customer Name",
      "Email",
      "Phone",
      "Item",
      "Type",
      "Quantity",
      "Total PKR",
      "EasyPaisa TID",
      "Status",
      "Rejection Reason",
      "Admin Notes",
      "Created At",
    ];
    const escapeCell = (val: unknown) => `"${String(val ?? "").replace(/"/g, '""')}"`;
    const rows = filteredOrders.map((o) => [
      o.orderNumber,
      o.userId,
      o.customerName,
      o.customerEmail,
      o.phone,
      o.itemName,
      o.itemType,
      o.quantity,
      o.totalPKR,
      o.easypaisaTrxId,
      o.status,
      o.rejectionReason || "",
      o.adminNotes || "",
      formatTimestamp(o.createdAt, o.createdAtMs),
    ]);
    const csv = [header, ...rows].map((row) => row.map(escapeCell).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `razzaq-jathool-orders-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search order ID, email, phone, or TRX ID..."
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-neutral-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0D0D0D]"
          />
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          disabled={filteredOrders.length === 0}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#0D0D0D] text-white text-sm font-medium rounded-lg hover:bg-neutral-800 transition-colors disabled:opacity-40 whitespace-nowrap"
        >
          <Download className="w-4 h-4" />
          Export CSV
        </button>
      </div>

      {/* Status Filter Tabs */}
      <div className="flex flex-wrap items-center gap-1.5 border-b border-neutral-200 pb-3">
        {(["All", ...ORDER_STATUSES] as const).map((status) => (
          <button
            key={status}
            type="button"
            onClick={() => setStatusFilter(status)}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
              statusFilter === status
                ? "bg-[#0D0D0D] text-white"
                : "bg-white border border-neutral-200 text-neutral-600 hover:text-[#0D0D0D]"
            }`}
          >
            {status}
          </button>
        ))}
      </div>

      {feedback && (
        <div
          className={`p-3 rounded-lg text-xs font-medium border ${
            feedback.type === "ok"
              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
              : "bg-red-50 border-red-200 text-red-700"
          }`}
        >
          {feedback.text}
        </div>
      )}

      {/* Orders Table */}
      <div className="bg-white border border-neutral-200 rounded-xl overflow-hidden">
        {filteredOrders.length === 0 ? (
          <div className="px-6 py-14 text-center text-sm text-neutral-500">
            No matching orders found for the current filter.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-[#F9F9F7] text-xs text-neutral-500 border-b border-neutral-200">
                <tr>
                  <th className="text-left font-medium px-5 py-3">Order &amp; Date</th>
                  <th className="text-left font-medium px-4 py-3">Customer</th>
                  <th className="text-left font-medium px-4 py-3">Item &amp; Qty</th>
                  <th className="text-left font-medium px-4 py-3">EasyPaisa TID</th>
                  <th className="text-right font-medium px-4 py-3">Total</th>
                  <th className="text-left font-medium px-4 py-3">Status</th>
                  <th className="text-right font-medium px-5 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {filteredOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-neutral-50/70">
                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <div className="font-semibold text-[#0D0D0D] tabular-nums">
                        {order.orderNumber}
                      </div>
                      <div className="text-xs text-neutral-400">
                        {formatTimestamp(order.createdAt, order.createdAtMs)}
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="font-medium text-neutral-900">{order.customerName}</div>
                      <div className="text-xs text-neutral-500 truncate max-w-[180px]">
                        {order.customerEmail}
                      </div>
                      <div className="text-xs text-neutral-500 tabular-nums">{order.phone}</div>
                      <div
                        className="text-[11px] font-mono text-neutral-400 truncate max-w-[150px]"
                        title={order.userId}
                      >
                        UID: {order.userId}
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="text-neutral-900">{order.itemName}</div>
                      <div className="text-xs text-neutral-500 tabular-nums">
                        Qty {order.quantity} · {order.itemType}
                      </div>
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <div className="font-mono text-xs text-[#0D0D0D] tabular-nums">
                        {order.easypaisaTrxId}
                      </div>
                      {order.proofImageUrl && (
                        <button
                          type="button"
                          onClick={() => setProofPreviewUrl(order.proofImageUrl || null)}
                          className="mt-1 inline-flex items-center gap-1 text-xs text-[#8C6D14] hover:underline"
                        >
                          <Eye className="w-3.5 h-3.5" /> View proof
                        </button>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-right font-semibold tabular-nums whitespace-nowrap">
                      {formatPKR(order.totalPKR)}
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap text-xs font-medium">
                      <span
                        className={
                          order.status === "Verified" || order.status === "Delivered"
                            ? "text-[#1F9D55]"
                            : order.status === "Cancelled"
                              ? "text-red-700"
                              : order.status === "Pending Verification"
                                ? "text-amber-700"
                                : "text-neutral-700"
                        }
                      >
                        {order.status}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        {order.status === "Pending Verification" && (
                          <button
                            type="button"
                            disabled={busyId === order.id}
                            onClick={() =>
                              runAction(
                                order,
                                { status: "Verified", rejectionReason: "" },
                                "ORDER_VERIFY",
                                `Verified EasyPaisa payment for ${order.orderNumber} (TID: ${order.easypaisaTrxId})`,
                              )
                            }
                            className="px-2.5 py-1.5 bg-[#1F9D55] text-white text-xs font-medium rounded-md hover:bg-[#198246] transition-colors inline-flex items-center gap-1 disabled:opacity-50"
                          >
                            <Check className="w-3.5 h-3.5" />
                            Verify
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => openOrder(order)}
                          className="px-2.5 py-1.5 border border-neutral-300 text-xs font-medium text-[#0D0D0D] rounded-md hover:bg-neutral-100 transition-colors"
                        >
                          Manage
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Manage Order Modal */}
      {selectedOrder && (
        <div
          className="fixed inset-0 z-[130] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          onClick={() => setSelectedOrder(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-7 shadow-2xl relative"
          >
            <button
              type="button"
              onClick={() => setSelectedOrder(null)}
              aria-label="Close order manager"
              className="absolute top-4 right-4 p-2 rounded-full text-neutral-500 hover:bg-neutral-100"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="font-serif text-2xl font-semibold text-[#0D0D0D] tabular-nums">
              {selectedOrder.orderNumber}
            </h3>
            <p className="text-xs text-neutral-500 mt-1">
              {selectedOrder.customerName} · {selectedOrder.customerEmail} · {selectedOrder.phone}
            </p>

            <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm border-y border-neutral-200 py-4">
              <div>
                <span className="text-xs text-neutral-500 block">Item &amp; Quantity</span>
                <span className="font-medium text-[#0D0D0D]">
                  {selectedOrder.itemName} (×{selectedOrder.quantity})
                </span>
              </div>
              <div>
                <span className="text-xs text-neutral-500 block">Total Amount</span>
                <span className="font-semibold text-[#0D0D0D] tabular-nums">
                  {formatPKR(selectedOrder.totalPKR)}
                </span>
              </div>
              <div>
                <span className="text-xs text-neutral-500 block">EasyPaisa TID</span>
                <span className="font-mono text-xs text-[#0D0D0D]">
                  {selectedOrder.easypaisaTrxId}
                </span>
              </div>
              <div>
                <span className="text-xs text-neutral-500 block">Current Status</span>
                <span className="font-medium text-[#0D0D0D]">{selectedOrder.status}</span>
              </div>
              <div className="sm:col-span-2">
                <span className="text-xs text-neutral-500 block">Firebase User ID (userId)</span>
                <span className="font-mono text-xs text-neutral-700 break-all">
                  {selectedOrder.userId}
                </span>
              </div>
            </div>

            {selectedOrder.proofImageUrl && (
              <div className="mt-5">
                <p className="text-xs font-medium text-neutral-700 mb-2">
                  Uploaded Payment Screenshot
                </p>
                <img
                  src={selectedOrder.proofImageUrl}
                  alt="EasyPaisa payment proof"
                  onClick={() => setProofPreviewUrl(selectedOrder.proofImageUrl || null)}
                  className="max-h-60 rounded-lg border border-neutral-200 object-contain cursor-zoom-in"
                />
              </div>
            )}

            <div className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-medium text-neutral-700 mb-1.5">
                  Update Delivery / Verification Status
                </label>
                <div className="flex gap-2">
                  <select
                    value={deliveryStatus}
                    onChange={(e) => setDeliveryStatus(e.target.value as OrderStatus)}
                    className="flex-1 px-3 py-2 border border-neutral-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#0D0D0D]"
                  >
                    {ORDER_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    disabled={busyId === selectedOrder.id}
                    onClick={() =>
                      runAction(
                        selectedOrder,
                        { status: deliveryStatus },
                        "ORDER_STATUS_UPDATE",
                        `Updated ${selectedOrder.orderNumber} status to ${deliveryStatus}`,
                      )
                    }
                    className="px-4 py-2 bg-[#0D0D0D] text-white text-sm font-medium rounded-lg hover:bg-neutral-800 disabled:opacity-50"
                  >
                    {busyId === selectedOrder.id ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      "Save Status"
                    )}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-700 mb-1.5">
                  Rejection Reason (used when rejecting payment)
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={rejectionInput}
                    onChange={(e) => setRejectionInput(e.target.value)}
                    placeholder="e.g. Invalid TID or unclear screenshot"
                    className="flex-1 px-3 py-2 border border-neutral-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0D0D0D]"
                  />
                  <button
                    type="button"
                    disabled={busyId === selectedOrder.id || !rejectionInput.trim()}
                    onClick={() =>
                      runAction(
                        selectedOrder,
                        { status: "Cancelled", rejectionReason: rejectionInput.trim() },
                        "ORDER_REJECT",
                        `Rejected payment for ${selectedOrder.orderNumber}: ${rejectionInput.trim()}`,
                      )
                    }
                    className="px-4 py-2 bg-red-700 text-white text-sm font-medium rounded-lg hover:bg-red-800 disabled:opacity-40 whitespace-nowrap"
                  >
                    Reject Payment
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-700 mb-1.5">
                  Admin Notes
                </label>
                <textarea
                  rows={2}
                  value={notesInput}
                  onChange={(e) => setNotesInput(e.target.value)}
                  placeholder="Crate details, courier tracking, breeder note..."
                  className="w-full px-3 py-2 border border-neutral-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0D0D0D] resize-none"
                />
                <div className="mt-2 flex justify-between items-center">
                  <button
                    type="button"
                    disabled={busyId === selectedOrder.id}
                    onClick={() =>
                      runAction(
                        selectedOrder,
                        { status: "Verified", rejectionReason: "" },
                        "ORDER_VERIFY",
                        `Verified payment for ${selectedOrder.orderNumber}`,
                      )
                    }
                    className="px-4 py-2 bg-[#1F9D55] text-white text-xs font-semibold rounded-lg hover:bg-[#198246] disabled:opacity-50"
                  >
                    One-Click Verify Payment
                  </button>
                  <button
                    type="button"
                    disabled={busyId === selectedOrder.id}
                    onClick={() =>
                      runAction(
                        selectedOrder,
                        { adminNotes: notesInput.trim() },
                        "ORDER_NOTE",
                        `Updated admin note on ${selectedOrder.orderNumber}`,
                      )
                    }
                    className="px-4 py-2 border border-neutral-300 text-xs font-semibold rounded-lg hover:bg-neutral-100 disabled:opacity-50"
                  >
                    Save Notes
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Fullscreen Proof Preview */}
      {proofPreviewUrl && (
        <div
          className="fixed inset-0 z-[140] bg-black/85 flex items-center justify-center p-4"
          onClick={() => setProofPreviewUrl(null)}
        >
          <button
            type="button"
            onClick={() => setProofPreviewUrl(null)}
            aria-label="Close preview"
            className="absolute top-5 right-5 p-2 rounded-full bg-white/15 text-white hover:bg-white/25"
          >
            <X className="w-5 h-5" />
          </button>
          <img
            src={proofPreviewUrl}
            alt="Full size payment screenshot"
            onClick={(e) => e.stopPropagation()}
            className="max-h-[88vh] max-w-[92vw] rounded-xl object-contain"
          />
        </div>
      )}
    </div>
  );
}
