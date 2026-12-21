// Admin: seller applications - approve (promotes user to seller) or reject.
// All calls go through lib/api.js; the server re-checks the admin JWT.
"use client";

import { useEffect, useState } from "react";
import { Check, X } from "lucide-react";
import { getSellerApplications, setSellerApplicationStatus } from "@/lib/api";
import { useToast } from "@/components/toast/ToastProvider";
import { getInitials } from "@/lib/format";

function statusClass(status) {
  if (status === "approved") return "bg-[#dcf5ea] text-[#067647] dark:bg-[#0c3527] dark:text-[#6ce9b8]";
  if (status === "rejected") return "bg-[#fee4e2] text-[#b42318] dark:bg-[#3d1714] dark:text-[#fda29b]";
  return "bg-[#fef0c7] text-[#b54708] dark:bg-[#3d2c07] dark:text-[#fec84b]";
}

export default function SellerApplicationsList() {
  const { showToast } = useToast();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState("");

  useEffect(() => {
    getSellerApplications()
      .then(setApplications)
      .catch(() => setFailed(true))
      .finally(() => setLoading(false));
  }, []);

  async function handleReview(application, status) {
    setError("");
    setBusyId(String(application._id));
    try {
      const updated = await setSellerApplicationStatus(application._id, status);
      setApplications((prev) =>
        prev.map((a) => (String(a._id) === String(updated._id) ? { ...a, ...updated, applicantRole: updated.applicantRole || a.applicantRole } : a))
      );
      if (status === "approved") showToast("Seller approved successfully");
    } catch (err) {
      setError(err.message || "Could not update this application.");
    } finally {
      setBusyId("");
    }
  }

  if (loading) return <p className="text-muted">Loading seller applications…</p>;

  if (failed) {
    return (
      <div className="rounded-[18px] border-[1.5px] border-dashed border-border px-6 py-14 text-center">
        <h3 className="mb-2 text-xl font-extrabold">Could not load applications</h3>
        <p className="text-muted">Please start the server (`npm run dev:server`) and refresh.</p>
      </div>
    );
  }

  if (applications.length === 0) {
    return (
      <div className="rounded-[18px] border-[1.5px] border-dashed border-border px-6 py-14 text-center">
        <h3 className="mb-2 text-xl font-extrabold">No seller applications yet</h3>
        <p className="text-muted">When buyers apply to become sellers, they will appear here.</p>
      </div>
    );
  }

  return (
    <>
      {error && <p className="mb-4 text-sm font-semibold text-[#d92d20]">{error}</p>}
      <div className="overflow-hidden rounded-[18px] border border-border">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="border-b border-border text-left">
                <th className="px-4 py-3 text-xs font-bold uppercase tracking-wide text-muted">Applicant</th>
                <th className="px-4 py-3 text-xs font-bold uppercase tracking-wide text-muted">Phone</th>
                <th className="px-4 py-3 text-xs font-bold uppercase tracking-wide text-muted">Current role</th>
                <th className="px-4 py-3 text-xs font-bold uppercase tracking-wide text-muted">Applied</th>
                <th className="px-4 py-3 text-xs font-bold uppercase tracking-wide text-muted">Status</th>
                <th className="px-4 py-3 text-right text-xs font-bold uppercase tracking-wide text-muted">Actions</th>
              </tr>
            </thead>
            <tbody>
              {applications.map((application) => {
                const busy = busyId === String(application._id);
                return (
                  <tr key={application._id} className="border-b border-border last:border-b-0">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        {application.applicantImage ? (
                          <img src={application.applicantImage} alt="" className="h-10 w-10 flex-none rounded-full object-cover" />
                        ) : (
                          <span className="grid h-10 w-10 flex-none place-items-center rounded-full bg-primary text-sm font-extrabold text-white">
                            {getInitials(application.applicantName || application.email || "User")}
                          </span>
                        )}
                        <div className="min-w-0">
                          <b className="block truncate">{application.applicantName || "Unnamed user"}</b>
                          <span className="block truncate text-muted">{application.email}</span>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 font-semibold">{application.phone}</td>
                    <td className="px-4 py-3 font-semibold capitalize text-muted">{application.applicantRole}</td>
                    <td className="px-4 py-3 font-semibold text-muted">
                      {application.createdAt ? new Date(application.createdAt).toLocaleDateString() : "—"}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-block rounded-full px-2.5 py-[3px] text-xs font-extrabold capitalize ${statusClass(application.status)}`}>
                        {application.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {application.status === "pending" ? (
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => handleReview(application, "approved")}
                            className="inline-flex items-center gap-1.5 rounded-[10px] bg-primary px-[14px] py-2 text-sm font-bold text-white hover:bg-primary-dark disabled:opacity-50"
                          >
                            <Check className="h-4 w-4" /> {busy ? "Working…" : "Approve"}
                          </button>
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => handleReview(application, "rejected")}
                            className="inline-flex items-center gap-1.5 rounded-[10px] bg-coral px-[14px] py-2 text-sm font-bold text-white hover:brightness-105 disabled:opacity-50"
                          >
                            <X className="h-4 w-4" /> Reject
                          </button>
                        </div>
                      ) : (
                        <span className="text-muted">Reviewed</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
