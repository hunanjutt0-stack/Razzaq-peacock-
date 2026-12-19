import { useState } from "react";
import { Loader2 } from "lucide-react";
import { formatFirestoreError, formatTimestamp, updateUserDirectoryMeta } from "../../lib/firestore";
import type { AdminLogRecord, UserDirectoryRecord } from "../../types/admin";

interface AdminUsersLogsTabProps {
  users: UserDirectoryRecord[];
  logs: AdminLogRecord[];
  adminEmail: string;
}

export function AdminUsersLogsTab({ users, logs, adminEmail }: AdminUsersLogsTabProps) {
  const [subTab, setSubTab] = useState<"users" | "logs">("users");
  const [drafts, setDrafts] = useState<
    Record<string, { role: "customer" | "vip" | "admin"; adminNotes: string }>
  >({});
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const getDraft = (u: UserDirectoryRecord) =>
    drafts[u.uid] || {
      role: u.role || "customer",
      adminNotes: u.adminNotes || "",
    };

  const handleSaveUser = async (u: UserDirectoryRecord) => {
    const draft = getDraft(u);
    setBusyId(u.uid);
    setFeedback(null);
    try {
      await updateUserDirectoryMeta(u, draft, adminEmail);
      setFeedback({ type: "ok", text: `Updated role/notes for ${u.email}.` });
    } catch (err) {
      console.error("[AdminUsersLogsTab] update error:", err);
      setFeedback({
        type: "err",
        text: formatFirestoreError(err, "Failed to update user metadata."),
      });
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-xl font-semibold text-[#0D0D0D]">
            Users Directory &amp; Audit Logs
          </h2>
          <p className="text-xs text-neutral-500 mt-0.5">
            Every verify, reject, catalog edit, booking update, and settings change is logged in{" "}
            <code className="font-mono">adminLogs</code>.
          </p>
        </div>

        <div className="inline-flex p-1 bg-neutral-200/70 rounded-lg">
          <button
            type="button"
            onClick={() => setSubTab("users")}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md ${
              subTab === "users" ? "bg-white text-[#0D0D0D] shadow-sm" : "text-neutral-600"
            }`}
          >
            Users ({users.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab("logs")}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md ${
              subTab === "logs" ? "bg-white text-[#0D0D0D] shadow-sm" : "text-neutral-600"
            }`}
          >
            Audit Logs ({logs.length})
          </button>
        </div>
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

      {subTab === "users" ? (
        <div className="bg-white border border-neutral-200 rounded-xl overflow-hidden">
          {users.length === 0 ? (
            <div className="px-6 py-12 text-center text-sm text-neutral-500">
              No synced user profiles yet. Users are recorded automatically upon Firebase sign-in.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-[#F9F9F7] text-xs text-neutral-500 border-b border-neutral-200">
                  <tr>
                    <th className="text-left font-medium px-5 py-3">User</th>
                    <th className="text-left font-medium px-4 py-3">Last Login</th>
                    <th className="text-left font-medium px-4 py-3">Role</th>
                    <th className="text-left font-medium px-4 py-3">Admin Notes</th>
                    <th className="text-right font-medium px-5 py-3">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {users.map((u) => {
                    const draft = getDraft(u);
                    return (
                      <tr key={u.uid}>
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-3">
                            {u.photoURL ? (
                              <img
                                src={u.photoURL}
                                alt={u.displayName}
                                referrerPolicy="no-referrer"
                                className="w-8 h-8 rounded-full object-cover border border-neutral-200 shrink-0"
                              />
                            ) : (
                              <span className="w-8 h-8 rounded-full bg-[#0D0D0D] text-white text-xs font-semibold flex items-center justify-center shrink-0">
                                {(u.displayName || u.email || "U").charAt(0).toUpperCase()}
                              </span>
                            )}
                            <div className="min-w-0">
                              <div className="font-medium text-[#0D0D0D] truncate">
                                {u.displayName || "Member"}
                              </div>
                              <div className="text-xs text-neutral-500 truncate">{u.email}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3.5 text-xs text-neutral-500 whitespace-nowrap tabular-nums">
                          {formatTimestamp(u.lastLoginAt, u.lastLoginAtMs)}
                        </td>
                        <td className="px-4 py-3.5">
                          <select
                            value={draft.role}
                            onChange={(e) =>
                              setDrafts((prev) => ({
                                ...prev,
                                [u.uid]: {
                                  ...draft,
                                  role: e.target.value as "customer" | "vip" | "admin",
                                },
                              }))
                            }
                            className="px-2.5 py-1.5 border border-neutral-300 rounded-md text-xs bg-white"
                          >
                            <option value="customer">customer</option>
                            <option value="vip">vip</option>
                            <option value="admin">admin</option>
                          </select>
                        </td>
                        <td className="px-4 py-3.5">
                          <input
                            type="text"
                            value={draft.adminNotes}
                            onChange={(e) =>
                              setDrafts((prev) => ({
                                ...prev,
                                [u.uid]: { ...draft, adminNotes: e.target.value },
                              }))
                            }
                            placeholder="Internal note..."
                            className="w-full min-w-[160px] px-2.5 py-1.5 border border-neutral-300 rounded-md text-xs"
                          />
                        </td>
                        <td className="px-5 py-3.5 text-right whitespace-nowrap">
                          <button
                            type="button"
                            disabled={busyId === u.uid}
                            onClick={() => handleSaveUser(u)}
                            className="px-3 py-1.5 bg-[#0D0D0D] text-white text-xs font-medium rounded-md hover:bg-neutral-800 inline-flex items-center gap-1.5 disabled:opacity-50"
                          >
                            {busyId === u.uid && <Loader2 className="w-3 h-3 animate-spin" />}
                            Save
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : (
        <div className="bg-white border border-neutral-200 rounded-xl overflow-hidden">
          {logs.length === 0 ? (
            <div className="px-6 py-12 text-center text-sm text-neutral-500">
              No audit log entries recorded yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-[#F9F9F7] text-xs text-neutral-500 border-b border-neutral-200">
                  <tr>
                    <th className="text-left font-medium px-5 py-3">Timestamp</th>
                    <th className="text-left font-medium px-4 py-3">Action</th>
                    <th className="text-left font-medium px-4 py-3">Summary</th>
                    <th className="text-left font-medium px-5 py-3">Admin</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {logs.map((log) => (
                    <tr key={log.id} className="hover:bg-neutral-50/70">
                      <td className="px-5 py-3 text-xs text-neutral-500 whitespace-nowrap tabular-nums">
                        {formatTimestamp(log.timestamp, log.timestampMs)}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-[#0D0D0D] whitespace-nowrap">
                        {log.action}
                      </td>
                      <td className="px-4 py-3 text-xs text-neutral-700">{log.summary}</td>
                      <td className="px-5 py-3 text-xs text-neutral-500 whitespace-nowrap">
                        {log.adminEmail}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
