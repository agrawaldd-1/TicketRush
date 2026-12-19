import React, { useEffect, useMemo, useState } from "react";
import {
  Calendar,
  Film,
  Loader2,
  MapPin,
  Plus,
  PlusCircle,
  Sparkles,
  Trash2,
} from "lucide-react";
import {
  createBookMovie,
  deleteBookMovie,
  getBookMovies,
  getMovies,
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
  movieId: "",
  movieCategory: "NORMAL",
  bookDate: "",
  dayType: "NORMAL_DAY",
  specialDayLabel: "",
  priceMultiplier: "1.0",
};

export default function ManagementBookMoviePage() {
  const [form, setForm] = useState(INITIAL_FORM);
  const [selectedCities, setSelectedCities] = useState([]);
  // Map of theaterId -> custom basePrice string
  const [selectedTheaters, setSelectedTheaters] = useState({});
  const [screenTimetable, setScreenTimetable] = useState([
    { screenNumber: "Screen 1", format: "2D", timeSlot: "10:00 AM" },
  ]);

  const [cities, setCities] = useState([]);
  const [allTheaters, setAllTheaters] = useState([]);
  const [runningMovies, setRunningMovies] = useState([]);
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [msg, setMsg] = useState({ type: "", text: "" });
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    let active = true;
    Promise.all([
      getRegisteredTheaters(),
      getBookMovies(),
      getMovies({ isRunning: true }),
    ])
      .then(([thRes, mvRes, runRes]) => {
        if (!active) return;
        const fetchedCities = thRes.cities || [];
        const fetchedTheaters = thRes.theaters || [];
        setCities(fetchedCities);
        setAllTheaters(fetchedTheaters);
        setMovies(mvRes.movies || []);
        setRunningMovies(runRes.movies || []);
        setLoading(false);
      })
      .catch(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [reloadTick]);

  // Filter theaters by selected cities (if any city checked; otherwise show all)
  const visibleTheaters = useMemo(() => {
    if (selectedCities.length === 0) return allTheaters;
    return allTheaters.filter((t) =>
      selectedCities.includes((t.city || "").toLowerCase())
    );
  }, [allTheaters, selectedCities]);

  const allCitiesSelected =
    cities.length > 0 && selectedCities.length === cities.length;

  const toggleSelectAllCities = () => {
    if (allCitiesSelected) {
      setSelectedCities([]);
    } else {
      setSelectedCities([...cities]);
    }
  };

  const toggleCity = (city) => {
    setSelectedCities((prev) =>
      prev.includes(city) ? prev.filter((c) => c !== city) : [...prev, city]
    );
  };

  const allVisibleTheatersSelected =
    visibleTheaters.length > 0 &&
    visibleTheaters.every((t) => selectedTheaters[t._id] !== undefined);

  const toggleSelectAllTheaters = () => {
    if (allVisibleTheatersSelected) {
      setSelectedTheaters((prev) => {
        const next = { ...prev };
        for (const t of visibleTheaters) delete next[t._id];
        return next;
      });
    } else {
      setSelectedTheaters((prev) => {
        const next = { ...prev };
        for (const t of visibleTheaters) {
          if (next[t._id] === undefined) {
            next[t._id] = String(t.averageMoviePrice ?? 250);
          }
        }
        return next;
      });
    }
  };

  const toggleTheater = (theater) => {
    setSelectedTheaters((prev) => {
      const next = { ...prev };
      if (next[theater._id] !== undefined) {
        delete next[theater._id];
      } else {
        next[theater._id] = String(theater.averageMoviePrice ?? 250);
      }
      return next;
    });
  };

  const updateTheaterPrice = (theaterId, priceValue) => {
    setSelectedTheaters((prev) => ({
      ...prev,
      [theaterId]: priceValue,
    }));
  };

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

  const selectedEntries = Object.entries(selectedTheaters);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (selectedEntries.length === 0) {
      setMsg({
        type: "error",
        text: "Please select at least one theater using checkboxes.",
      });
      return;
    }

    setSubmitting(true);
    setMsg({ type: "", text: "" });
    try {
      const theatersPayload = selectedEntries.map(([theaterId, basePrice]) => ({
        theaterId,
        basePrice: Number(basePrice || 0),
      }));

      const res = await createBookMovie({
        cities: selectedCities,
        theaters: theatersPayload,
        movieId: form.movieId,
        movieCategory: form.movieCategory,
        bookDate: form.bookDate,
        dayType: form.dayType,
        specialDayLabel: form.specialDayLabel,
        priceMultiplier: Number(form.priceMultiplier),
        screenTimetable,
      });
      setMsg({
        type: "success",
        text: res.message || "Movie timetable booked!",
      });
      setForm(INITIAL_FORM);
      setSelectedCities([]);
      setSelectedTheaters({});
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

  const mult = Number(form.priceMultiplier || 1.0);

  return (
    <div className="mx-auto max-w-[1280px] px-4 pt-8 sm:px-6">
      <div className="mb-6">
        <p className="text-xs font-bold uppercase tracking-widest text-[#AF734A]">
          Management — Movie Timetable
        </p>
        <h1 className="mt-1 font-serif text-3xl font-bold text-[#3B271D]">
          Book Movie & Release Theaters
        </h1>
        <p className="mt-1 text-sm text-[#7A5A44]">
          Select cities & theaters with checkboxes, customize each theater's
          base ticket price, apply day-type price alter, and configure 2D/3D
          screen timetable.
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

          {/* City Checkboxes + Select All Cities */}
          <div className="rounded-xl border border-[#C0A891]/70 bg-white p-3.5 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#3B271D]">
                Select Cities ({selectedCities.length}/{cities.length})
              </span>
              {cities.length > 0 && (
                <label className="flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#EFE0BB] px-2.5 py-1 text-xs font-bold text-[#3B271D]">
                  <input
                    type="checkbox"
                    checked={allCitiesSelected}
                    onChange={toggleSelectAllCities}
                    className="h-3.5 w-3.5 accent-[#7A5A44]"
                  />
                  Select All Cities
                </label>
              )}
            </div>

            {cities.length === 0 ? (
              <p className="text-xs text-[#7A5A44]">
                No cities found. Ask Admin to book/register a theater first.
              </p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {cities.map((city) => {
                  const checked = selectedCities.includes(city);
                  return (
                    <label
                      key={city}
                      className={`flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs capitalize transition ${
                        checked
                          ? "border-[#7A5A44] bg-[#EFE0BB]/50 font-bold text-[#3B271D]"
                          : "border-[#C0A891]/60 bg-[#FFFAF1] text-[#7A5A44]"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleCity(city)}
                        className="h-3.5 w-3.5 accent-[#7A5A44]"
                      />
                      {city}
                    </label>
                  );
                })}
              </div>
            )}
          </div>

          {/* Theater Checkboxes + Select All Theaters + Per-Theater Base Price */}
          <div className="rounded-xl border border-[#C0A891]/70 bg-white p-3.5 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#3B271D]">
                Select Theaters ({selectedEntries.length}/
                {visibleTheaters.length})
              </span>
              {visibleTheaters.length > 0 && (
                <label className="flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#EFE0BB] px-2.5 py-1 text-xs font-bold text-[#3B271D]">
                  <input
                    type="checkbox"
                    checked={allVisibleTheatersSelected}
                    onChange={toggleSelectAllTheaters}
                    className="h-3.5 w-3.5 accent-[#7A5A44]"
                  />
                  Select All Theaters
                </label>
              )}
            </div>

            {visibleTheaters.length === 0 ? (
              <p className="text-xs text-[#7A5A44]">
                No theaters available. Ask Admin to book/register a theater
                first.
              </p>
            ) : (
              <div className="max-h-48 space-y-2 overflow-y-auto pr-1">
                {visibleTheaters.map((t) => {
                  const checked = selectedTheaters[t._id] !== undefined;
                  const customPrice =
                    selectedTheaters[t._id] ?? String(t.averageMoviePrice ?? 250);
                  const finalP = Math.round(Number(customPrice || 0) * mult);
                  return (
                    <div
                      key={t._id}
                      className={`rounded-lg border p-2.5 text-xs transition ${
                        checked
                          ? "border-[#7A5A44] bg-[#EFE0BB]/40 text-[#3B271D]"
                          : "border-[#C0A891]/50 bg-[#FFFAF1] text-[#7A5A44]"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <label className="flex cursor-pointer items-center gap-2 font-semibold">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleTheater(t)}
                            className="h-4 w-4 accent-[#7A5A44]"
                          />
                          <span>{t.theaterName}</span>
                        </label>
                        <span className="text-[11px] capitalize">
                          {t.city || "N/A"} · {t.noOfScreens} scr
                        </span>
                      </div>
                      {(t.reserved3DScreens?.length > 0 ||
                        t.movieTimeSlots?.length > 0) && (
                        <p className="mt-1 text-[10px] text-[#7A5A44]">
                          {t.reserved3DScreens?.length > 0 &&
                            `3D Reserved: ${t.reserved3DScreens.join(", ")}`}
                          {t.reserved3DScreens?.length > 0 &&
                            t.movieTimeSlots?.length > 0 &&
                            " · "}
                          {t.movieTimeSlots?.length > 0 &&
                            `Slots: ${t.movieTimeSlots.join(", ")}`}
                        </p>
                      )}

                      {checked && (
                        <div className="mt-2 flex items-center justify-between gap-2 border-t border-[#C0A891]/40 pt-2">
                          <div className="flex items-center gap-1.5">
                            <span className="text-[11px] font-semibold text-[#7A5A44]">
                              Base ₹:
                            </span>
                            <input
                              type="number"
                              min="0"
                              value={customPrice}
                              onChange={(e) =>
                                updateTheaterPrice(t._id, e.target.value)
                              }
                              className="w-20 rounded-lg border border-[#C0A891] bg-white px-2 py-1 text-xs font-bold text-[#3B271D]"
                            />
                          </div>
                          <span className="text-[11px] font-bold text-[#3B271D]">
                            Final: {formatINR(finalP)}
                          </span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-bold text-[#3B271D]">
                Current Running Movie *
              </label>
              <select
                required
                value={form.movieId}
                onChange={(e) => setForm({ ...form, movieId: e.target.value })}
                className="w-full rounded-xl border border-[#C0A891] bg-white px-3.5 py-2 text-sm"
              >
                <option value="">
                  {runningMovies.length === 0
                    ? "No running movies (create one first)"
                    : "-- Select Running Movie --"}
                </option>
                {runningMovies.map((rm) => (
                  <option key={rm._id} value={rm._id}>
                    {rm.title}
                  </option>
                ))}
              </select>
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
              <Sparkles className="h-4 w-4 text-[#AF734A]" /> Day-Type Price
              Alter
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

            <div>
              <label className="mb-1 block text-[11px] font-bold text-[#7A5A44]">
                Price Pump Multiplier (applies to each theater's base price)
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
                    <p className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-[#7A5A44]">
                      {m.cities?.length > 0 && (
                        <span className="inline-flex items-center gap-1 capitalize">
                          <MapPin className="h-3.5 w-3.5" />{" "}
                          {m.cities.join(", ")}
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5" />{" "}
                        {new Date(m.bookDate).toLocaleDateString()}
                      </span>
                      <span>
                        · {m.dayType}
                        {m.specialDayLabel ? ` (${m.specialDayLabel})` : ""} · x
                        {m.priceMultiplier}
                      </span>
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

                <div className="mt-3 flex flex-wrap gap-2">
                  {(m.theaters || []).map((t, i) => (
                    <span
                      key={t.theaterId || i}
                      className="rounded-lg bg-[#EFE0BB]/60 px-2.5 py-1 text-xs font-bold text-[#3B271D]"
                    >
                      {t.theaterName} ({t.city || "N/A"}):{" "}
                      {formatINR(t.basePrice)} → {formatINR(t.finalPrice)}
                    </span>
                  ))}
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
