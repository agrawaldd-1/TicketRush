import React, { useEffect, useState } from "react";
import {
  Activity,
  CalendarDays,
  Clapperboard,
  Loader2,
  MapPin,
  Search,
} from "lucide-react";
import { getCityAndTheaterAnalytics } from "../services/adminService.js";

export default function AdminActivityPage() {
  const [cityInput, setCityInput] = useState("");
  const [appliedCity, setAppliedCity] = useState("");
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const params = {};
    if (appliedCity.trim()) {
      params.city = appliedCity.trim();
    }

    getCityAndTheaterAnalytics(params)
      .then((res) => {
        if (!active) return;
        setReport(res);
        setError("");
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setError(err.response?.data?.message || "Failed to load activity analytics.");
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [appliedCity]);

  const handleFilterSubmit = (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setAppliedCity(cityInput);
  };

  const handleClear = () => {
    setCityInput("");
    setLoading(true);
    setError("");
    setAppliedCity("");
  };

  const cityEvents = report?.cityEventsReport || [];
  const movieCounts = report?.moviePlayCountPerTheater || [];

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#C0A891]/60 bg-[#EFE0BB]/55 p-6 sm:flex-row sm:items-center">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#AF734A]/15 px-3 py-1 text-xs font-semibold tracking-wide text-[#AF734A] uppercase">
            <Activity className="h-3.5 w-3.5" />
            Monthly City &amp; Theater Operations
          </span>
          <h1 className="mt-2 font-serif text-2xl font-bold text-[#3B271D] sm:text-3xl">
            City Events &amp; Movie Play Counts
          </h1>
          <p className="mt-1 text-sm text-[#7A5A44]">
            Current-month events running across cities and how many times each movie played per theater.
          </p>
        </div>

        {report?.monthRange?.start && report?.monthRange?.end && (
          <div className="inline-flex items-center gap-2 rounded-xl border border-[#C0A891]/60 bg-[#FFFAF1] px-4 py-2 text-xs font-semibold text-[#3B271D]">
            <CalendarDays className="h-4 w-4 text-[#AF734A]" />
            <span>
              {new Date(report.monthRange.start).toLocaleDateString("en-IN")} –{" "}
              {new Date(report.monthRange.end).toLocaleDateString("en-IN")}
            </span>
          </div>
        )}
      </div>

      {/* City Filter */}
      <form
        onSubmit={handleFilterSubmit}
        className="flex flex-col gap-3 rounded-2xl border border-[#C0A891]/60 bg-[#FFFAF1] p-4 sm:flex-row sm:items-center"
      >
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#7A5A44]" />
          <input
            type="text"
            value={cityInput}
            onChange={(e) => setCityInput(e.target.value)}
            placeholder="Filter analytics by city (e.g. Nagpur, Mumbai)..."
            className="w-full rounded-xl border border-[#C0A891] bg-[#FFFAF1] py-2 pr-3 pl-10 text-sm text-[#3B271D] placeholder:text-[#C0A891] focus:border-[#AF734A] focus:outline-none"
          />
        </div>
        <div className="flex gap-2">
          <button
            type="submit"
            className="rounded-xl bg-[#7A5A44] px-4 py-2 text-sm font-semibold text-[#FFFAF1] transition hover:bg-[#AF734A]"
          >
            Apply City
          </button>
          <button
            type="button"
            onClick={handleClear}
            className="rounded-xl border border-[#C0A891] px-4 py-2 text-sm font-semibold text-[#7A5A44] transition hover:bg-[#EFE0BB]/50"
          >
            All Cities
          </button>
        </div>
      </form>

      {error && (
        <div className="rounded-xl border border-[#C7934E] bg-[#C7934E]/15 px-4 py-3 text-sm font-medium text-[#3B271D]">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex min-h-[260px] items-center justify-center rounded-2xl border border-[#C0A891]/60 bg-[#FFFAF1]">
          <div className="flex items-center gap-2 text-sm font-medium text-[#7A5A44]">
            <Loader2 className="h-5 w-5 animate-spin text-[#AF734A]" />
            Loading monthly analytics...
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* City-wise Events Report */}
          <section className="rounded-2xl border border-[#C0A891]/60 bg-[#FFFAF1] p-6">
            <div className="flex items-center justify-between border-b border-[#C0A891]/50 pb-4">
              <div className="flex items-center gap-2">
                <MapPin className="h-5 w-5 text-[#AF734A]" />
                <h2 className="font-serif text-lg font-bold text-[#3B271D]">
                  City-Wise Events Report
                </h2>
              </div>
              <span className="rounded-full bg-[#EFE0BB] px-3 py-1 text-xs font-semibold text-[#3B271D]">
                {cityEvents.length} {cityEvents.length === 1 ? "City" : "Cities"}
              </span>
            </div>

            {cityEvents.length === 0 ? (
              <p className="py-10 text-center text-sm text-[#7A5A44]">
                No scheduled events found for this month.
              </p>
            ) : (
              <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
                {cityEvents.map((cityItem) => (
                  <div
                    key={cityItem.city}
                    className="rounded-xl border border-[#C0A891]/50 bg-[#EFE0BB]/35 p-4"
                  >
                    <div className="flex items-center justify-between border-b border-[#C0A891]/40 pb-2.5">
                      <h3 className="font-serif text-base font-bold text-[#3B271D]">
                        {cityItem.city}
                      </h3>
                      <div className="flex gap-2 text-xs font-semibold">
                        <span className="rounded-lg bg-[#FFFAF1] px-2.5 py-1 text-[#3B271D]">
                          {cityItem.totalShows} shows
                        </span>
                        <span className="rounded-lg bg-[#AF734A]/15 px-2.5 py-1 text-[#AF734A]">
                          {cityItem.totalTicketsSold} tickets
                        </span>
                      </div>
                    </div>

                    <ul className="mt-3 space-y-2">
                      {(cityItem.events || []).map((ev) => (
                        <li
                          key={ev.eventId}
                          className="flex items-center justify-between rounded-lg bg-[#FFFAF1] px-3 py-2 text-xs"
                        >
                          <div>
                            <p className="font-semibold text-[#3B271D]">{ev.title}</p>
                            <p className="text-[#7A5A44]">{ev.category}</p>
                          </div>
                          <div className="text-right font-mono text-[#3B271D]">
                            <p>{ev.showCount} shows</p>
                            <p className="text-[#AF734A]">{ev.ticketsSold} sold</p>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Movie Play Count per Theater */}
          <section className="overflow-hidden rounded-2xl border border-[#C0A891]/60 bg-[#FFFAF1]">
            <div className="flex items-center justify-between border-b border-[#C0A891]/50 bg-[#EFE0BB]/45 px-6 py-4">
              <div className="flex items-center gap-2">
                <Clapperboard className="h-5 w-5 text-[#AF734A]" />
                <h2 className="font-serif text-lg font-bold text-[#3B271D]">
                  Movie Play Count per Theater
                </h2>
              </div>
              <span className="rounded-full bg-[#FFFAF1] px-3 py-1 text-xs font-semibold text-[#7A5A44]">
                {movieCounts.length} Entries
              </span>
            </div>

            {movieCounts.length === 0 ? (
              <p className="px-6 py-10 text-center text-sm text-[#7A5A44]">
                No movie screenings recorded in this month yet.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#C0A891]/50 bg-[#EFE0BB]/25 text-xs font-semibold tracking-wider text-[#7A5A44] uppercase">
                      <th className="px-6 py-3.5">Movie</th>
                      <th className="px-6 py-3.5">Theater</th>
                      <th className="px-6 py-3.5">City</th>
                      <th className="px-6 py-3.5 text-right">Play Count</th>
                      <th className="px-6 py-3.5 text-right">Tickets Sold</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#C0A891]/40">
                    {movieCounts.map((row) => (
                      <tr
                        key={`${row.eventId}-${row.venueId}`}
                        className="transition hover:bg-[#EFE0BB]/25"
                      >
                        <td className="px-6 py-4 font-semibold text-[#3B271D]">
                          {row.movieTitle}
                        </td>
                        <td className="px-6 py-4 text-[#7A5A44]">{row.theaterName}</td>
                        <td className="px-6 py-4">
                          <span className="rounded-lg bg-[#EFE0BB] px-2.5 py-1 text-xs font-semibold text-[#3B271D]">
                            {row.city}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right font-mono font-bold text-[#AF734A]">
                          {row.showCount}
                        </td>
                        <td className="px-6 py-4 text-right font-mono text-[#3B271D]">
                          {row.ticketsSold}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
