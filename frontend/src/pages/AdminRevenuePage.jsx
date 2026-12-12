import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  BadgeIndianRupee,
  BarChart3,
  Building2,
  CalendarRange,
  Loader2,
  RefreshCw,
  Ticket,
} from "lucide-react";
import { getRevenueStats } from "../services/adminService.js";
import { formatINR } from "../utils/formatters.js";

const PERIOD_OPTIONS = [
  { value: "monthly", label: "Monthly (1M)" },
  { value: "quarterly", label: "Quarterly (3M)" },
  { value: "half-yearly", label: "Half-Yearly (6M)" },
  { value: "yearly", label: "Yearly (12M)" },
];

export default function AdminRevenuePage() {
  const [period, setPeriod] = useState("monthly");
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshTick, setRefreshTick] = useState(0);

  useEffect(() => {
    let active = true;

    getRevenueStats(period)
      .then((res) => {
        if (!active) return;
        setStats(res);
        setError("");
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setError(err.response?.data?.message || "Failed to load revenue statistics.");
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [period, refreshTick]);

  const handlePeriodChange = (nextPeriod) => {
    if (nextPeriod === period) return;
    setLoading(true);
    setError("");
    setPeriod(nextPeriod);
  };

  const handleRefresh = () => {
    setLoading(true);
    setError("");
    setRefreshTick((t) => t + 1);
  };

  const summary = stats?.summary || {};
  const breakdown = stats?.categoryBreakdown || [];
  const commissionPct = Math.round((summary.platformCommissionRate ?? 0.1) * 100);

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#C0A891]/60 bg-[#EFE0BB]/55 p-6 sm:flex-row sm:items-center">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#AF734A]/15 px-3 py-1 text-xs font-semibold tracking-wide text-[#AF734A] uppercase">
            <BadgeIndianRupee className="h-3.5 w-3.5" />
            Admin Financial Ledger
          </span>
          <h1 className="mt-2 font-serif text-2xl font-bold text-[#3B271D] sm:text-3xl">
            Platform Revenue &amp; Commission
          </h1>
          <p className="mt-1 text-sm text-[#7A5A44]">
            GMV, {commissionPct}% platform commission, organizer net payouts, and category-wise breakdown from confirmed bookings.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            to="/admin/venues"
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#C0A891] bg-[#FFFAF1] px-3.5 py-2 text-xs font-semibold text-[#3B271D] transition hover:bg-[#EFE0BB]"
          >
            <Building2 className="h-3.5 w-3.5 text-[#AF734A]" />
            Manage Venues
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
          <button
            type="button"
            onClick={handleRefresh}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#7A5A44] px-3.5 py-2 text-xs font-semibold text-[#FFFAF1] transition hover:bg-[#AF734A] disabled:opacity-60"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </button>
        </div>
      </div>

      {/* Period Filter Tabs */}
      <div className="flex flex-col justify-between gap-3 rounded-2xl border border-[#C0A891]/60 bg-[#FFFAF1] p-4 sm:flex-row sm:items-center">
        <div className="flex flex-wrap items-center gap-2">
          {PERIOD_OPTIONS.map((opt) => {
            const isSelected = period === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => handlePeriodChange(opt.value)}
                className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
                  isSelected
                    ? "bg-[#3B271D] text-[#FFFAF1] shadow-sm"
                    : "bg-[#EFE0BB]/60 text-[#3B271D] hover:bg-[#EFE0BB]"
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        {stats?.fromDate && stats?.toDate && (
          <div className="inline-flex items-center gap-2 text-xs font-medium text-[#7A5A44]">
            <CalendarRange className="h-4 w-4 text-[#AF734A]" />
            <span>
              {new Date(stats.fromDate).toLocaleDateString("en-IN")} –{" "}
              {new Date(stats.toDate).toLocaleDateString("en-IN")}
            </span>
          </div>
        )}
      </div>

      {error && (
        <div className="rounded-xl border border-[#C7934E] bg-[#C7934E]/15 px-4 py-3 text-sm font-medium text-[#3B271D]">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex min-h-[240px] items-center justify-center rounded-2xl border border-[#C0A891]/60 bg-[#FFFAF1]">
          <div className="flex items-center gap-2.5 text-sm font-medium text-[#7A5A44]">
            <Loader2 className="h-5 w-5 animate-spin text-[#AF734A]" />
            Loading revenue aggregation...
          </div>
        </div>
      ) : (
        <>
          {/* Summary KPI Cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-[#C0A891]/60 bg-[#EFE0BB]/50 p-5">
              <p className="text-xs font-semibold tracking-wide text-[#7A5A44] uppercase">
                Overall Ticket Sales (GMV)
              </p>
              <p className="mt-2 font-mono text-2xl font-bold text-[#3B271D]">
                {formatINR(summary.overallGMV || 0)}
              </p>
              <p className="mt-1 text-xs text-[#7A5A44]">
                Confirmed gross booking value
              </p>
            </div>

            <div className="rounded-2xl border border-[#AF734A]/40 bg-[#FFFAF1] p-5 shadow-sm">
              <p className="text-xs font-semibold tracking-wide text-[#AF734A] uppercase">
                Platform Commission ({commissionPct}%)
              </p>
              <p className="mt-2 font-mono text-2xl font-bold text-[#AF734A]">
                {formatINR(summary.platformCommission || 0)}
              </p>
              <p className="mt-1 text-xs text-[#7A5A44]">
                TicketRush net platform fee
              </p>
            </div>

            <div className="rounded-2xl border border-[#C0A891]/60 bg-[#EFE0BB]/50 p-5">
              <p className="text-xs font-semibold tracking-wide text-[#7A5A44] uppercase">
                Organizer Net Payout
              </p>
              <p className="mt-2 font-mono text-2xl font-bold text-[#3B271D]">
                {formatINR(summary.organizerNetPayout || 0)}
              </p>
              <p className="mt-1 text-xs text-[#7A5A44]">
                Payable to theaters &amp; organizers
              </p>
            </div>

            <div className="rounded-2xl border border-[#C0A891]/60 bg-[#FFFAF1] p-5">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold tracking-wide text-[#7A5A44] uppercase">
                  Bookings &amp; Tickets
                </p>
                <Ticket className="h-4 w-4 text-[#C7934E]" />
              </div>
              <p className="mt-2 font-mono text-2xl font-bold text-[#3B271D]">
                {(summary.totalTicketsSold || 0).toLocaleString("en-IN")}
              </p>
              <p className="mt-1 text-xs text-[#7A5A44]">
                Across {(summary.totalBookings || 0).toLocaleString("en-IN")} confirmed orders
              </p>
            </div>
          </div>

          {/* Category-wise Breakdown */}
          <div className="overflow-hidden rounded-2xl border border-[#C0A891]/60 bg-[#FFFAF1]">
            <div className="flex items-center justify-between border-b border-[#C0A891]/50 bg-[#EFE0BB]/45 px-6 py-4">
              <div className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5 text-[#AF734A]" />
                <h2 className="font-serif text-lg font-bold text-[#3B271D]">
                  Category-Wise Revenue Breakdown
                </h2>
              </div>
              <span className="rounded-full bg-[#FFFAF1] px-3 py-1 text-xs font-semibold text-[#7A5A44]">
                {breakdown.length} {breakdown.length === 1 ? "Category" : "Categories"}
              </span>
            </div>

            {breakdown.length === 0 ? (
              <div className="px-6 py-12 text-center">
                <p className="text-sm font-semibold text-[#3B271D]">
                  No confirmed bookings in this period yet.
                </p>
                <p className="mt-1 text-xs text-[#7A5A44]">
                  Switch the time filter or check back once bookings are confirmed.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#C0A891]/50 bg-[#EFE0BB]/25 text-xs font-semibold tracking-wider text-[#7A5A44] uppercase">
                      <th className="px-6 py-3.5">Category</th>
                      <th className="px-6 py-3.5 text-right">Bookings</th>
                      <th className="px-6 py-3.5 text-right">Tickets Sold</th>
                      <th className="px-6 py-3.5 text-right">Gross GMV</th>
                      <th className="px-6 py-3.5 text-right">Platform Cut</th>
                      <th className="px-6 py-3.5 text-right">Organizer Payout</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#C0A891]/40">
                    {breakdown.map((row) => (
                      <tr key={row.category} className="transition hover:bg-[#EFE0BB]/25">
                        <td className="px-6 py-4">
                          <span className="inline-flex items-center rounded-lg bg-[#AF734A]/15 px-2.5 py-1 text-xs font-bold text-[#3B271D]">
                            {row.category}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right font-mono text-[#3B271D]">
                          {row.bookingsCount}
                        </td>
                        <td className="px-6 py-4 text-right font-mono text-[#3B271D]">
                          {row.ticketsSold}
                        </td>
                        <td className="px-6 py-4 text-right font-mono font-semibold text-[#3B271D]">
                          {formatINR(row.gmv)}
                        </td>
                        <td className="px-6 py-4 text-right font-mono font-semibold text-[#AF734A]">
                          {formatINR(row.platformCommission)}
                        </td>
                        <td className="px-6 py-4 text-right font-mono text-[#7A5A44]">
                          {formatINR(row.organizerPayout)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
