import React, { useEffect, useState } from "react";
import {
  Calendar,
  Clapperboard,
  Film,
  IndianRupee,
  Loader2,
  MapPin,
  Mic2,
  Ticket,
} from "lucide-react";
import api from "../services/api.js";
import { formatINR } from "../utils/formatters.js";

export default function RunningDashboardPage() {
  const [data, setData] = useState({
    summary: {
      runningMoviesCount: 0,
      scheduledReleasesCount: 0,
      eventsCount: 0,
    },
    movies: [],
    bookMovies: [],
    events: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const token = localStorage.getItem("token");
    api
      .get("/dashboard/running", {
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      })
      .then((res) => {
        if (!active) return;
        setData({
          summary: res.data.summary || {},
          movies: res.data.movies || [],
          bookMovies: res.data.bookMovies || [],
          events: res.data.events || [],
        });
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err?.response?.data?.message || "Failed to load dashboard data"
        );
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center text-sm text-[#7A5A44]">
        <Loader2 className="mr-2 h-5 w-5 animate-spin text-[#AF734A]" />
        Loading running movies & events...
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1280px] px-4 pt-8 sm:px-6 space-y-8">
      <div>
        <p className="text-xs font-bold uppercase tracking-widest text-[#AF734A]">
          Live Operations Dashboard
        </p>
        <h1 className="mt-1 font-serif text-3xl font-bold text-[#3B271D]">
          Currently Running Movies & Live Events
        </h1>
        <p className="mt-1 text-sm text-[#7A5A44]">
          Overview of all currently running movies, scheduled theater releases,
          and booked events across cities.
        </p>
      </div>

      {error && (
        <div className="rounded-xl bg-red-100 px-4 py-3 text-sm font-medium text-red-800">
          {error}
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-[#C0A891]/60 bg-[#EFE0BB]/45 p-5">
          <p className="text-xs font-semibold text-[#7A5A44]">
            Currently Running Movies
          </p>
          <p className="mt-2 font-serif text-3xl font-bold text-[#3B271D]">
            {data.summary.runningMoviesCount || 0}
          </p>
        </div>
        <div className="rounded-2xl border border-[#C0A891]/60 bg-[#EFE0BB]/45 p-5">
          <p className="text-xs font-semibold text-[#7A5A44]">
            Scheduled Movie Releases
          </p>
          <p className="mt-2 font-serif text-3xl font-bold text-[#3B271D]">
            {data.summary.scheduledReleasesCount || 0}
          </p>
        </div>
        <div className="rounded-2xl border border-[#C0A891]/60 bg-[#EFE0BB]/45 p-5">
          <p className="text-xs font-semibold text-[#7A5A44]">
            Active Booked Events
          </p>
          <p className="mt-2 font-serif text-3xl font-bold text-[#3B271D]">
            {data.summary.eventsCount || 0}
          </p>
        </div>
      </div>

      {/* Section 1: Currently Running Movies */}
      <section className="space-y-4">
        <h2 className="flex items-center gap-2 font-serif text-xl font-bold text-[#3B271D]">
          <Film className="h-5 w-5 text-[#AF734A]" /> Currently Running Movies
        </h2>
        {data.movies.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#C0A891] p-8 text-center text-sm text-[#7A5A44]">
            No currently running movies yet.
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {data.movies.map((m) => (
              <div key={m._id} className="group flex flex-col">
                <div className="relative overflow-hidden rounded-xl border border-[#C0A891]/60 bg-[#3B271D] shadow-sm">
                  <span className="absolute right-2 top-2 z-10 rounded bg-[#AF734A] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#FFFAF1]">
                    Running
                  </span>
                  {m.posterUrl ? (
                    <img
                      src={m.posterUrl}
                      alt={m.title}
                      className="aspect-[2/3] w-full object-cover transition duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex aspect-[2/3] w-full items-center justify-center bg-[#EFE0BB] text-[#7A5A44]">
                      <Film className="h-10 w-10" />
                    </div>
                  )}
                  <div className="flex items-center justify-between bg-black/95 px-3 py-1.5 text-[11px] font-semibold text-white">
                    <span>{(m.language || ["Hindi"]).join(", ")}</span>
                    <span>{m.durationMinutes}m</span>
                  </div>
                </div>
                <h3 className="mt-2.5 truncate text-sm font-bold text-[#3B271D]">
                  {m.title}
                </h3>
                <p className="mt-0.5 truncate text-xs text-[#7A5A44]">
                  {(m.genre || []).join("/") || "Movie"}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Section 2: Scheduled Movie Releases */}
      <section className="space-y-4">
        <h2 className="flex items-center gap-2 font-serif text-xl font-bold text-[#3B271D]">
          <Clapperboard className="h-5 w-5 text-[#AF734A]" /> Scheduled Movie
          Releases
        </h2>
        {data.bookMovies.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#C0A891] p-8 text-center text-sm text-[#7A5A44]">
            No scheduled movie releases yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {data.bookMovies.map((bm) => (
              <div
                key={bm._id}
                className="rounded-2xl border border-[#C0A891]/70 bg-white p-4 shadow-sm space-y-2"
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-serif text-base font-bold text-[#3B271D]">
                    {bm.movieTitle}{" "}
                    <span className="ml-1 rounded-full bg-[#EFE0BB] px-2 py-0.5 text-[10px] font-bold text-[#7A5A44]">
                      {bm.movieFormat || "2D"} · {bm.movieCategory}
                    </span>
                  </h3>
                  <span className="text-xs font-semibold text-[#7A5A44]">
                    <Calendar className="inline h-3.5 w-3.5 mr-1" />
                    {new Date(bm.bookDate).toLocaleDateString()}
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {(bm.theaters || []).map((t, i) => (
                    <span
                      key={i}
                      className="rounded-lg bg-[#FFFAF1] border border-[#C0A891]/50 px-2 py-0.5 text-[11px] font-semibold text-[#3B271D]"
                    >
                      {t.theaterName} ({t.city}): {formatINR(t.finalPrice)}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Section 3: All Booked Events */}
      <section className="space-y-4">
        <h2 className="flex items-center gap-2 font-serif text-xl font-bold text-[#3B271D]">
          <Mic2 className="h-5 w-5 text-[#AF734A]" /> Concerts, Standups &
          Events
        </h2>
        {data.events.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#C0A891] p-8 text-center text-sm text-[#7A5A44]">
            No events booked yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {data.events.map((ev) => (
              <div
                key={ev._id}
                className="rounded-2xl border border-[#C0A891]/70 bg-white p-4 shadow-sm space-y-2.5"
              >
                <div className="flex items-start gap-3">
                  {ev.posterUrl && (
                    <img
                      src={ev.posterUrl}
                      alt={ev.eventTitle}
                      className="h-14 w-11 rounded-lg object-cover border border-[#C0A891]"
                    />
                  )}
                  <div>
                    <h3 className="font-serif text-base font-bold text-[#3B271D]">
                      {ev.eventTitle}
                    </h3>
                    <span className="inline-block rounded-full bg-[#EFE0BB] px-2 py-0.5 text-[10px] font-bold text-[#7A5A44]">
                      {ev.eventType}
                    </span>
                  </div>
                </div>
                <p className="flex items-center gap-1 text-xs text-[#7A5A44] capitalize">
                  <MapPin className="h-3.5 w-3.5" /> {ev.venue}, {ev.city}
                </p>
                <div className="flex items-center justify-between text-xs font-bold text-[#3B271D] pt-1 border-t border-[#C0A891]/40">
                  <span>
                    <IndianRupee className="inline h-3.5 w-3.5" />
                    {formatINR(ev.eventPrice)}
                  </span>
                  <span>
                    <Ticket className="inline h-3.5 w-3.5 mr-1" />
                    {ev.totalTickets} tickets
                  </span>
                  <span>{new Date(ev.eventDate).toLocaleDateString()}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
