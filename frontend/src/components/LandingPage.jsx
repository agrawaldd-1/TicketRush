import React, { useEffect, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Bookmark,
  Star,
  ThumbsUp,
  MapPin,
  Sparkles,
  ArrowRight,
  Calendar,
  Building2,
} from "lucide-react";
import { EventArtwork } from "./BrandAssets";
import {
  HERO_SLIDES,
  LIVE_EVENT_COLLECTIONS,
  NAV_CATEGORIES,
  getEventPriceBounds,
  formatINR,
} from "../data/mockData";

export default function LandingPage({
  events,
  selectedCategory,
  onSelectCategory,
  selectedCity,
  searchQuery,
  savedEventIds,
  onToggleSave,
  onBookEvent,
}) {
  const [heroIndex, setHeroIndex] = useState(0);
  const [moviePage, setMoviePage] = useState(0);
  const [showAllMovies, setShowAllMovies] = useState(false);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setTick((t) => t + 1), 1000);
    return () => clearInterval(timer);
  }, []);

  const currentSlide = HERO_SLIDES[heroIndex];
  const prevSlide = HERO_SLIDES[(heroIndex - 1 + HERO_SLIDES.length) % HERO_SLIDES.length];
  const nextSlide = HERO_SLIDES[(heroIndex + 1) % HERO_SLIDES.length];

  const computeCountdown = (base) => {
    const totalSecs =
      base.days * 86400 + base.hours * 3600 + base.mins * 60 + base.secs - tick;
    const clamped = Math.max(0, totalSecs);
    return {
      days: String(Math.floor(clamped / 86400)).padStart(2, "0"),
      hours: String(Math.floor((clamped % 86400) / 3600)).padStart(2, "0"),
      mins: String(Math.floor((clamped % 3600) / 60)).padStart(2, "0"),
      secs: String(clamped % 60).padStart(2, "0"),
    };
  };

  const cd = computeCountdown(currentSlide.countdownInitial);

  const filteredEvents = events.filter((ev) => {
    const matchCat = selectedCategory === "ALL" || ev.category === selectedCategory;
    const matchCity = selectedCity === "ALL" || ev.city === selectedCity;
    const q = searchQuery.trim().toLowerCase();
    const matchSearch =
      !q ||
      ev.title.toLowerCase().includes(q) ||
      ev.genres.some((g) => g.toLowerCase().includes(q)) ||
      (ev.venues || []).some((v) => v.venueName.toLowerCase().includes(q)) ||
      ev.city.toLowerCase().includes(q);
    return matchCat && matchCity && matchSearch;
  });

  const movieEvents = filteredEvents.filter((e) => e.category === "MOVIE");
  const liveEvents = filteredEvents.filter((e) => e.category !== "MOVIE");

  const visibleMovies = showAllMovies
    ? movieEvents
    : movieEvents.slice(moviePage, moviePage + 5);

  const handleOpenHeroEvent = () => {
    const target = events.find((e) => e.id === currentSlide.id) || events[0];
    if (target) onBookEvent(target);
  };

  return (
    <div className="mx-auto w-full max-w-[1280px] px-4 sm:px-6">
      {/* Category quick strip */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {NAV_CATEGORIES.map((c) => (
            <button
              key={c.id}
              type="button"
              className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                selectedCategory === c.id
                  ? "border-tr-ochre bg-tr-ochre text-tr-white"
                  : "border-tr-tan bg-tr-white text-tr-espresso hover:border-tr-ochre hover:text-tr-brown"
              }`}
              onClick={() => onSelectCategory(c.id)}
            >
              {c.label}
            </button>
          ))}
        </div>
        <span className="text-xs font-semibold text-tr-espresso">
          {filteredEvents.length} experiences • Prices vary by venue &amp; seat tier
        </span>
      </div>

      {/* HERO CAROUSEL */}
      <section aria-label="Featured Events" className="mb-9">
        <div className="relative mb-3.5 grid grid-cols-1 items-stretch gap-4 lg:grid-cols-[76px_1fr_76px]">
          <div
            className="relative hidden cursor-pointer overflow-hidden rounded-[20px] border border-tr-tan bg-tr-moonrise opacity-65 transition hover:scale-[1.015] hover:opacity-95 lg:block"
            onClick={() =>
              setHeroIndex((i) => (i - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)
            }
            title={`Previous: ${prevSlide.title}`}
          >
            <EventArtwork artType={prevSlide.theme} title={prevSlide.title} compact />
            <div className="absolute inset-0 bg-gradient-to-b from-tr-brown/15 to-tr-brown/70" />
          </div>

          <div className="relative grid min-h-[270px] grid-cols-1 overflow-hidden rounded-3xl border border-tr-tan bg-tr-brown text-tr-white shadow-tr-warm md:grid-cols-[1.25fr_1fr]">
            <div className="absolute inset-0 z-0">
              <EventArtwork artType={currentSlide.theme} title={currentSlide.title} />
            </div>
            <div
              className="absolute inset-0 z-[1]"
              style={{
                background:
                  "linear-gradient(90deg, rgba(59, 39, 29, 0.92) 0%, rgba(59, 39, 29, 0.78) 54%, rgba(175, 115, 74, 0.58) 100%)",
              }}
            />

            <div className="relative z-[2] flex flex-col justify-between p-7 sm:p-8">
              <div>
                <div className="mb-2 flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center rounded-full bg-tr-ochre px-2.5 py-1 text-[11px] font-bold tracking-wide text-tr-white">
                    {currentSlide.badge}
                  </span>
                  <span className="text-xs font-semibold tracking-widest text-tr-moonrise">
                    {currentSlide.eyebrow}
                  </span>
                </div>
                <h1 className="font-display mb-2.5 text-3xl leading-[1.06] font-bold text-tr-white sm:text-4xl">
                  {currentSlide.title}
                </h1>
                <p className="m-0 text-sm text-tr-moonrise/90">
                  Compare showtimes &amp; seat tiers across partner venues
                </p>
              </div>

              <div className="mt-4 inline-flex items-center gap-2" aria-label="Event Countdown">
                {[
                  { val: cd.days, lbl: "Days" },
                  { val: cd.hours, lbl: "Hrs" },
                  { val: cd.mins, lbl: "Min" },
                ].map((unit, idx) => (
                  <React.Fragment key={unit.lbl}>
                    {idx > 0 && <span className="font-bold text-tr-sand">:</span>}
                    <div className="min-w-[54px] rounded-xl border border-tr-moonrise/35 bg-tr-white/10 px-2.5 py-2 text-center backdrop-blur-sm">
                      <div className="font-mono text-lg leading-tight font-semibold text-tr-white">
                        {unit.val}
                      </div>
                      <div className="mt-0.5 text-[10px] tracking-wider text-tr-moonrise uppercase">
                        {unit.lbl}
                      </div>
                    </div>
                  </React.Fragment>
                ))}
                <span className="font-bold text-tr-sand">:</span>
                <div className="min-w-[54px] rounded-xl border border-tr-sand bg-tr-white/10 px-2.5 py-2 text-center backdrop-blur-sm">
                  <div className="font-mono text-lg leading-tight font-semibold text-tr-moonrise">
                    {cd.secs}
                  </div>
                  <div className="mt-0.5 text-[10px] tracking-wider text-tr-moonrise uppercase">
                    Sec
                  </div>
                </div>
              </div>
            </div>

            <div className="relative z-[2] flex flex-col items-start justify-center border-t border-tr-moonrise/20 bg-gradient-to-br from-tr-ochre/25 to-tr-sand/35 p-7 sm:p-8 md:border-t-0 md:border-l">
              <div className="mb-2 text-xs font-bold tracking-widest text-tr-moonrise uppercase">
                {currentSlide.eyebrow}
              </div>
              <div className="mb-2 flex items-center gap-2 text-base font-bold text-tr-white sm:text-lg">
                <Calendar size={16} className="text-tr-moonrise" />
                {currentSlide.subtitle}
              </div>
              <div className="mb-5 flex items-center gap-1.5 text-sm text-tr-moonrise">
                <MapPin size={15} className="shrink-0 text-tr-sand" />
                {currentSlide.venueLine}
              </div>
              <button
                type="button"
                className="inline-flex items-center gap-2 rounded-xl bg-tr-chestnut px-6 py-3 text-sm font-bold text-tr-white shadow-md transition hover:-translate-y-0.5 hover:bg-tr-ochre"
                onClick={handleOpenHeroEvent}
              >
                {currentSlide.ctaLabel}
                <ArrowRight size={17} />
              </button>
            </div>
          </div>

          <div
            className="relative hidden cursor-pointer overflow-hidden rounded-[20px] border border-tr-tan bg-tr-moonrise opacity-65 transition hover:scale-[1.015] hover:opacity-95 lg:block"
            onClick={() => setHeroIndex((i) => (i + 1) % HERO_SLIDES.length)}
            title={`Next: ${nextSlide.title}`}
          >
            <EventArtwork artType={nextSlide.theme} title={nextSlide.title} compact />
            <div className="absolute inset-0 bg-gradient-to-b from-tr-brown/15 to-tr-brown/70" />
          </div>

          <button
            type="button"
            className="absolute top-1/2 left-3 z-10 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full border border-tr-tan bg-tr-white/95 text-tr-brown shadow-tr-card transition hover:border-tr-ochre hover:bg-tr-ochre hover:text-tr-white lg:left-14"
            onClick={() =>
              setHeroIndex((i) => (i - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)
            }
            aria-label="Previous featured event"
          >
            <ChevronLeft size={18} />
          </button>
          <button
            type="button"
            className="absolute top-1/2 right-3 z-10 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full border border-tr-tan bg-tr-white/95 text-tr-brown shadow-tr-card transition hover:border-tr-ochre hover:bg-tr-ochre hover:text-tr-white lg:right-14"
            onClick={() => setHeroIndex((i) => (i + 1) % HERO_SLIDES.length)}
            aria-label="Next featured event"
          >
            <ChevronRight size={18} />
          </button>
        </div>

        <div className="flex justify-center gap-2">
          {HERO_SLIDES.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              className={`h-2 rounded-full border-0 p-0 transition-all ${
                idx === heroIndex ? "w-6 bg-tr-ochre" : "w-2 bg-tr-tan"
              }`}
              onClick={() => setHeroIndex(idx)}
              aria-label={`Go to slide ${idx + 1}: ${s.title}`}
            />
          ))}
        </div>
      </section>

      {/* SECTION 1: RECOMMENDED MOVIES (5-column vertical poster cards matching reference screenshot) */}
      {(selectedCategory === "ALL" || selectedCategory === "MOVIE") && movieEvents.length > 0 && (
        <section className="mb-11">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="font-display m-0 text-2xl font-bold text-tr-brown">
              Recommended Movies
            </h2>
            <button
              type="button"
              className="inline-flex items-center gap-1 border-0 bg-transparent p-0 text-sm font-semibold text-tr-ochre transition hover:text-tr-brown"
              onClick={() => setShowAllMovies((v) => !v)}
            >
              {showAllMovies ? "Show Less" : "See All"} <ChevronRight size={15} />
            </button>
          </div>

          <div className="relative">
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 lg:gap-5">
              {visibleMovies.map((movie) => (
                <MoviePosterCard
                  key={movie.id}
                  movie={movie}
                  isSaved={savedEventIds.includes(movie.id)}
                  onToggleSave={() => onToggleSave(movie.id)}
                  onSelect={() => onBookEvent(movie)}
                />
              ))}
            </div>

            {movieEvents.length > 5 && !showAllMovies && (
              <button
                type="button"
                className="absolute top-[38%] -right-3 z-10 hidden h-10 w-10 -translate-y-1/2 place-items-center rounded-full border border-tr-tan bg-tr-brown text-tr-white shadow-lg transition hover:bg-tr-ochre lg:grid"
                onClick={() =>
                  setMoviePage((p) => (p + 1) % Math.max(1, movieEvents.length - 4))
                }
                aria-label="Next recommended movies"
              >
                <ChevronRight size={18} />
              </button>
            )}
          </div>
        </section>
      )}

      {/* SECTION 2: THE BEST OF LIVE EVENTS (5-column category tiles matching reference screenshot) */}
      <section className="mb-11">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="font-display m-0 text-2xl font-bold text-tr-brown">
            The Best Of Live Events
          </h2>
          {selectedCategory !== "ALL" && (
            <button
              type="button"
              className="border-0 bg-transparent p-0 text-xs font-bold text-tr-ochre hover:text-tr-brown"
              onClick={() => onSelectCategory("ALL")}
            >
              View All Categories
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5 lg:gap-5">
          {LIVE_EVENT_COLLECTIONS.map((col) => {
            const isSelected = selectedCategory === col.categoryFilter;
            return (
              <button
                key={col.id}
                type="button"
                onClick={() =>
                  onSelectCategory(isSelected ? "ALL" : col.categoryFilter)
                }
                className={`group relative aspect-square overflow-hidden rounded-2xl border text-left shadow-tr-card transition hover:-translate-y-1 hover:shadow-tr-warm ${
                  isSelected ? "border-2 border-tr-ochre ring-2 ring-tr-ochre/30" : "border-tr-tan"
                }`}
              >
                <EventArtwork artType={col.artType} title={col.title} />
                <div
                  className="absolute inset-0 transition group-hover:opacity-90"
                  style={{
                    background: `linear-gradient(155deg, ${col.accent}EB 0%, rgba(59, 39, 29, 0.72) 100%)`,
                  }}
                />
                <div className="relative z-10 flex h-full flex-col justify-between p-4 sm:p-5">
                  <div>
                    <div className="font-display text-lg leading-tight font-extrabold tracking-tight text-tr-white sm:text-xl">
                      {col.title}
                    </div>
                    <div className="mt-1.5 text-xs font-semibold text-tr-moonrise">
                      {col.countLabel}
                    </div>
                  </div>

                  <span className="inline-flex w-fit items-center gap-1 rounded-full bg-tr-white/15 px-2.5 py-1 text-[11px] font-bold text-tr-white backdrop-blur-xs">
                    Explore <ChevronRight size={12} />
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* SECTION 3: LIVE EVENTS & EXPERIENCES (Multi-venue dynamic pricing) */}
      <section className="mb-10">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display m-0 text-2xl font-bold text-tr-brown">
              {selectedCategory === "MOVIE"
                ? "All Movies in Cinemas"
                : "Upcoming Live Events & Shows"}
            </h2>
            <p className="mt-0.5 text-xs text-tr-espresso">
              Select an event to compare venues, showtimes, and seat-tier prices
            </p>
          </div>
        </div>

        {(selectedCategory === "MOVIE" ? movieEvents : liveEvents).length === 0 ? (
          <div className="rounded-2xl border border-tr-tan bg-tr-moonrise px-5 py-9 text-center shadow-tr-card">
            <Sparkles size={24} className="mx-auto mb-2 text-tr-ochre" />
            <p className="m-0 font-bold text-tr-brown">No events match your current filters.</p>
            <button
              type="button"
              className="mt-3 rounded-xl border border-tr-tan bg-tr-white px-4 py-2 text-xs font-bold text-tr-brown hover:border-tr-ochre"
              onClick={() => onSelectCategory("ALL")}
            >
              Show All Events
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {(selectedCategory === "MOVIE" ? movieEvents : liveEvents).map((ev) => {
              const bounds = getEventPriceBounds(ev);
              const venueCount = (ev.venues || []).length;
              const isSaved = savedEventIds.includes(ev.id);

              return (
                <article
                  key={ev.id}
                  onClick={() => onBookEvent(ev)}
                  className="flex cursor-pointer flex-col overflow-hidden rounded-[18px] border border-tr-tan bg-tr-moonrise shadow-tr-card transition hover:-translate-y-1 hover:border-tr-ochre hover:shadow-tr-warm"
                >
                  <div className="relative h-[168px] overflow-hidden bg-tr-brown">
                    <EventArtwork artType={ev.artType} title={ev.title} />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-tr-brown/15 to-tr-brown/75" />
                    <div className="absolute top-3 right-3 left-3 z-[2] flex items-center justify-between">
                      <span className="rounded-full bg-tr-ochre px-2.5 py-1 text-[11px] font-bold text-tr-white">
                        {ev.badge}
                      </span>
                      <button
                        type="button"
                        className={`grid h-8 w-8 place-items-center rounded-full border backdrop-blur-xs transition ${
                          isSaved
                            ? "border-tr-white bg-tr-ochre text-tr-white"
                            : "border-tr-white/45 bg-tr-brown/60 text-tr-white"
                        }`}
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleSave(ev.id);
                        }}
                        aria-label={isSaved ? "Remove bookmark" : "Bookmark event"}
                      >
                        <Bookmark size={15} fill={isSaved ? "#FFFAF1" : "none"} />
                      </button>
                    </div>
                    <div className="font-display absolute right-3.5 bottom-3 left-3.5 z-[2] text-base font-bold text-tr-white">
                      {ev.title}
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col gap-2 p-4">
                    <h3 className="m-0 text-base font-bold text-tr-brown">{ev.title}</h3>
                    <div className="text-xs text-tr-espresso">{ev.genres.join(" / ")}</div>

                    <div className="flex items-center gap-1.5 text-xs font-semibold text-tr-brown">
                      <Building2 size={14} className="shrink-0 text-tr-ochre" />
                      <span>
                        {venueCount} {venueCount === 1 ? "Venue" : "Venues"} in {ev.city}
                      </span>
                    </div>

                    <div className="mt-auto flex items-center justify-between gap-2 border-t border-tr-tan/55 pt-2.5">
                      <div>
                        <div className="text-[11px] text-tr-espresso">Across tiers</div>
                        <div className="text-sm font-bold text-tr-brown">
                          {formatINR(bounds.min)} – {formatINR(bounds.max)}
                        </div>
                      </div>
                      <span className="rounded-xl bg-tr-chestnut px-3.5 py-2 text-xs font-bold text-tr-white">
                        Select Venue
                      </span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

/**
 * Vertical 2:3 Movie Poster Card matching BookMyShow Reference Screenshot 1
 * (Rating/Likes bar at bottom of poster + Title + Genres underneath — no locked theater price)
 */
function MoviePosterCard({ movie, isSaved, onToggleSave, onSelect }) {
  const venueCount = (movie.venues || []).length;

  return (
    <article
      className="group flex cursor-pointer flex-col"
      onClick={onSelect}
    >
      <div className="relative aspect-[2/3] w-full overflow-hidden rounded-2xl border border-tr-tan bg-tr-brown shadow-tr-card transition group-hover:-translate-y-1 group-hover:border-tr-ochre group-hover:shadow-tr-warm">
        <EventArtwork artType={movie.artType} title={movie.title} portrait />

        {/* Top-right save button */}
        <button
          type="button"
          className={`absolute top-2.5 right-2.5 z-10 grid h-8 w-8 place-items-center rounded-full border backdrop-blur-xs transition ${
            isSaved
              ? "border-tr-white bg-tr-ochre text-tr-white"
              : "border-tr-white/40 bg-tr-brown/55 text-tr-white opacity-85 group-hover:opacity-100"
          }`}
          onClick={(e) => {
            e.stopPropagation();
            onToggleSave();
          }}
          aria-label={isSaved ? "Remove bookmark" : "Bookmark movie"}
        >
          <Bookmark size={14} fill={isSaved ? "#FFFAF1" : "none"} />
        </button>

        {/* Poster Title Stamp */}
        <div className="pointer-events-none absolute right-3 bottom-12 left-3 z-[2] text-center">
          <div className="font-display text-xl leading-tight font-bold tracking-wide text-tr-white drop-shadow-md">
            {movie.title}
          </div>
          <div className="mt-1 text-[10px] font-semibold tracking-widest text-tr-moonrise uppercase">
            {movie.formats.join(" • ")}
          </div>
        </div>

        {/* Bottom Votes / Likes Dark Bar (matches screenshot!) */}
        <div className="absolute inset-x-0 bottom-0 z-[3] flex items-center gap-2 bg-tr-brown/95 px-3 py-2 text-xs text-tr-white">
          {movie.metricType === "rating" ? (
            <Star size={14} className="shrink-0 text-tr-ochre" fill="#AF734A" />
          ) : (
            <ThumbsUp size={14} className="shrink-0 text-tr-sand" fill="#C7934E" />
          )}
          <span className="font-bold">{movie.metricPrimary}</span>
          <span className="truncate text-[11px] text-tr-moonrise/85">
            {movie.metricSecondary}
          </span>
        </div>
      </div>

      {/* Title & Genres below poster */}
      <h3 className="mt-2.5 mb-0.5 line-clamp-1 text-base font-bold text-tr-brown transition group-hover:text-tr-ochre">
        {movie.title}
      </h3>
      <p className="m-0 line-clamp-2 text-xs leading-snug text-tr-espresso">
        {movie.genres.join("/")}
      </p>
      <p className="mt-1 mb-0 text-[11px] font-semibold text-tr-chestnut">
        {venueCount} {venueCount === 1 ? "Theater" : "Theaters"} • Prices vary by seat
      </p>
    </article>
  );
}
