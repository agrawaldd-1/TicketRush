import React, { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Calendar,
  Clock,
  Film,
  Loader2,
  MapPin,
  Play,
  X,
} from "lucide-react";
import api from "../services/api.js";
import { formatINR } from "../utils/formatters.js";

export default function MovieDetailsDashboardPage({
  selectedCity = "",
  onOpenCityModal,
}) {
  const { movieId } = useParams();
  const [movie, setMovie] = useState(null);
  const [schedules, setSchedules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [viewMode, setViewMode] = useState("details"); // "details" | "showtimes"
  const [showTrailerModal, setShowTrailerModal] = useState(false);
  const [showFormatModal, setShowFormatModal] = useState(false);

  const [selectedLanguage, setSelectedLanguage] = useState("");
  const [selectedFormat, setSelectedFormat] = useState("");
  const [selectedDateKey, setSelectedDateKey] = useState("");
  const [selectedCityFilter, setSelectedCityFilter] = useState("ALL");

  useEffect(() => {
    let active = true;
    setLoading(true);
    const params = selectedCity ? { city: selectedCity } : {};
    api
      .get(`/public/movies/${movieId}`, { params })
      .then((res) => {
        if (!active) return;
        const mv = res.data.movie || null;
        const sch = res.data.schedules || [];
        setMovie(mv);
        setSchedules(sch);

        const langs = mv?.language?.length ? mv.language : ["Hindi"];
        setSelectedLanguage(langs[0]);

        const fmts = [
          ...new Set(sch.map((s) => s.movieFormat || "2D")),
        ];
        setSelectedFormat(fmts[0] || "2D");

        if (sch.length > 0) {
          setSelectedDateKey(new Date(sch[0].bookDate).toISOString().slice(0, 10));
        }
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setError(err?.response?.data?.message || "Failed to load movie details");
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [movieId, selectedCity]);

  const availableLanguages = useMemo(() => {
    return movie?.language?.length ? movie.language : ["Hindi"];
  }, [movie]);

  const availableFormats = useMemo(() => {
    const fmts = [...new Set(schedules.map((s) => s.movieFormat || "2D"))];
    return fmts.length > 0 ? fmts : ["2D"];
  }, [schedules]);

  const dateOptions = useMemo(() => {
    const filtered = schedules.filter(
      (s) => !selectedFormat || (s.movieFormat || "2D") === selectedFormat
    );
    const map = new Map();
    for (const s of filtered) {
      const key = new Date(s.bookDate).toISOString().slice(0, 10);
      if (!map.has(key)) {
        map.set(key, new Date(s.bookDate));
      }
    }
    return [...map.entries()].sort((a, b) => a[0].localeCompare(b[0]));
  }, [schedules, selectedFormat]);

  const cityOptions = useMemo(() => {
    const set = new Set();
    for (const s of schedules) {
      for (const t of s.theaters || []) {
        if (t.city) set.add(t.city.toLowerCase());
      }
    }
    return [...set].sort();
  }, [schedules]);

  const matchingTheaters = useMemo(() => {
    const rows = [];
    for (const sch of schedules) {
      const fmtMatch =
        !selectedFormat || (sch.movieFormat || "2D") === selectedFormat;
      const dateKey = new Date(sch.bookDate).toISOString().slice(0, 10);
      const dateMatch = !selectedDateKey || dateKey === selectedDateKey;
      if (!fmtMatch || !dateMatch) continue;

      for (const t of sch.theaters || []) {
        const activeCity = selectedCity || selectedCityFilter;
        if (
          activeCity &&
          activeCity !== "ALL" &&
          (t.city || "").toLowerCase() !== activeCity
        ) {
          continue;
        }
        const theaterSlots = (sch.screenTimetable || []).filter((s) =>
          s.screenNumber?.startsWith(t.theaterName)
        );
        const assignedScreen =
          theaterSlots[0]?.screenNumber.split("—").pop().trim() || "Screen 1";
        rows.push({
          scheduleId: sch._id,
          theaterId: t.theaterId,
          theaterName: t.theaterName,
          city: t.city,
          assignedScreen,
          finalPrice: t.finalPrice,
          basePrice: t.basePrice,
          movieCategory: sch.movieCategory,
          movieFormat: sch.movieFormat || "2D",
          slots: theaterSlots.map((s) => s.timeSlot),
        });
      }
    }
    return rows;
  }, [schedules, selectedFormat, selectedDateKey, selectedCity, selectedCityFilter]);

  const handleBookTicketsClick = () => {
    // Skip modal if only 1 format (e.g. only 2D) and 1 language
    if (availableFormats.length <= 1 && availableLanguages.length <= 1) {
      setSelectedFormat(availableFormats[0]);
      setSelectedLanguage(availableLanguages[0]);
      setViewMode("showtimes");
      return;
    }
    setShowFormatModal(true);
  };

  const handleSelectFormatAndContinue = (lang, fmt) => {
    setSelectedLanguage(lang);
    setSelectedFormat(fmt);
    const firstMatching = schedules.find(
      (s) => (s.movieFormat || "2D") === fmt
    );
    if (firstMatching) {
      setSelectedDateKey(
        new Date(firstMatching.bookDate).toISOString().slice(0, 10)
      );
    }
    setShowFormatModal(false);
    setViewMode("showtimes");
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center text-sm text-[#7A5A44]">
        <Loader2 className="mr-2 h-5 w-5 animate-spin text-[#AF734A]" />
        Loading movie details...
      </div>
    );
  }

  if (error || !movie) {
    return (
      <div className="mx-auto max-w-xl px-4 pt-12 text-center">
        <p className="rounded-xl bg-red-100 px-4 py-3 text-sm font-semibold text-red-800">
          {error || "Movie not found"}
        </p>
        <Link
          to="/"
          className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-[#7A5A44] px-4 py-2 text-xs font-bold text-[#FFFAF1] no-underline"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Movies
        </Link>
      </div>
    );
  }

  const hours = Math.floor((movie.durationMinutes || 0) / 60);
  const mins = (movie.durationMinutes || 0) % 60;
  const durationLabel = hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;

  // VIEW 2: TicketRush-themed Theater & Showtime Listing
  if (viewMode === "showtimes") {
    return (
      <div className="min-h-screen bg-[#FFFAF1] pb-12">
        {/* Top Movie Header */}
        <div className="border-b border-[#C0A891]/60 bg-white">
          <div className="mx-auto max-w-[1280px] px-4 py-5 sm:px-6">
            <button
              type="button"
              onClick={() => setViewMode("details")}
              className="mb-3 inline-flex items-center gap-1.5 text-xs font-bold text-[#7A5A44] hover:text-[#3B271D]"
            >
              <ArrowLeft className="h-4 w-4" /> Back to Movie Info
            </button>
            <h1 className="font-serif text-2xl font-bold text-[#3B271D] sm:text-3xl">
              {movie.title} - ({selectedLanguage})
            </h1>
            <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-[#7A5A44]">
              <span className="rounded-full border border-[#C0A891] bg-[#FFFAF1] px-2.5 py-0.5 font-semibold">
                {durationLabel}
              </span>
              {(movie.genre || []).map((g, i) => (
                <span
                  key={i}
                  className="rounded-full border border-[#C0A891] bg-[#FFFAF1] px-2.5 py-0.5 font-semibold"
                >
                  {g}
                </span>
              ))}
            </div>
          </div>

          {/* Date Strip + Format & City Filters */}
          <div className="border-t border-[#C0A891]/40 bg-[#FFFAF1]/60">
            <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-4 px-4 py-3 sm:px-6">
              <div className="flex flex-wrap items-center gap-2">
                {dateOptions.length === 0 ? (
                  <span className="text-xs text-[#7A5A44]">
                    No dates scheduled for {selectedFormat}
                  </span>
                ) : (
                  dateOptions.map(([key, d]) => {
                    const active = key === selectedDateKey;
                    const day = d
                      .toLocaleDateString("en-US", { weekday: "short" })
                      .toUpperCase();
                    const num = d.getDate();
                    const mon = d
                      .toLocaleDateString("en-US", { month: "short" })
                      .toUpperCase();
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setSelectedDateKey(key)}
                        className={`flex flex-col items-center rounded-xl px-3.5 py-1.5 text-center transition ${
                          active
                            ? "bg-[#7A5A44] text-[#FFFAF1] shadow-sm"
                            : "border border-[#C0A891]/60 bg-white text-[#3B271D] hover:bg-[#EFE0BB]/60"
                        }`}
                      >
                        <span className="text-[10px] font-bold">{day}</span>
                        <span className="text-sm font-extrabold leading-tight">
                          {num}
                        </span>
                        <span className="text-[10px] font-semibold">{mon}</span>
                      </button>
                    );
                  })
                )}
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    if (
                      availableFormats.length > 1 ||
                      availableLanguages.length > 1
                    ) {
                      setShowFormatModal(true);
                    }
                  }}
                  className="rounded-lg border border-[#C0A891] bg-[#FFFAF1] px-3 py-1.5 text-xs font-bold text-[#3B271D]"
                >
                  {selectedLanguage} - {selectedFormat}
                </button>

                {selectedCity ? (
                  <button
                    type="button"
                    onClick={onOpenCityModal}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#C0A891] bg-white px-3 py-1.5 text-xs font-bold capitalize text-[#3B271D]"
                  >
                    <MapPin className="h-3.5 w-3.5 text-[#AF734A]" />
                    {selectedCity}
                  </button>
                ) : (
                  <select
                    value={selectedCityFilter}
                    onChange={(e) => setSelectedCityFilter(e.target.value)}
                    className="rounded-lg border border-[#C0A891] bg-white px-3 py-1.5 text-xs font-bold capitalize text-[#3B271D]"
                  >
                    <option value="ALL">All Cities</option>
                    {cityOptions.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Theater & Showtime Rows */}
        <div className="mx-auto mt-6 max-w-[1280px] px-4 sm:px-6">
          <div className="overflow-hidden rounded-2xl border border-[#C0A891]/60 bg-white shadow-sm">
            {matchingTheaters.length === 0 ? (
              <div className="p-10 text-center text-sm text-[#7A5A44]">
                No theaters scheduled for {selectedLanguage} - {selectedFormat}{" "}
                on this date.
              </div>
            ) : (
              matchingTheaters.map((row, idx) => (
                <div
                  key={`${row.scheduleId}-${row.theaterId}-${idx}`}
                  className="flex flex-col gap-4 border-b border-[#C0A891]/30 p-5 last:border-b-0 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="sm:w-1/3">
                    <h3 className="text-sm font-bold text-[#3B271D]">
                      {row.theaterName}
                    </h3>
                    <p className="mt-1 flex items-center gap-2 text-xs text-[#7A5A44]">
                      <span className="inline-flex items-center gap-1 capitalize">
                        <MapPin className="h-3.5 w-3.5" /> {row.city || "N/A"}
                      </span>
                      <span>·</span>
                      <span>{row.assignedScreen}</span>
                      <span>·</span>
                      <span className="font-bold text-[#3B271D]">
                        {formatINR(row.finalPrice)}
                      </span>
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2.5 sm:flex-1">
                    {row.slots.map((slot, sIdx) => (
                      <Link
                        key={sIdx}
                        to={`/book-movie/${row.scheduleId}?theaterId=${row.theaterId}&timeSlot=${encodeURIComponent(slot)}`}
                        className="rounded-lg border border-emerald-600 bg-white px-4 py-2 text-center text-xs font-bold text-emerald-700 no-underline shadow-xs transition hover:bg-emerald-50"
                      >
                        <div>{slot}</div>
                        <div className="text-[10px] font-semibold text-[#7A5A44]">
                          {row.movieFormat} · {row.assignedScreen}
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Language & Format Modal (accessible from header pill too) */}
        {showFormatModal && (
          <FormatModal
            movieTitle={movie.title}
            availableLanguages={availableLanguages}
            availableFormats={availableFormats}
            onClose={() => setShowFormatModal(false)}
            onSelect={handleSelectFormatAndContinue}
          />
        )}
      </div>
    );
  }

  // VIEW 1: BookMyShow-style Dark Hero Banner + About + Cast
  return (
    <div className="min-h-screen bg-[#FFFAF1] pb-14">
      {/* Dark Espresso Hero Banner */}
      <div className="relative overflow-hidden bg-[#261811] text-[#FFFAF1]">
        {movie.posterUrl && (
          <div
            className="absolute inset-0 bg-cover bg-center opacity-20 blur-md scale-105"
            style={{ backgroundImage: `url(${movie.posterUrl})` }}
          />
        )}
        <div className="relative mx-auto max-w-[1280px] px-4 py-8 sm:px-6">
          <Link
            to="/"
            className="mb-5 inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 text-xs font-semibold text-white no-underline hover:bg-white/20"
          >
            <ArrowLeft className="h-4 w-4" /> Back to Movies
          </Link>

          <div className="flex flex-col gap-7 sm:flex-row sm:items-center">
            {/* Left Poster with Trailer Button */}
            <div className="relative w-52 shrink-0 overflow-hidden rounded-xl border border-white/15 bg-black shadow-xl">
              {movie.posterUrl ? (
                <img
                  src={movie.posterUrl}
                  alt={movie.title}
                  className="aspect-[2/3] w-full object-cover"
                />
              ) : (
                <div className="flex aspect-[2/3] w-full items-center justify-center bg-[#3B271D]">
                  <Film className="h-12 w-12 text-[#EFE0BB]" />
                </div>
              )}

              {movie.trailerUrl && (
                <button
                  type="button"
                  onClick={() => setShowTrailerModal(true)}
                  className="absolute inset-0 flex items-center justify-center bg-black/30 transition hover:bg-black/45"
                >
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-black/80 px-3.5 py-1.5 text-xs font-bold text-white shadow">
                    <Play className="h-3.5 w-3.5 fill-white" /> Trailer
                  </span>
                </button>
              )}

              <div className="bg-black py-1.5 text-center text-[11px] font-semibold text-white/90">
                {movie.isRunning !== false ? "In cinemas" : "Discontinued"}
              </div>
            </div>

            {/* Right Movie Info */}
            <div className="space-y-4">
              <h1 className="font-serif text-3xl font-bold text-white sm:text-4xl">
                {movie.title}
              </h1>

              <div className="flex flex-wrap items-center gap-2 text-sm text-white/90">
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-4 w-4" /> {durationLabel}
                </span>
                <span>·</span>
                <span>{(movie.genre || []).join(", ") || "Movie"}</span>
                {movie.releaseDate && (
                  <>
                    <span>·</span>
                    <span>
                      {new Date(movie.releaseDate).toLocaleDateString("en-IN", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </span>
                  </>
                )}
              </div>

              <div className="flex flex-wrap gap-2">
                <span className="rounded bg-white/90 px-2.5 py-1 text-xs font-bold text-[#1A1A1A]">
                  {availableFormats.join(", ")}
                </span>
                <span className="rounded bg-white/90 px-2.5 py-1 text-xs font-bold text-[#1A1A1A]">
                  {availableLanguages.join(", ")}
                </span>
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={handleBookTicketsClick}
                  className="rounded-xl bg-[#AF734A] px-8 py-3 text-sm font-bold text-[#FFFAF1] shadow-lg transition hover:bg-[#7A5A44]"
                >
                  Book tickets
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Scroll Down: About the movie & Cast */}
      <div className="mx-auto max-w-[1280px] space-y-8 px-4 pt-8 sm:px-6">
        <section className="space-y-2 border-b border-[#C0A891]/40 pb-6">
          <h2 className="font-serif text-2xl font-bold text-[#3B271D]">
            About the movie
          </h2>
          <p className="max-w-4xl text-sm leading-relaxed text-[#7A5A44]">
            {movie.description || "No description provided for this movie."}
          </p>
        </section>

        {movie.cast?.length > 0 && (
          <section className="space-y-4">
            <h2 className="font-serif text-2xl font-bold text-[#3B271D]">
              Cast
            </h2>
            <div className="flex gap-5 overflow-x-auto pb-2">
              {movie.cast.map((c, idx) => (
                <div
                  key={idx}
                  className="flex w-32 shrink-0 flex-col items-center text-center"
                >
                  <img
                    src={c.imageUrl}
                    alt={c.actorName}
                    className="h-28 w-28 rounded-2xl border border-[#C0A891]/60 object-cover shadow-sm"
                  />
                  <p className="mt-2 text-xs font-bold text-[#3B271D]">
                    {c.actorName}
                  </p>
                  <p className="text-[11px] text-[#7A5A44]">
                    as {c.characterName}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Trailer Modal */}
      {showTrailerModal && movie.trailerUrl && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
          <div className="relative w-full max-w-3xl overflow-hidden rounded-2xl bg-black shadow-2xl">
            <button
              type="button"
              onClick={() => setShowTrailerModal(false)}
              className="absolute right-3 top-3 z-10 rounded-full bg-black/70 p-2 text-white hover:bg-black"
            >
              <X className="h-5 w-5" />
            </button>
            <video
              src={movie.trailerUrl}
              controls
              autoPlay
              className="max-h-[80vh] w-full"
            />
          </div>
        </div>
      )}

      {/* Language & Format Selection Modal */}
      {showFormatModal && (
        <FormatModal
          movieTitle={movie.title}
          availableLanguages={availableLanguages}
          availableFormats={availableFormats}
          onClose={() => setShowFormatModal(false)}
          onSelect={handleSelectFormatAndContinue}
        />
      )}
    </div>
  );
}

function FormatModal({
  movieTitle,
  availableLanguages,
  availableFormats,
  onClose,
  onSelect,
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="w-full max-w-md overflow-hidden rounded-2xl border border-[#C0A891] bg-[#FFFAF1] shadow-2xl">
        <div className="flex items-start justify-between border-b border-[#C0A891]/50 bg-[#EFE0BB]/50 px-5 py-4">
          <div>
            <p className="text-xs font-semibold text-[#7A5A44]">{movieTitle}</p>
            <h3 className="font-serif text-base font-bold text-[#3B271D]">
              Select language and format
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-[#7A5A44] hover:bg-[#EFE0BB]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="divide-y divide-[#C0A891]/30">
          {availableLanguages.map((lang) => (
            <div key={lang} className="px-5 py-4 space-y-2.5">
              <p className="text-xs font-bold uppercase tracking-wider text-[#7A5A44]">
                {lang}
              </p>
              <div className="flex flex-wrap gap-2">
                {availableFormats.map((fmt) => (
                  <button
                    key={fmt}
                    type="button"
                    onClick={() => onSelect(lang, fmt)}
                    className="rounded-full border border-[#AF734A] bg-white px-4 py-1.5 text-xs font-bold text-[#7A5A44] transition hover:bg-[#7A5A44] hover:text-[#FFFAF1]"
                  >
                    {fmt}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
