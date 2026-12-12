import React, { useEffect, useState } from "react";
import { Loader2, Search, Ticket } from "lucide-react";
import { getAllBookingsForAdmin } from "../services/adminService.js";
import { formatINR } from "../utils/formatters.js";

const STATUS_TABS = ["ALL", "CONFIRMED", "PENDING", "FAILED", "CANCELLED"];

export default function AdminBookingsPage() {
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [searchInput, setSearchInput] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");

  const [bookings, setBookings] = useState([]);
  const [statusCounts, setStatusCounts] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const params = {};
    if (statusFilter !== "ALL") params.status = statusFilter;
    if (appliedSearch.trim()) params.search = appliedSearch.trim();

    getAllBookingsForAdmin(params)
      .then((res) => {
        if (!active) return;
        setBookings(res.bookings || []);
        setStatusCounts(res.statusCounts || {});
        setError("");
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setError(err.response?.data?.message || "Failed to load bookings.");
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
          <Ticket className="h-3.5 w-3.5" />
          Platform-Wide Bookings Ledger
        </span>
        <h1 className="mt-2 font-serif text-2xl font-bold text-[#3B271D] sm:text-3xl">
          Monitor All Ticket Bookings
        </h1>
        <p className="mt-1 text-sm text-[#7A5A44]">
          Inspect confirmed, pending-lock, failed, and cancelled bookings across every theater and event.
        </p>

        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {["CONFIRMED", "PENDING", "FAILED", "CANCELLED"].map((st) => (
            <div
              key={st}
              className="rounded-xl border border-[#C0A891]/60 bg-[#FFFAF1] px-4 py-3"
            >
              <p className="text-[11px] font-semibold text-[#7A5A44] uppercase">{st}</p>
              <p className="mt-1 font-mono text-lg font-bold text-[#3B271D]">
                {statusCounts[st]?.count || 0}
              </p>
              <p className="font-mono text-xs text-[#AF734A]">
                {formatINR(statusCounts[st]?.amount || 0)}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 rounded-2xl border border-[#C0A891]/60 bg-[#FFFAF1] p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {STATUS_TABS.map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => {
                if (tab === statusFilter) return;
                setLoading(true);
                setStatusFilter(tab);
              }}
              className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                statusFilter === tab
                  ? "bg-[#3B271D] text-[#FFFAF1]"
                  : "bg-[#EFE0BB]/60 text-[#3B271D] hover:bg-[#EFE0BB]"
              }`}
            >
              {tab === "ALL" ? "All Bookings" : tab}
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
              placeholder="Booking code..."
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
            Loading bookings...
          </div>
        </div>
      ) : bookings.length === 0 ? (
        <div className="rounded-2xl border border-[#C0A891]/60 bg-[#FFFAF1] px-6 py-12 text-center">
          <p className="text-sm font-semibold text-[#3B271D]">
            No bookings match this filter yet.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-[#C0A891]/60 bg-[#FFFAF1]">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#C0A891]/50 bg-[#EFE0BB]/35 text-xs font-semibold tracking-wider text-[#7A5A44] uppercase">
                  <th className="px-5 py-3.5">Booking Code</th>
                  <th className="px-5 py-3.5">Customer</th>
                  <th className="px-5 py-3.5">Event &amp; Venue</th>
                  <th className="px-5 py-3.5">Seats / Tier</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#C0A891]/40">
                {bookings.map((bk) => (
                  <tr key={bk._id} className="hover:bg-[#EFE0BB]/20">
                    <td className="px-5 py-4 font-mono text-xs font-bold text-[#3B271D]">
                      {bk.bookingCode}
                      <p className="mt-0.5 font-sans font-normal text-[#7A5A44]">
                        {bk.createdAt
                          ? new Date(bk.createdAt).toLocaleString("en-IN")
                          : ""}
                      </p>
                    </td>
                    <td className="px-5 py-4">
                      <p className="font-semibold text-[#3B271D]">
                        {bk.userId?.name || "Unknown"}
                      </p>
                      <p className="text-xs text-[#7A5A44]">{bk.userId?.email}</p>
                    </td>
                    <td className="px-5 py-4">
                      <p className="font-semibold text-[#3B271D]">
                        {bk.showId?.eventId?.title || "Show"}
                      </p>
                      <p className="text-xs text-[#7A5A44]">
                        {bk.showId?.venueId?.name
                          ? `${bk.showId.venueId.name} (${bk.showId.venueId.city})`
                          : "—"}
                      </p>
                    </td>
                    <td className="px-5 py-4 text-xs text-[#3B271D]">
                      {(bk.seats || []).map((s, idx) => (
                        <span
                          key={`${bk._id}-${idx}`}
                          className="mr-1 inline-block rounded bg-[#EFE0BB] px-2 py-0.5 font-mono text-[11px]"
                        >
                          {s.seatNumber || s.tierName}
                        </span>
                      ))}
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          bk.status === "CONFIRMED"
                            ? "bg-[#3B271D] text-[#FFFAF1]"
                            : bk.status === "PENDING"
                            ? "bg-[#C7934E]/25 text-[#3B271D]"
                            : "bg-[#AF734A]/20 text-[#3B271D]"
                        }`}
                      >
                        {bk.status}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-right font-mono font-bold text-[#AF734A]">
                      {formatINR(bk.totalAmount)}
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
