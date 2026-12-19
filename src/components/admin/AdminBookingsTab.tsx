import { useState } from "react";
import { Loader2 } from "lucide-react";
import { formatFirestoreError, formatTimestamp, updateBookingRecord } from "../../lib/firestore";
import { BOOKING_STATUSES, type BookingRecord, type BookingStatus } from "../../types/admin";

interface AdminBookingsTabProps {
  bookings: BookingRecord[];
  adminEmail: string;
}

export function AdminBookingsTab({ bookings, adminEmail }: AdminBookingsTabProps) {
  const [drafts, setDrafts] = useState<Record<string, { status: BookingStatus; slotNotes: string; adminNotes: string }>>({});
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const getDraft = (b: BookingRecord) =>
    drafts[b.id] || {
      status: b.status,
      slotNotes: b.slotNotes || "",
      adminNotes: b.adminNotes || "",
    };

  const setField = (
    b: BookingRecord,
    patch: Partial<{ status: BookingStatus; slotNotes: string; adminNotes: string }>,
  ) => {
    setDrafts((prev) => ({
      ...prev,
      [b.id]: { ...getDraft(b), ...patch },
    }));
  };

  const handleSave = async (b: BookingRecord) => {
    const draft = getDraft(b);
    setBusyId(b.id);
    setFeedback(null);
    try {
      await updateBookingRecord(
        b.id,
        {
          status: draft.status,
          slotNotes: draft.slotNotes.trim(),
          adminNotes: draft.adminNotes.trim(),
        },
        {
          adminEmail,
          action: "BOOKING_UPDATE",
          summary: `Updated ${b.serviceType} booking for ${b.customerName} to ${draft.status}`,
        },
      );
      setFeedback({ type: "ok", text: `Saved booking for ${b.customerName}.` });
    } catch (err) {
      console.error("[AdminBookingsTab] update error:", err);
      setFeedback({
        type: "err",
        text: formatFirestoreError(err, "Failed to update booking."),
      });
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-serif text-xl font-semibold text-[#0D0D0D]">
          Stud Services &amp; Farm Tour Bookings
        </h2>
        <p className="text-xs text-neutral-500 mt-0.5">
          Confirm appointment dates, update statuses, and maintain slot notes.
        </p>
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

      {bookings.length === 0 ? (
        <div className="bg-white border border-neutral-200 rounded-xl p-12 text-center text-sm text-neutral-500">
          No stud service or farm tour bookings submitted yet.
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((b) => {
            const draft = getDraft(b);
            return (
              <div
                key={b.id}
                className="bg-white border border-neutral-200 rounded-xl p-5 sm:p-6 space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-neutral-100 pb-3">
                  <div>
                    <div className="text-xs text-neutral-500 flex items-center gap-2">
                      <span className="font-medium text-[#8C6D14]">{b.serviceType}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">Preferred: {b.preferredDate}</span>
                      <span aria-hidden="true">·</span>
                      <span>{formatTimestamp(b.createdAt, b.createdAtMs)}</span>
                    </div>
                    <h3 className="font-serif text-lg font-semibold text-[#0D0D0D] mt-1">
                      {b.customerName}
                    </h3>
                    <p className="text-xs text-neutral-500 tabular-nums">
                      {b.phone} {b.customerEmail ? `· ${b.customerEmail}` : ""}
                    </p>
                  </div>

                  <select
                    value={draft.status}
                    onChange={(e) => setField(b, { status: e.target.value as BookingStatus })}
                    className="px-3 py-2 border border-neutral-300 rounded-lg text-sm bg-white self-start sm:self-center"
                  >
                    {BOOKING_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-neutral-600 mb-1">
                      Date / Slot Notes
                    </label>
                    <textarea
                      rows={2}
                      value={draft.slotNotes}
                      onChange={(e) => setField(b, { slotNotes: e.target.value })}
                      className="w-full px-3 py-2 border border-neutral-300 rounded-lg text-sm resize-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-neutral-600 mb-1">
                      Internal Admin Notes
                    </label>
                    <textarea
                      rows={2}
                      value={draft.adminNotes}
                      onChange={(e) => setField(b, { adminNotes: e.target.value })}
                      placeholder="Gate instructions, pen numbers, pairing plan..."
                      className="w-full px-3 py-2 border border-neutral-300 rounded-lg text-sm resize-none"
                    />
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    type="button"
                    disabled={busyId === b.id}
                    onClick={() => handleSave(b)}
                    className="px-4 py-2 bg-[#0D0D0D] text-white text-xs font-semibold rounded-lg hover:bg-neutral-800 inline-flex items-center gap-2 disabled:opacity-50"
                  >
                    {busyId === b.id && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                    Save Booking Update
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
