import React, { useEffect, useState } from "react";
import {
  CheckCircle2,
  Clock,
  Film,
  Loader2,
  Search,
  XCircle,
} from "lucide-react";
import {
  getAllEventsForAdmin,
  updateEventApproval,
} from "../services/adminService.js";

const STATUS_TABS = ["ALL", "PENDING", "APPROVED", "REJECTED"];
const CATEGORIES = ["ALL", "MOVIE", "CONCERT", "COMEDY", "SPORTS", "THEATRE"];

export default function AdminEventsPage() {
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [searchInput, setSearchInput] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");

  const [events, setEvents] = useState([]);
  const [statusCounts, setStatusCounts] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busyId, setBusyId] = useState("");

  useEffect(() => {
    let active = true;
    const params = {};
    if (statusFilter !== "ALL") params.approvalStatus = statusFilter;
    if (categoryFilter !== "ALL") params.category = categoryFilter;
    if (appliedSearch.trim()) params.search = appliedSearch.trim();

    getAllEventsForAdmin(params)
      .then((res) => {
        if (!active) return;
        setEvents(res.events || []);
        setStatusCounts(res.statusCounts || {});
        setError("");
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setError(err.response?.data?.message || "Failed to load events.");
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [statusFilter, categoryFilter, appliedSearch]);

  const handleSearch = (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setAppliedSearch(searchInput);
  };

  const handleModerate = async (eventId, payload) => {
    setBusyId(eventId);
    setError("");
    setNotice("");
    try {
      const res = await updateEventApproval(eventId, payload);
      setEvents((prev) =>
        prev.map((ev) => (ev._id === eventId ? res.event : ev))
      );
      setNotice(res.message || "Event updated.");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update event.");
    } finally {
      setBusyId("");
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
      <div className="rounded-2xl border border-[#C0A891]/60 bg-[#EFE0BB]/55 p-6">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#AF734A]/15 px-3 py-1 text-xs font-semibold tracking-wide text-[#AF734A] uppercase">
          <Film className="h-3.5 w-3.5" />
          Event &amp; Movie Moderation Queue
        </span>
        <h1 className="mt-2 font-serif text-2xl font-bold text-[#3B271D] sm:text-3xl">
          Approve Events &amp; Listing Status
        </h1>
        <p className="mt-1 text-sm text-[#7A5A44]">
          Review movies, concerts, comedy, sports, and theatre listings submitted by management or organizers.
        </p>

        <div className="mt-4 flex flex-wrap gap-2">
          {["PENDING", "APPROVED", "REJECTED"].map((st) => (
            <span
              key={st}
              className="rounded-xl border border-[#C0A891]/60 bg-[#FFFAF1] px-3 py-1.5 text-xs font-semibold text-[#3B271D]"
            >
              {st}: <span className="font-mono text-[#AF734A]">{statusCounts[st] || 0}</span>
            </span>
          ))}
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 rounded-2xl border border-[#C0A891]/60 bg-[#FFFAF1] p-4">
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
              {tab === "ALL" ? "All Statuses" : tab}
            </button>
          ))}
        </div>

        <form onSubmit={handleSearch} className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#7A5A44]" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search movie or event title..."
              className="w-full rounded-xl border border-[#C0A891] bg-[#FFFAF1] py-2 pr-3 pl-10 text-sm text-[#3B271D] placeholder:text-[#C0A891] focus:border-[#AF734A] focus:outline-none"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => {
              setLoading(true);
              setCategoryFilter(e.target.value);
            }}
            className="rounded-xl border border-[#C0A891] bg-[#FFFAF1] px-3 py-2 text-sm text-[#3B271D] focus:border-[#AF734A] focus:outline-none"
          >
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat === "ALL" ? "All Categories" : cat}
              </option>
            ))}
          </select>

          <button
            type="submit"
            className="rounded-xl bg-[#7A5A44] px-5 py-2 text-sm font-semibold text-[#FFFAF1] transition hover:bg-[#AF734A]"
          >
            Search
          </button>
        </form>
      </div>

      {notice && (
        <div className="rounded-xl border border-[#AF734A]/50 bg-[#EFE0BB]/60 px-4 py-3 text-sm font-medium text-[#3B271D]">
          {notice}
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-[#C7934E] bg-[#C7934E]/15 px-4 py-3 text-sm font-medium text-[#3B271D]">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex min-h-[240px] items-center justify-center rounded-2xl border border-[#C0A891]/60 bg-[#FFFAF1]">
          <div className="flex items-center gap-2 text-sm font-medium text-[#7A5A44]">
            <Loader2 className="h-5 w-5 animate-spin text-[#AF734A]" />
            Loading event listings...
          </div>
        </div>
      ) : events.length === 0 ? (
        <div className="rounded-2xl border border-[#C0A891]/60 bg-[#FFFAF1] px-6 py-12 text-center">
          <p className="text-sm font-semibold text-[#3B271D]">No events found.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {events.map((ev) => {
            const isBusy = busyId === ev._id;
            return (
              <div
                key={ev._id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-[#C0A891]/60 bg-[#FFFAF1] p-5"
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-lg bg-[#EFE0BB] px-2.5 py-1 text-xs font-bold text-[#3B271D]">
                      {ev.category}
                    </span>
                    <div className="flex items-center gap-2">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          ev.approvalStatus === "APPROVED"
                            ? "bg-[#3B271D] text-[#FFFAF1]"
                            : ev.approvalStatus === "PENDING"
                            ? "bg-[#C7934E]/25 text-[#3B271D]"
                            : "bg-[#AF734A]/20 text-[#3B271D]"
                        }`}
                      >
                        {ev.approvalStatus === "APPROVED" && (
                          <CheckCircle2 className="h-3 w-3 text-[#EFE0BB]" />
                        )}
                        {ev.approvalStatus === "PENDING" && (
                          <Clock className="h-3 w-3 text-[#C7934E]" />
                        )}
                        {ev.approvalStatus === "REJECTED" && (
                          <XCircle className="h-3 w-3 text-[#AF734A]" />
                        )}
                        {ev.approvalStatus}
                      </span>
                      <span className="rounded-full border border-[#C0A891] px-2.5 py-0.5 text-xs font-semibold text-[#7A5A44]">
                        {ev.isActive ? "Active" : "Inactive"}
                      </span>
                    </div>
                  </div>

                  <h3 className="font-serif text-lg font-bold text-[#3B271D]">
                    {ev.title}
                  </h3>
                  <p className="line-clamp-2 text-xs text-[#7A5A44]">
                    {ev.description}
                  </p>
                  <div className="flex flex-wrap gap-3 text-xs text-[#7A5A44]">
                    <span>{ev.durationMinutes} mins</span>
                    <span>
                      Release:{" "}
                      {ev.releaseDate
                        ? new Date(ev.releaseDate).toLocaleDateString("en-IN")
                        : "—"}
                    </span>
                    {ev.createdBy?.name && <span>By: {ev.createdBy.name}</span>}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 border-t border-[#C0A891]/40 pt-3">
                  <button
                    type="button"
                    disabled={isBusy || ev.approvalStatus === "APPROVED"}
                    onClick={() =>
                      handleModerate(ev._id, {
                        approvalStatus: "APPROVED",
                        isActive: true,
                      })
                    }
                    className="rounded-xl bg-[#7A5A44] px-3 py-1.5 text-xs font-semibold text-[#FFFAF1] transition hover:bg-[#AF734A] disabled:opacity-45"
                  >
                    Approve
                  </button>
                  <button
                    type="button"
                    disabled={isBusy || ev.approvalStatus === "REJECTED"}
                    onClick={() =>
                      handleModerate(ev._id, {
                        approvalStatus: "REJECTED",
                        isActive: false,
                      })
                    }
                    className="rounded-xl border border-[#C7934E] bg-[#C7934E]/15 px-3 py-1.5 text-xs font-semibold text-[#3B271D] transition hover:bg-[#C7934E]/30 disabled:opacity-45"
                  >
                    Reject
                  </button>
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() =>
                      handleModerate(ev._id, { isActive: !ev.isActive })
                    }
                    className="ml-auto rounded-xl border border-[#C0A891] px-3 py-1.5 text-xs font-semibold text-[#7A5A44] transition hover:bg-[#EFE0BB]/50 disabled:opacity-45"
                  >
                    {ev.isActive ? "Deactivate" : "Activate"}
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
