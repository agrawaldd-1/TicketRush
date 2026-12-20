import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  User,
  LogIn,
  UserPlus,
  ArrowRight,
  Film,
  Mic2,
  MapPin,
  IndianRupee,
  Ticket,
  Loader2,
} from "lucide-react";
import api from "../services/api.js";
import { formatINR } from "../utils/formatters.js";

export default function HomePage({
  currentUser,
  backendOnline,
  selectedCity,
  onOpenCityModal,
}) {
  const [movies, setMovies] = useState([]);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    const params = selectedCity ? { city: selectedCity } : {};
    api
      .get("/public/movies", { params })
      .then((res) => {
        if (!active) return;
        setMovies(res.data.movies || []);
        setEvents(res.data.events || []);
        setLoading(false);
      })
      .catch(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [selectedCity]);

  const accountCards = currentUser
    ? [
        {
          to: "/profile",
          title: "My Profile",
          desc: "View your account details, active role, and update your profile name.",
          icon: <User size={20} className="text-tr-ochre" />,
          badge: "/profile",
        },
      ]
    : [
        {
          to: "/login",
          title: "Sign In",
          desc: "Log in with your email & password to book movie and event tickets.",
          icon: <LogIn size={20} className="text-tr-ochre" />,
          badge: "/login",
        },
        {
          to: "/register",
          title: "Create Account",
          desc: "Register a User account on TicketRush.",
          icon: <UserPlus size={20} className="text-tr-ochre" />,
          badge: "/register",
        },
      ];

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6 space-y-10">
      {/* Currently Running Movies (User Discovery) */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#AF734A]">
              Now Showing {selectedCity ? `in ${selectedCity}` : ""}
            </p>
            <div className="mt-1 flex flex-wrap items-center gap-3">
              <h1 className="font-serif text-3xl font-bold text-[#3B271D]">
                Recommended Movies
              </h1>
              {selectedCity && (
                <button
                  type="button"
                  onClick={onOpenCityModal}
                  className="inline-flex items-center gap-1 rounded-full border border-[#C0A891] bg-[#EFE0BB]/60 px-3 py-1 text-xs font-bold capitalize text-[#3B271D] hover:border-[#AF734A]"
                >
                  <MapPin className="h-3.5 w-3.5 text-[#AF734A]" />
                  {selectedCity} (Change)
                </button>
              )}
            </div>
          </div>
          {backendOnline !== null && (
            <span
              className={`rounded-full px-3 py-1 text-[11px] font-bold ${
                backendOnline
                  ? "bg-emerald-100 text-emerald-800"
                  : "bg-red-100 text-red-800"
              }`}
            >
              {backendOnline ? "API Online" : "API Offline"}
            </span>
          )}
        </div>

        {loading ? (
          <div className="flex items-center gap-2 py-10 text-sm text-[#7A5A44]">
            <Loader2 className="h-5 w-5 animate-spin text-[#AF734A]" />
            Loading movies...
          </div>
        ) : movies.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#C0A891] p-8 text-center text-sm text-[#7A5A44]">
            No movies currently running.
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {movies.map((m) => (
              <Link
                key={m._id}
                to={`/movies/${m._id}`}
                className="group flex flex-col no-underline"
              >
                <div className="relative overflow-hidden rounded-xl border border-[#C0A891]/60 bg-[#3B271D] shadow-sm">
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
                <h3 className="mt-2.5 truncate text-sm font-bold text-[#3B271D] group-hover:text-[#AF734A]">
                  {m.title}
                </h3>
                <p className="mt-0.5 truncate text-xs text-[#7A5A44]">
                  {(m.genre || []).join("/") || "Movie"}
                </p>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Live Events */}
      {events.length > 0 && (
        <section className="space-y-4">
          <h2 className="flex items-center gap-2 font-serif text-2xl font-bold text-[#3B271D]">
            <Mic2 className="h-5 w-5 text-[#AF734A]" /> Concerts, Standups &
            Events
          </h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {events.map((ev) => (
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
                    {ev.availableTickets ?? ev.totalTickets} tickets left
                  </span>
                  <span>{new Date(ev.eventDate).toLocaleDateString()}</span>
                </div>
                <Link
                  to={`/book-event/${ev._id}`}
                  className="block w-full rounded-xl bg-[#7A5A44] py-2 text-center text-xs font-bold text-[#FFFAF1] no-underline transition hover:bg-[#AF734A]"
                >
                  Book Tickets
                </Link>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Account Quick Actions */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {accountCards.map((c) => (
          <Link
            key={c.to}
            to={c.to}
            className="flex items-center justify-between rounded-2xl border border-tr-tan bg-tr-moonrise/60 p-5 no-underline transition hover:border-tr-ochre"
          >
            <div className="flex items-start gap-3">
              <div className="rounded-xl bg-tr-white p-2.5 shadow-sm">
                {c.icon}
              </div>
              <div>
                <h3 className="font-serif text-base font-bold text-tr-brown">
                  {c.title}
                </h3>
                <p className="mt-0.5 text-xs text-tr-espresso">{c.desc}</p>
              </div>
            </div>
            <ArrowRight size={18} className="text-tr-ochre" />
          </Link>
        ))}
      </section>
    </div>
  );
}
