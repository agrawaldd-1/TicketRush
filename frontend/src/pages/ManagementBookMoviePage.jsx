import React, { useEffect, useState } from "react";
import {
  Calendar,
  Film,
  Loader2,
  Plus,
  PlusCircle,
  Sparkles,
  Trash2,
} from "lucide-react";
import {
  createBookMovie,
  deleteBookMovie,
  getBookMovies,
  getRegisteredTheaters,
} from "../services/managementService.js";
import { formatINR } from "../utils/formatters.js";

const DAY_TYPES = [
  { value: "NORMAL_DAY", label: "Normal Day", defaultMult: "1.0" },
  { value: "RELEASE_DATE", label: "Release Date", defaultMult: "1.3" },
  {
    value: "SPECIAL_DAY",
    label: "Special Day (e.g. 15th August)",
    defaultMult: "1.5",
  },
];

const INITIAL_FORM = {
  theaterId: "",
  movieTitle: "",
  movieCategory: "NORMAL",
  bookDate: "",
  dayType: "NORMAL_DAY",
  specialDayLabel: "",
  basePrice: "250",
  priceMultiplier: "1.0",
};

export default function ManagementBookMoviePage() {
  const [form, setForm] = useState(INITIAL_FORM);
  const [screenTimetable, setScreenTimetable] = useState([
    { screenNumber: "Screen 1", format: "2D", timeSlot: "10:00 AM" },
  ]);
  const [theaters, setTheaters] = useState([]);
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [msg, setMsg] = useState({ type: "", text: "" });
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    let active = true;
    Promise.all([getRegisteredTheaters(), getBookMovies()])
      .then(([thRes, mvRes]) => {
        if (!active) return;
        setTheaters(thRes.theaters || []);
        setMovies(mvRes.movies || []);
        setLoading(false);
      })
      .catch(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [reloadTick]);

  const handleDayTypeChange = (dayType) => {
    const found = DAY_TYPES.find((d) => d.value === dayType);
    setForm((prev) => ({
      ...prev,
      dayType,
      priceMultiplier: found ? found.defaultMult : "1.0",
    }));
  };

  const addScreenSlot = () => {
    setScreenTimetable((prev) => [
      ...prev,
      {
        screenNumber: `Screen ${prev.length + 1}`,
        format: "2D",
        timeSlot: "01:30 PM",
      },
    ]);
  };

  const updateSlot = (idx, key, val) => {
    setScreenTimetable((prev) =>
      prev.map((row, i) => (i === idx ? { ...row, [key]: val } : row))
    );
  };

  const removeSlot = (idx) => {
    setScreenTimetable((prev) =>
      prev.length > 1 ? prev.filter((_, i) => i !== idx) : prev
    );
  };

  const finalPricePreview = Math.round(
    Number(form.basePrice || 0) * Number(form.priceMultiplier || 1)
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setMsg({ type: "", text: "" });
    try {
      const res = await createBookMovie({
        ...form,
        basePrice: Number(form.basePrice),
        priceMultiplier: Number(form.priceMultiplier),
        screenTimetable,
      });
      setMsg({
        type: "success",
        text: res.message || "Movie timetable booked!",
      });
      setForm(INITIAL_FORM);
      setScreenTimetable([
        { screenNumber: "Screen 1", format: "2D", timeSlot: "10:00 AM" },
      ]);
      setReloadTick((t) => t + 1);
    } catch (err) {
      setMsg({
        type: "error",
        text: err?.response?.data?.message || "Failed to book movie",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-[1280px] px-4 pt-8 sm:px-6">
      <div className="mb-6">
        <p className="text-xs font-bold uppercase tracking-widest text-[#AF734A]">
          Management — Movie Timetable
        </p>
        <h1 className="mt-1 font-serif text-3xl font-bold text-[#3B271D]">
          Book Movie & Screen Timetable
        </h1>
        <p className="mt-1 text-sm text-[#7A5A44]">
          Configure Premium/Normal movies, book date, dynamic day-type pricing
          (Normal, Release Date, Special Day like 15th August), and 2D/3D screen
          timetable.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-5 rounded-2xl border border-[#C0A891]/70 bg-[#FFFAF1] p-6 shadow-sm space-y-4"
        >
          <div className="flex items-center gap-2">
            <PlusCircle className="h-5 w-5 text-[#AF734A]" />
            <h2 className="font-serif text-xl font-bold text-[#3B271D]">
              New Movie Timetable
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
              Select Theater (Admin Registered) *
            </label>
            <select
              required
              value={form.theaterId}
              onChange={(e) => setForm({ ...form, theaterId: e.target.value })}
              className="w-full rounded-xl border border-[#C0A891] bg-white px-3.5 py-2 text-sm"
            >
              <option value="">
                {theaters.length === 0
                  ? "No theaters booked by Admin yet"
                  : "-- Choose Theater --"}
              </option>
              {theaters.map((t) => (
                <option key={t._id} value={t._id}>
                  {t.theaterName} ({t.noOfScreens} screens · {t.city || "N/A"})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-bold text-[#3B271D]">
                Movie Title *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Pushpa 2"
                value={form.movieTitle}
                onChange={(e) =>
                  setForm({ ...form, movieTitle: e.target.value })
                }
                className="w-full rounded-xl border border-[#C0A891] bg-white px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-[#3B271D]">
                Movie Section *
              </label>
              <select
                value={form.movieCategory}
                onChange={(e) =>
                  setForm({ ...form, movieCategory: e.target.value })
                }
                className="w-full rounded-xl border border-[#C0A891] bg-white px-3.5 py-2 text-sm"
              >
                <option value="NORMAL">Normal Movie</option>
                <option value="PREMIUM">Premium Movie</option>
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-[#3B271D]">
              Book Date *
            </label>
            <input
              type="date"
              required
              value={form.bookDate}
              onChange={(e) => setForm({ ...form, bookDate: e.target.value })}
              className="w-full rounded-xl border border-[#C0A891] bg-white px-3.5 py-2 text-sm"
            />
          </div>

          {/* Price Alter Section */}
          <div className="rounded-xl border border-[#C0A891]/70 bg-[#EFE0BB]/35 p-3.5 space-y-3">
            <p className="flex items-center gap-1.5 text-xs font-bold text-[#3B271D]">
              <Sparkles className="h-4 w-4 text-[#AF734A]" /> Price Alter
              Section
            </p>
            <select
              value={form.dayType}
              onChange={(e) => handleDayTypeChange(e.target.value)}
              className="w-full rounded-xl border border-[#C0A891] bg-white px-3 py-2 text-sm"
            >
              {DAY_TYPES.map((d) => (
                <option key={d.value} value={d.value}>
                  {d.label}
                </option>
              ))}
            </select>

            {form.dayType === "SPECIAL_DAY" && (
              <input
                type="text"
                placeholder="Special Day Name (e.g. 15th August)"
                value={form.specialDayLabel}
                onChange={(e) =>
                  setForm({ ...form, specialDayLabel: e.target.value })
                }
                className="w-full rounded-xl border border-[#C0A891] bg-white px-3 py-2 text-sm"
              />
            )}

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-[11px] font-bold text-[#7A5A44]">
                  Base Price (₹)
                </label>
                <input
                  type="number"
                  min="0"
                  required
                  value={form.basePrice}
                  onChange={(e) =>
                    setForm({ ...form, basePrice: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#C0A891] bg-white px-3 py-1.5 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-bold text-[#7A5A44]">
                  Price Pump Multiplier
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="0.5"
                  required
                  value={form.priceMultiplier}
                  onChange={(e) =>
                    setForm({ ...form, priceMultiplier: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#C0A891] bg-white px-3 py-1.5 text-sm"
                />
              </div>
            </div>
            <p className="text-xs font-bold text-[#3B271D]">
              Final Ticket Price: {formatINR(finalPricePreview)}
            </p>
          </div>

          {/* Screen Timetable */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-[#3B271D]">
                Screen Timetable (2D / 3D) *
              </label>
              <button
                type="button"
                onClick={addScreenSlot}
                className="inline-flex items-center gap-1 rounded-lg bg-[#EFE0BB] px-2.5 py-1 text-xs font-bold text-[#3B271D]"
              >
                <Plus className="h-3.5 w-3.5" /> Add Screen
              </button>
            </div>
            {screenTimetable.map((slot, idx) => (
              <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                <input
                  type="text"
                  required
                  placeholder="Screen 1"
                  value={slot.screenNumber}
                  onChange={(e) =>
                    updateSlot(idx, "screenNumber", e.target.value)
                  }
                  className="col-span-4 rounded-xl border border-[#C0A891] bg-white px-2.5 py-1.5 text-xs"
                />
                <select
                  value={slot.format}
                  onChange={(e) => updateSlot(idx, "format", e.target.value)}
                  className="col-span-3 rounded-xl border border-[#C0A891] bg-white px-2 py-1.5 text-xs font-bold"
                >
                  <option value="2D">2D</option>
                  <option value="3D">3D</option>
                </select>
                <input
                  type="text"
                  required
                  placeholder="10:00 AM"
                  value={slot.timeSlot}
                  onChange={(e) => updateSlot(idx, "timeSlot", e.target.value)}
                  className="col-span-4 rounded-xl border border-[#C0A891] bg-white px-2.5 py-1.5 text-xs"
                />
                <button
                  type="button"
                  onClick={() => removeSlot(idx)}
                  className="col-span-1 text-red-600 hover:text-red-800"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#7A5A44] px-4 py-2.5 text-sm font-bold text-[#FFFAF1] hover:bg-[#AF734A]"
          >
            {submitting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Film className="h-4 w-4" />
            )}
            Save Movie Timetable
          </button>
        </form>

        <div className="lg:col-span-7 space-y-4">
          <h2 className="font-serif text-xl font-bold text-[#3B271D]">
            Scheduled Movie Timetables ({movies.length})
          </h2>
          {loading ? (
            <div className="flex justify-center py-12 text-sm text-[#7A5A44]">
              <Loader2 className="mr-2 h-5 w-5 animate-spin" /> Loading...
            </div>
          ) : movies.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#C0A891] p-10 text-center text-sm text-[#7A5A44]">
              No movie timetables booked yet.
            </div>
          ) : (
            movies.map((m) => (
              <div
                key={m._id}
                className="rounded-2xl border border-[#C0A891]/70 bg-white p-5 shadow-sm"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-serif text-lg font-bold text-[#3B271D]">
                      {m.movieTitle}{" "}
                      <span className="ml-1 rounded-full bg-[#EFE0BB] px-2.5 py-0.5 text-[11px] font-bold text-[#7A5A44]">
                        {m.movieCategory}
                      </span>
                    </h3>
                    <p className="mt-0.5 text-xs text-[#7A5A44]">
                      Theater: <strong>{m.theaterId?.theaterName}</strong> ·{" "}
                      <Calendar className="inline h-3.5 w-3.5" />{" "}
                      {new Date(m.bookDate).toLocaleDateString()}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      await deleteBookMovie(m._id);
                      setReloadTick((t) => t + 1);
                    }}
                    className="rounded-lg border border-red-200 p-1.5 text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                <div className="mt-3 flex flex-wrap gap-2 text-xs">
                  <span className="rounded-lg bg-[#FFFAF1] px-2.5 py-1 font-semibold">
                    Day: {m.dayType}
                    {m.specialDayLabel ? ` (${m.specialDayLabel})` : ""}
                  </span>
                  <span className="rounded-lg bg-[#EFE0BB]/55 px-2.5 py-1 font-bold text-[#3B271D]">
                    Ticket Price: {formatINR(m.finalTicketPrice)} (x
                    {m.priceMultiplier})
                  </span>
                </div>

                <div className="mt-3 flex flex-wrap gap-2">
                  {(m.screenTimetable || []).map((s, i) => (
                    <span
                      key={i}
                      className="rounded-lg border border-[#C0A891]/60 bg-[#FFFAF1] px-2.5 py-1 text-xs font-semibold text-[#3B271D]"
                    >
                      {s.screenNumber} · <strong>{s.format}</strong> ·{" "}
                      {s.timeSlot}
                    </span>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
