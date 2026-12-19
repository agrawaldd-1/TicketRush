import React, { useEffect, useState } from "react";
import {
  Calendar,
  ImagePlus,
  IndianRupee,
  Loader2,
  Mail,
  MapPin,
  Mic2,
  PlusCircle,
  Ticket,
  Trash2,
} from "lucide-react";
import {
  createManagementEvent,
  deleteManagementEvent,
  getManagementEvents,
} from "../services/managementService.js";
import { formatINR } from "../utils/formatters.js";

const EVENT_TYPES = ["CONCERT", "STANDUP", "FESTIVAL", "WORKSHOP", "OTHER"];

const INITIAL_FORM = {
  eventTitle: "",
  eventType: "CONCERT",
  organizerEmail: "",
  city: "",
  venue: "",
  eventPrice: "999",
  totalTickets: "500",
  eventDate: "",
};

export default function ManagementEventsPage() {
  const [form, setForm] = useState(INITIAL_FORM);
  const [posterFile, setPosterFile] = useState(null);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [msg, setMsg] = useState({ type: "", text: "" });
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    let active = true;
    getManagementEvents()
      .then((res) => {
        if (!active) return;
        setEvents(res.events || []);
        setLoading(false);
      })
      .catch(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [reloadTick]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setMsg({ type: "", text: "" });
    try {
      const fd = new FormData();
      fd.append("eventTitle", form.eventTitle.trim());
      fd.append("eventType", form.eventType);
      fd.append("organizerEmail", form.organizerEmail.trim());
      fd.append("city", form.city.trim());
      fd.append("venue", form.venue.trim());
      fd.append("eventPrice", form.eventPrice);
      fd.append("totalTickets", form.totalTickets);
      fd.append("eventDate", form.eventDate);
      if (posterFile) fd.append("poster", posterFile);

      const res = await createManagementEvent(fd);
      setMsg({
        type: "success",
        text: res.message || "Event booked & email sent to organizer!",
      });
      setForm(INITIAL_FORM);
      setPosterFile(null);
      setReloadTick((t) => t + 1);
    } catch (err) {
      setMsg({
        type: "error",
        text: err?.response?.data?.message || "Failed to book event",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-[1280px] px-4 pt-8 sm:px-6">
      <div className="mb-6">
        <p className="text-xs font-bold uppercase tracking-widest text-[#AF734A]">
          Management — Event Booking
        </p>
        <h1 className="mt-1 font-serif text-3xl font-bold text-[#3B271D]">
          Concerts, Standups & Live Events
        </h1>
        <p className="mt-1 text-sm text-[#7A5A44]">
          Book live events with organizer email, city, venue, Cloudinary poster,
          ticket price, total tickets, and event date.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-5 rounded-2xl border border-[#C0A891]/70 bg-[#FFFAF1] p-6 shadow-sm space-y-3.5"
        >
          <div className="flex items-center gap-2">
            <PlusCircle className="h-5 w-5 text-[#AF734A]" />
            <h2 className="font-serif text-xl font-bold text-[#3B271D]">
              Book New Event
            </h2>
          </div>

          {msg.text && (
            <div
              className={`rounded-xl px-4 py-2.5 text-xs font-semibold ${
                msg.type === "success"
                  ? "bg-emerald-100 text-emerald-800"
                  : "bg-red-100 text-red-800"
              }`}
            >
              {msg.text}
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs font-bold text-[#3B271D]">
              Event Title *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Arijit Singh Live / Zakir Khan Standup"
              value={form.eventTitle}
              onChange={(e) => setForm({ ...form, eventTitle: e.target.value })}
              className="w-full rounded-xl border border-[#C0A891] bg-white px-3.5 py-2 text-sm"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-bold text-[#3B271D]">
                Event Type *
              </label>
              <select
                value={form.eventType}
                onChange={(e) => setForm({ ...form, eventType: e.target.value })}
                className="w-full rounded-xl border border-[#C0A891] bg-white px-3 py-2 text-sm"
              >
                {EVENT_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-[#3B271D]">
                Organizer Email *
              </label>
              <input
                type="email"
                required
                placeholder="organizer@event.com"
                value={form.organizerEmail}
                onChange={(e) =>
                  setForm({ ...form, organizerEmail: e.target.value })
                }
                className="w-full rounded-xl border border-[#C0A891] bg-white px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-bold text-[#3B271D]">
                City *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. mumbai"
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                className="w-full rounded-xl border border-[#C0A891] bg-white px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-[#3B271D]">
                Venue *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. NSCI Dome"
                value={form.venue}
                onChange={(e) => setForm({ ...form, venue: e.target.value })}
                className="w-full rounded-xl border border-[#C0A891] bg-white px-3.5 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-bold text-[#3B271D]">
                Price of Event (₹) *
              </label>
              <input
                type="number"
                min="0"
                required
                value={form.eventPrice}
                onChange={(e) =>
                  setForm({ ...form, eventPrice: e.target.value })
                }
                className="w-full rounded-xl border border-[#C0A891] bg-white px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-[#3B271D]">
                Total Tickets *
              </label>
              <input
                type="number"
                min="1"
                required
                value={form.totalTickets}
                onChange={(e) =>
                  setForm({ ...form, totalTickets: e.target.value })
                }
                className="w-full rounded-xl border border-[#C0A891] bg-white px-3.5 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-[#3B271D]">
              Date of Event *
            </label>
            <input
              type="date"
              required
              value={form.eventDate}
              onChange={(e) => setForm({ ...form, eventDate: e.target.value })}
              className="w-full rounded-xl border border-[#C0A891] bg-white px-3.5 py-2 text-sm"
            />
          </div>

          <div className="rounded-xl border border-[#C0A891]/70 bg-white p-3 space-y-1.5">
            <label className="flex items-center gap-1.5 text-xs font-bold text-[#3B271D]">
              <ImagePlus className="h-4 w-4 text-[#AF734A]" /> Event Poster
              (Cloudinary)
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setPosterFile(e.target.files?.[0] || null)}
              className="w-full text-xs text-[#7A5A44]"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#7A5A44] px-4 py-2.5 text-sm font-bold text-[#FFFAF1] hover:bg-[#AF734A]"
          >
            {submitting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Mic2 className="h-4 w-4" />
            )}
            Book Event & Notify Organizer
          </button>
        </form>

        <div className="lg:col-span-7 space-y-4">
          <h2 className="font-serif text-xl font-bold text-[#3B271D]">
            Booked Events ({events.length})
          </h2>
          {loading ? (
            <div className="flex justify-center py-12 text-sm text-[#7A5A44]">
              <Loader2 className="mr-2 h-5 w-5 animate-spin" /> Loading...
            </div>
          ) : events.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#C0A891] p-10 text-center text-sm text-[#7A5A44]">
              No events booked yet.
            </div>
          ) : (
            events.map((ev) => (
              <div
                key={ev._id}
                className="rounded-2xl border border-[#C0A891]/70 bg-white p-5 shadow-sm"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    {ev.posterUrl && (
                      <img
                        src={ev.posterUrl}
                        alt={ev.eventTitle}
                        className="h-16 w-12 rounded-lg object-cover border border-[#C0A891]"
                      />
                    )}
                    <div>
                      <h3 className="font-serif text-lg font-bold text-[#3B271D]">
                        {ev.eventTitle}{" "}
                        <span className="ml-1 rounded-full bg-[#EFE0BB] px-2.5 py-0.5 text-[11px] font-bold text-[#7A5A44]">
                          {ev.eventType}
                        </span>
                      </h3>
                      <p className="mt-1 flex flex-wrap items-center gap-2 text-xs text-[#7A5A44]">
                        <span className="inline-flex items-center gap-1 capitalize">
                          <MapPin className="h-3.5 w-3.5" /> {ev.venue},{" "}
                          {ev.city}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5" />
                          {new Date(ev.eventDate).toLocaleDateString()}
                        </span>
                      </p>
                      {ev.organizerEmail && (
                        <p className="mt-0.5 flex items-center gap-1 text-xs text-[#7A5A44]">
                          <Mail className="h-3.5 w-3.5" /> {ev.organizerEmail}
                        </p>
                      )}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      await deleteManagementEvent(ev._id);
                      setReloadTick((t) => t + 1);
                    }}
                    className="rounded-lg border border-red-200 p-1.5 text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                <div className="mt-3 grid grid-cols-2 gap-3 text-xs">
                  <div className="rounded-lg bg-[#FFFAF1] p-2.5 font-bold text-[#3B271D]">
                    <IndianRupee className="inline h-3.5 w-3.5 mr-1" />
                    Price: {formatINR(ev.eventPrice)}
                  </div>
                  <div className="rounded-lg bg-[#EFE0BB]/50 p-2.5 font-bold text-[#3B271D]">
                    <Ticket className="inline h-3.5 w-3.5 mr-1" />
                    Total Tickets: {ev.totalTickets}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
