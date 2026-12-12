import React, { useEffect, useState } from "react";
import { CreditCard, Loader2, Search } from "lucide-react";
import { getAllPaymentsForAdmin } from "../services/adminService.js";
import { formatINR } from "../utils/formatters.js";

const PAYMENT_STATUSES = [
  "ALL",
  "CAPTURED",
  "AUTHORIZED",
  "CREATED",
  "FAILED",
  "REFUNDED",
];

export default function AdminPaymentsPage() {
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [searchInput, setSearchInput] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");

  const [payments, setPayments] = useState([]);
  const [summary, setSummary] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const params = {};
    if (statusFilter !== "ALL") params.status = statusFilter;
    if (appliedSearch.trim()) params.search = appliedSearch.trim();

    getAllPaymentsForAdmin(params)
      .then((res) => {
        if (!active) return;
        setPayments(res.payments || []);
        setSummary(res.summary || {});
        setError("");
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setError(err.response?.data?.message || "Failed to load payments.");
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [statusFilter, appliedSearch]);

  const handleSearch = (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setAppliedSearch(searchInput);
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
      <div className="rounded-2xl border border-[#C0A891]/60 bg-[#EFE0BB]/55 p-6">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#AF734A]/15 px-3 py-1 text-xs font-semibold tracking-wide text-[#AF734A] uppercase">
          <CreditCard className="h-3.5 w-3.5" />
          Razorpay Gateway &amp; Webhook Audit
        </span>
        <h1 className="mt-2 font-serif text-2xl font-bold text-[#3B271D] sm:text-3xl">
          Monitor Platform Payments
        </h1>
        <p className="mt-1 text-sm text-[#7A5A44]">
          Track Razorpay order IDs, captured settlements, webhook event logs, failed transactions, and refunds.
        </p>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-4">
          <div className="rounded-xl border border-[#C0A891]/60 bg-[#FFFAF1] p-4">
            <p className="text-xs font-semibold text-[#7A5A44] uppercase">Total Attempts</p>
            <p className="mt-1 font-mono text-xl font-bold text-[#3B271D]">
              {summary.totalPayments || 0}
            </p>
          </div>
          <div className="rounded-xl border border-[#AF734A]/40 bg-[#FFFAF1] p-4">
            <p className="text-xs font-semibold text-[#AF734A] uppercase">Captured Volume</p>
            <p className="mt-1 font-mono text-xl font-bold text-[#AF734A]">
              {formatINR(summary.capturedAmount || 0)}
            </p>
          </div>
          <div className="rounded-xl border border-[#C0A891]/60 bg-[#FFFAF1] p-4">
            <p className="text-xs font-semibold text-[#7A5A44] uppercase">Failed Payments</p>
            <p className="mt-1 font-mono text-xl font-bold text-[#3B271D]">
              {summary.failedCount || 0}
            </p>
          </div>
          <div className="rounded-xl border border-[#C0A891]/60 bg-[#FFFAF1] p-4">
            <p className="text-xs font-semibold text-[#7A5A44] uppercase">Refunded Total</p>
            <p className="mt-1 font-mono text-xl font-bold text-[#3B271D]">
              {formatINR(summary.refundedAmount || 0)}
            </p>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 rounded-2xl border border-[#C0A891]/60 bg-[#FFFAF1] p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {PAYMENT_STATUSES.map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => {
                if (st === statusFilter) return;
                setLoading(true);
                setStatusFilter(st);
              }}
              className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                statusFilter === st
                  ? "bg-[#3B271D] text-[#FFFAF1]"
                  : "bg-[#EFE0BB]/60 text-[#3B271D] hover:bg-[#EFE0BB]"
              }`}
            >
              {st === "ALL" ? "All Payments" : st}
            </button>
          ))}
        </div>

        <form onSubmit={handleSearch} className="flex gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#7A5A44]" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Order / Payment ID..."
              className="rounded-xl border border-[#C0A891] bg-[#FFFAF1] py-2 pr-3 pl-9 text-sm text-[#3B271D] placeholder:text-[#C0A891] focus:border-[#AF734A] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="rounded-xl bg-[#7A5A44] px-4 py-2 text-sm font-semibold text-[#FFFAF1] transition hover:bg-[#AF734A]"
          >
            Find
          </button>
        </form>
      </div>

      {error && (
        <div className="rounded-xl border border-[#C7934E] bg-[#C7934E]/15 px-4 py-3 text-sm font-medium text-[#3B271D]">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex min-h-[240px] items-center justify-center rounded-2xl border border-[#C0A891]/60 bg-[#FFFAF1]">
          <div className="flex items-center gap-2 text-sm font-medium text-[#7A5A44]">
            <Loader2 className="h-5 w-5 animate-spin text-[#AF734A]" />
            Loading payment records...
          </div>
        </div>
      ) : payments.length === 0 ? (
        <div className="rounded-2xl border border-[#C0A891]/60 bg-[#FFFAF1] px-6 py-12 text-center">
          <p className="text-sm font-semibold text-[#3B271D]">
            No payment transactions recorded yet.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-[#C0A891]/60 bg-[#FFFAF1]">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#C0A891]/50 bg-[#EFE0BB]/35 text-xs font-semibold tracking-wider text-[#7A5A44] uppercase">
                  <th className="px-5 py-3.5">Razorpay IDs</th>
                  <th className="px-5 py-3.5">User &amp; Booking</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5">Webhooks / Notes</th>
                  <th className="px-5 py-3.5 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#C0A891]/40">
                {payments.map((pmt) => (
                  <tr key={pmt._id} className="hover:bg-[#EFE0BB]/20">
                    <td className="px-5 py-4 font-mono text-xs text-[#3B271D]">
                      <p className="font-bold">{pmt.razorpayOrderId}</p>
                      <p className="text-[#7A5A44]">
                        {pmt.razorpayPaymentId || "No paymentId yet"}
                      </p>
                    </td>
                    <td className="px-5 py-4">
                      <p className="font-semibold text-[#3B271D]">
                        {pmt.userId?.name || "Unknown"}
                      </p>
                      <p className="font-mono text-xs text-[#7A5A44]">
                        {pmt.bookingId?.bookingCode || "—"}
                      </p>
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          pmt.status === "CAPTURED"
                            ? "bg-[#3B271D] text-[#FFFAF1]"
                            : pmt.status === "FAILED"
                            ? "bg-[#C7934E]/30 text-[#3B271D]"
                            : "bg-[#EFE0BB] text-[#3B271D]"
                        }`}
                      >
                        {pmt.status}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-xs text-[#7A5A44]">
                      <p>{(pmt.webhookEventIds || []).length} webhook events</p>
                      {pmt.failureReason && (
                        <p className="text-[#AF734A]">{pmt.failureReason}</p>
                      )}
                    </td>
                    <td className="px-5 py-4 text-right font-mono font-bold text-[#3B271D]">
                      {formatINR(pmt.amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
