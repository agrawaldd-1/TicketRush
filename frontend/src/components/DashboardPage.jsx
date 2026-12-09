import React, { useState } from "react";
import {
  IndianRupee,
  Ticket,
  Users,
  Clock,
  Plus,
  TrendingUp,
  X,
  CheckCircle2,
} from "lucide-react";
import { ANALYTICS_REVENUE_SERIES, CITIES, formatINR } from "../data/mockData";

export default function DashboardPage({
  events,
  recentBookings,
  tickets,
  heldSeats,
  onCreateEvent,
}) {
  const [timeframe, setTimeframe] = useState("7D");
  const [hoveredIdx, setHoveredIdx] = useState(null);
  const [showCreateModal, setShowCreateModal] = useState(false);

  const [newTitle, setNewTitle] = useState("");
  const [newCategory, setNewCategory] = useState("CONCERT");
  const [newCity, setNewCity] = useState("Mumbai");
  const [newVenue, setNewVenue] = useState("");
  const [newPrice, setNewPrice] = useState("799");

  const series = ANALYTICS_REVENUE_SERIES[timeframe];
  const maxRevenue = Math.max(...series.map((d) => d.revenue));

  const confirmedRevenue =
    recentBookings
      .filter((b) => b.status === "CONFIRMED")
      .reduce((s, b) => s + b.amount, 0) + 1951000;

  const totalTicketsSold =
    tickets
      .filter((t) => t.status !== "CANCELLED")
      .reduce(
        (sum, t) =>
          sum + t.seats.reduce((acc, s) => acc + (s.quantity || 1), 0),
        0
      ) + 2468;

  const activeHoldCount =
    heldSeats.reduce((sum, s) => sum + (s.quantity || 1), 0) +
    recentBookings.filter((b) => b.status === "LOCKED").length;

  const categoryBreakdown = [
    { label: "Concerts", pct: 38, color: "#7A5A44" },
    { label: "Movies", pct: 29, color: "#AF734A" },
    { label: "Sports", pct: 17, color: "#C7934E" },
    { label: "Theatre Plays", pct: 10, color: "#3B271D" },
    { label: "Comedy", pct: 6, color: "#C0A891" },
  ];

  const handlePublishEvent = (e) => {
    e.preventDefault();
    if (!newTitle.trim() || !newVenue.trim()) return;
    onCreateEvent({
      title: newTitle.trim(),
      category: newCategory,
      city: newCity,
      venue: newVenue.trim(),
      priceFrom: Number(newPrice) || 599,
    });
    setNewTitle("");
    setNewVenue("");
    setShowCreateModal(false);
  };

  const inputClass =
    "w-full rounded-xl border border-tr-tan bg-tr-white px-3.5 py-2.5 text-sm text-tr-brown outline-none transition focus:border-tr-ochre focus:ring-2 focus:ring-tr-ochre/20";

  return (
    <div className="mx-auto w-full max-w-[1280px] px-4 sm:px-6">
      {/* Header */}
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="mb-2 inline-flex rounded-full bg-tr-ochre px-2.5 py-1 text-[11px] font-bold text-tr-white">
            Organizer Analytics
          </span>
          <h1 className="font-display m-0 text-3xl font-bold text-tr-brown">
            Box Office &amp; Operations Dashboard
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex items-center gap-0.5 rounded-xl border border-tr-tan bg-tr-moonrise p-1">
            <button
              type="button"
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                timeframe === "7D"
                  ? "bg-tr-brown text-tr-white"
                  : "text-tr-espresso hover:text-tr-brown"
              }`}
              onClick={() => setTimeframe("7D")}
            >
              7 Days
            </button>
            <button
              type="button"
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                timeframe === "30D"
                  ? "bg-tr-brown text-tr-white"
                  : "text-tr-espresso hover:text-tr-brown"
              }`}
              onClick={() => setTimeframe("30D")}
            >
              30 Days
            </button>
          </div>

          <button
            type="button"
            className="inline-flex items-center gap-2 rounded-xl bg-tr-chestnut px-4 py-2.5 text-sm font-bold text-tr-white shadow-sm transition hover:bg-tr-ochre"
            onClick={() => setShowCreateModal(true)}
          >
            <Plus size={16} />
            Publish Event
          </button>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-[18px] border border-tr-tan bg-tr-moonrise p-5 shadow-tr-card">
          <div className="mb-2 flex justify-between">
            <span className="text-xs font-semibold text-tr-espresso">Gross Revenue</span>
            <IndianRupee size={17} className="text-tr-ochre" />
          </div>
          <div className="text-2xl font-extrabold text-tr-brown">{formatINR(confirmedRevenue)}</div>
          <div className="mt-1.5 inline-flex items-center gap-1 text-xs font-bold text-tr-ochre">
            <TrendingUp size={13} /> +18.4% vs last period
          </div>
        </div>

        <div className="rounded-[18px] border border-tr-tan bg-tr-moonrise p-5 shadow-tr-card">
          <div className="mb-2 flex justify-between">
            <span className="text-xs font-semibold text-tr-espresso">Tickets Issued</span>
            <Ticket size={17} className="text-tr-chestnut" />
          </div>
          <div className="text-2xl font-extrabold text-tr-brown">
            {totalTicketsSold.toLocaleString("en-IN")}
          </div>
          <div className="mt-1.5 text-xs text-tr-espresso">Across {events.length} active events</div>
        </div>

        <div className="rounded-[18px] border border-tr-tan bg-tr-moonrise p-5 shadow-tr-card">
          <div className="mb-2 flex justify-between">
            <span className="text-xs font-semibold text-tr-espresso">Avg. Show Occupancy</span>
            <Users size={17} className="text-tr-brown" />
          </div>
          <div className="text-2xl font-extrabold text-tr-brown">84.2%</div>
          <div className="mt-1.5 text-xs font-bold text-tr-ochre">
            Peak: Weekend Evening Shows
          </div>
        </div>

        <div className="rounded-[18px] border border-tr-sand bg-tr-sand/15 p-5 shadow-tr-card">
          <div className="mb-2 flex justify-between">
            <span className="text-xs font-bold text-tr-amber-ink">Live Seat Holds</span>
            <Clock size={17} className="text-tr-sand" />
          </div>
          <div className="text-2xl font-extrabold text-tr-brown">{activeHoldCount}</div>
          <div className="mt-1.5 text-xs font-semibold text-tr-amber-ink">
            10-min Redis lock window active
          </div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="mb-6 grid grid-cols-1 gap-6 lg:grid-cols-[1.35fr_1fr]">
        {/* Revenue Bar Chart */}
        <div className="rounded-[20px] border border-tr-tan bg-tr-surface p-5 shadow-tr-card">
          <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display m-0 text-xl font-bold text-tr-brown">
                Revenue &amp; Ticket Velocity
              </h2>
              <p className="mt-0.5 text-xs text-tr-espresso">
                Hover any bar to inspect gross box office &amp; ticket count
              </p>
            </div>
            {hoveredIdx !== null && series[hoveredIdx] && (
              <span className="rounded-full bg-tr-ochre px-2.5 py-1 text-xs font-bold text-tr-white">
                {series[hoveredIdx].label}: {formatINR(series[hoveredIdx].revenue)} •{" "}
                {series[hoveredIdx].tickets} tix
              </span>
            )}
          </div>

          <div className="flex h-[210px] items-end gap-3.5 border-b border-tr-tan px-2 pt-4 pb-1.5">
            {series.map((bar, idx) => {
              const heightPct = Math.round((bar.revenue / maxRevenue) * 100);
              const isHovered = hoveredIdx === idx;
              const barGradient = isHovered
                ? "linear-gradient(180deg, #AF734A, #7A5A44)"
                : idx === series.length - 1
                ? "linear-gradient(180deg, #C7934E, #AF734A)"
                : "linear-gradient(180deg, #7A5A44, #3B271D)";

              return (
                <div
                  key={bar.label}
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onMouseLeave={() => setHoveredIdx(null)}
                  className="flex h-full flex-1 cursor-pointer flex-col items-center justify-end"
                >
                  <div
                    className={`font-mono mb-1.5 text-[11px] font-bold ${
                      isHovered ? "text-tr-ochre" : "text-tr-espresso"
                    }`}
                  >
                    {Math.round(bar.revenue / 1000)}k
                  </div>
                  <div
                    className="w-full max-w-[48px] rounded-t-lg rounded-b transition-all"
                    style={{
                      height: `${Math.max(14, heightPct * 0.78)}%`,
                      background: barGradient,
                      boxShadow: isHovered ? "0 8px 18px rgba(175, 115, 74, 0.35)" : "none",
                    }}
                  />
                  <div className="mt-2 text-xs font-bold text-tr-brown">{bar.label}</div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Category Revenue Share */}
        <div className="rounded-[20px] border border-tr-tan bg-tr-moonrise p-5 shadow-tr-card">
          <h2 className="font-display mb-1 text-xl font-bold text-tr-brown">
            Category Revenue Share
          </h2>
          <p className="mb-4 text-xs text-tr-espresso">
            Distribution across live entertainment verticals
          </p>

          <div className="flex flex-col gap-3.5">
            {categoryBreakdown.map((cat) => (
              <div key={cat.label}>
                <div className="mb-1 flex justify-between text-xs font-bold text-tr-brown">
                  <span>{cat.label}</span>
                  <span>{cat.pct}%</span>
                </div>
                <div className="h-2.5 overflow-hidden rounded-full border border-tr-tan/45 bg-tr-white">
                  <div
                    className="h-full rounded-full"
                    style={{ width: `${cat.pct}%`, backgroundColor: cat.color }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Bookings Table */}
      <div className="rounded-[20px] border border-tr-tan bg-tr-moonrise p-5 shadow-tr-card">
        <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2.5">
          <h2 className="font-display m-0 text-xl font-bold text-tr-brown">
            Recent Bookings &amp; Live Seat Locks
          </h2>
          <span className="text-xs font-semibold text-tr-espresso">
            Real-time sync with Checkout
          </span>
        </div>

        <div className="w-full overflow-x-auto">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="border-b border-tr-tan text-left text-xs font-bold tracking-wider text-tr-espresso uppercase">
                <th className="px-3.5 py-3">Booking Code</th>
                <th className="px-3.5 py-3">Customer</th>
                <th className="px-3.5 py-3">Event</th>
                <th className="px-3.5 py-3">Seats</th>
                <th className="px-3.5 py-3">Amount</th>
                <th className="px-3.5 py-3">Status</th>
                <th className="px-3.5 py-3">Activity</th>
              </tr>
            </thead>
            <tbody>
              {recentBookings.map((row) => {
                const badgeClass =
                  row.status === "CONFIRMED"
                    ? "bg-tr-ochre text-tr-white"
                    : row.status === "LOCKED"
                    ? "border border-tr-sand bg-tr-sand/20 text-tr-amber-ink"
                    : "border border-tr-tan bg-tr-tan/30 text-tr-espresso";

                return (
                  <tr key={row.bookingCode} className="border-b border-tr-tan/40 text-tr-brown">
                    <td className="font-mono px-3.5 py-3 font-bold">{row.bookingCode}</td>
                    <td className="px-3.5 py-3 font-semibold">{row.customer}</td>
                    <td className="px-3.5 py-3">{row.eventTitle}</td>
                    <td className="px-3.5 py-3 text-tr-espresso">{row.seats}</td>
                    <td className="px-3.5 py-3 font-bold">{formatINR(row.amount)}</td>
                    <td className="px-3.5 py-3">
                      <span className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-bold ${badgeClass}`}>
                        {row.status}
                      </span>
                    </td>
                    <td className="px-3.5 py-3 text-xs text-tr-espresso">{row.timeAgo}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Publish New Event Modal */}
      {showCreateModal && (
        <div
          className="fixed inset-0 z-[55] grid place-items-center bg-tr-brown/55 p-5 backdrop-blur-xs"
          onClick={() => setShowCreateModal(false)}
        >
          <form
            className="w-full max-w-[520px] rounded-[22px] border border-tr-tan bg-tr-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
            onSubmit={handlePublishEvent}
          >
            <div className="mb-3.5 flex items-center justify-between">
              <h3 className="font-display m-0 text-xl font-bold text-tr-brown">
                Publish New Event
              </h3>
              <button
                type="button"
                className="grid h-8 w-8 place-items-center rounded-full border border-tr-tan bg-tr-moonrise text-tr-brown transition hover:border-tr-ochre hover:bg-tr-ochre hover:text-tr-white"
                onClick={() => setShowCreateModal(false)}
              >
                <X size={16} />
              </button>
            </div>

            <div className="mb-4 grid gap-3">
              <div>
                <label className="mb-1 block text-xs font-bold text-tr-brown">Event Title</label>
                <input
                  className={inputClass}
                  placeholder="e.g. Sunset Acoustic Sessions"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="mb-1 block text-xs font-bold text-tr-brown">Category</label>
                  <select
                    className={inputClass}
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                  >
                    <option value="CONCERT">Concert</option>
                    <option value="MOVIE">Movie</option>
                    <option value="COMEDY">Comedy</option>
                    <option value="SPORTS">Sports</option>
                    <option value="THEATRE">Theatre Play</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold text-tr-brown">City</label>
                  <select
                    className={inputClass}
                    value={newCity}
                    onChange={(e) => setNewCity(e.target.value)}
                  >
                    {CITIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-[1.4fr_1fr] gap-2.5">
                <div>
                  <label className="mb-1 block text-xs font-bold text-tr-brown">Venue Name</label>
                  <input
                    className={inputClass}
                    placeholder="e.g. Mehboob Studio, Bandra"
                    value={newVenue}
                    onChange={(e) => setNewVenue(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-tr-brown">
                    Starting Price (₹)
                  </label>
                  <input
                    type="number"
                    min="100"
                    className={inputClass}
                    value={newPrice}
                    onChange={(e) => setNewPrice(e.target.value)}
                    required
                  />
                </div>
              </div>
            </div>

            <div className="flex gap-2.5">
              <button
                type="submit"
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-tr-chestnut px-4 py-2.5 text-sm font-bold text-tr-white transition hover:bg-tr-ochre"
              >
                <CheckCircle2 size={16} />
                Publish to TicketRush
              </button>
              <button
                type="button"
                className="rounded-xl border border-tr-tan bg-tr-moonrise px-4 py-2.5 text-sm font-semibold text-tr-brown transition hover:border-tr-ochre"
                onClick={() => setShowCreateModal(false)}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
