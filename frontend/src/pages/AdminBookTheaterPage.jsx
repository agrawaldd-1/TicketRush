import React, { useEffect, useState } from "react";
import {
  Armchair,
  Clapperboard,
  Clock,
  IndianRupee,
  Loader2,
  MapPin,
  Monitor,
  PlusCircle,
  Search,
  Trash2,
} from "lucide-react";
import {
  createBookTheater,
  deleteBookTheater,
  getBookTheaters,
  updateBookTheater,
} from "../services/adminService.js";
import { formatINR } from "../utils/formatters.js";

const SCREEN_FORMATS = ["2D", "3D", "IMAX", "4DX", "DOLBY_ATMOS"];
const BOOKING_STATUSES = [
  "PENDING",
  "CONFIRMED",
  "ACTIVE",
  "CANCELLED",
  "COMPLETED",
];

const INITIAL_FORM = {
  theaterName: "",
  city: "",
  address: "",
  noOfScreens: "4",
  averageMoviePrice: "250",
  noOfTimeSlots: "5",
  noOfSeatArrangementsPerSection: "3",
  noOfSeats: "180",
  theaterRentalCost: "15000",
  screenFormats: ["2D", "3D"],
  movieTimeSlots: "10:00 AM, 01:30 PM, 05:00 PM, 09:00 PM",
  reserved3DScreens: "Screen 2",
  ownerEmail: "",
  contactPhone: "",
  notes: "",
};

export default function AdminBookTheaterPage() {
  const [form, setForm] = useState(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [formMessage, setFormMessage] = useState({ type: "", text: "" });
  const [theaters, setTheaters] = useState([]);
  const [summary, setSummary] = useState({
    totalTheaters: 0,
    totalScreens: 0,
    totalSeats: 0,
    totalEstimatedDailyRevenue: 0,
  });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    let active = true;
    const params = {};
    if (search.trim()) params.search = search.trim();
    if (statusFilter) params.status = statusFilter;

    getBookTheaters(params)
      .then((res) => {
        if (!active) return;
        setTheaters(res.bookedTheaters || []);
        setSummary(res.summary || {});
        setLoading(false);
      })
      .catch(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [search, statusFilter, reloadTick]);

  const toggleFormat = (fmt) => {
    setForm((prev) => {
      const exists = prev.screenFormats.includes(fmt);
      const next = exists
        ? prev.screenFormats.filter((f) => f !== fmt)
        : [...prev.screenFormats, fmt];
      return { ...prev, screenFormats: next.length ? next : ["2D"] };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setFormMessage({ type: "", text: "" });
    try {
      const res = await createBookTheater({
        ...form,
        noOfScreens: Number(form.noOfScreens),
        averageMoviePrice: Number(form.averageMoviePrice),
        noOfTimeSlots: Number(form.noOfTimeSlots),
        noOfSeatArrangementsPerSection: Number(
          form.noOfSeatArrangementsPerSection
        ),
        noOfSeats: Number(form.noOfSeats),
        theaterRentalCost: Number(form.theaterRentalCost || 0),
        movieTimeSlots: form.movieTimeSlots
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        reserved3DScreens: form.reserved3DScreens
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
      });
      setFormMessage({
        type: "success",
        text: res.message || "Theater booked successfully!",
      });
      setForm(INITIAL_FORM);
      setReloadTick((t) => t + 1);
    } catch (err) {
      setFormMessage({
        type: "error",
        text: err?.response?.data?.message || "Failed to book theater",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-[1280px] px-4 pt-8 sm:px-6">
      <div className="mb-6">
        <p className="text-xs font-bold uppercase tracking-widest text-[#AF734A]">
          Admin Theater Setup
        </p>
        <h1 className="mt-1 font-serif text-3xl font-bold text-[#3B271D]">
          Book Theater
        </h1>
      </div>

      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-[#C0A891]/60 bg-[#EFE0BB]/45 p-5">
          <p className="text-xs font-semibold text-[#7A5A44]">Theaters</p>
          <p className="mt-2 font-serif text-2xl font-bold text-[#3B271D]">
            {summary.totalTheaters || 0}
          </p>
        </div>
        <div className="rounded-2xl border border-[#C0A891]/60 bg-[#EFE0BB]/45 p-5">
          <p className="text-xs font-semibold text-[#7A5A44]">Total Screens</p>
          <p className="mt-2 font-serif text-2xl font-bold text-[#3B271D]">
            {summary.totalScreens || 0}
          </p>
        </div>
        <div className="rounded-2xl border border-[#C0A891]/60 bg-[#EFE0BB]/45 p-5">
          <p className="text-xs font-semibold text-[#7A5A44]">Seats / Screen Sum</p>
          <p className="mt-2 font-serif text-2xl font-bold text-[#3B271D]">
            {summary.totalSeats || 0}
          </p>
        </div>
        <div className="rounded-2xl border border-[#C0A891]/60 bg-[#EFE0BB]/45 p-5">
          <p className="text-xs font-semibold text-[#7A5A44]">Est. Daily Gross</p>
          <p className="mt-2 font-serif text-2xl font-bold text-[#3B271D]">
            {formatINR(summary.totalEstimatedDailyRevenue || 0)}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-5 rounded-2xl border border-[#C0A891]/70 bg-[#FFFAF1] p-6 shadow-sm space-y-3"
        >
          <div className="flex items-center gap-2">
            <PlusCircle className="h-5 w-5 text-[#AF734A]" />
            <h2 className="font-serif text-xl font-bold text-[#3B271D]">
              Create Book Theater
            </h2>
          </div>

          {formMessage.text && (
            <div
              className={`rounded-xl px-4 py-2.5 text-xs font-semibold ${
                formMessage.type === "success"
                  ? "bg-emerald-100 text-emerald-800"
                  : "bg-red-100 text-red-800"
              }`}
            >
              {formMessage.text}
            </div>
          )}

          <input
            type="text"
            required
            placeholder="Theater Name *"
            value={form.theaterName}
            onChange={(e) => setForm({ ...form, theaterName: e.target.value })}
            className="w-full rounded-xl border border-[#C0A891] bg-white px-3.5 py-2 text-sm"
          />

          <div className="grid grid-cols-2 gap-3">
            <input
              type="text"
              placeholder="City"
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
              className="rounded-xl border border-[#C0A891] bg-white px-3.5 py-2 text-sm"
            />
            <input
              type="number"
              min="1"
              required
              placeholder="No. of Screens"
              value={form.noOfScreens}
              onChange={(e) =>
                setForm({ ...form, noOfScreens: e.target.value })
              }
              className="rounded-xl border border-[#C0A891] bg-white px-3.5 py-2 text-sm"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <input
              type="number"
              min="0"
              required
              placeholder="Avg Movie Price"
              value={form.averageMoviePrice}
              onChange={(e) =>
                setForm({ ...form, averageMoviePrice: e.target.value })
              }
              className="rounded-xl border border-[#C0A891] bg-white px-3.5 py-2 text-sm"
            />
            <input
              type="number"
              min="1"
              required
              placeholder="No. of Time Slots"
              value={form.noOfTimeSlots}
              onChange={(e) =>
                setForm({ ...form, noOfTimeSlots: e.target.value })
              }
              className="rounded-xl border border-[#C0A891] bg-white px-3.5 py-2 text-sm"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <input
              type="number"
              min="1"
              required
              placeholder="Arrangements / Section"
              value={form.noOfSeatArrangementsPerSection}
              onChange={(e) =>
                setForm({
                  ...form,
                  noOfSeatArrangementsPerSection: e.target.value,
                })
              }
              className="rounded-xl border border-[#C0A891] bg-white px-3.5 py-2 text-sm"
            />
            <input
              type="number"
              min="1"
              required
              placeholder="No. of Seats"
              value={form.noOfSeats}
              onChange={(e) => setForm({ ...form, noOfSeats: e.target.value })}
              className="rounded-xl border border-[#C0A891] bg-white px-3.5 py-2 text-sm"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {SCREEN_FORMATS.map((fmt) => (
              <button
                key={fmt}
                type="button"
                onClick={() => toggleFormat(fmt)}
                className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${
                  form.screenFormats.includes(fmt)
                    ? "bg-[#7A5A44] text-[#FFFAF1]"
                    : "border border-[#C0A891] bg-white text-[#7A5A44]"
                }`}
              >
                {fmt}
              </button>
            ))}
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-[#3B271D]">
              Theater Owner Email *
            </label>
            <input
              type="email"
              required
              placeholder="owner@theater.com"
              value={form.ownerEmail}
              onChange={(e) => setForm({ ...form, ownerEmail: e.target.value })}
              className="w-full rounded-xl border border-[#C0A891] bg-white px-3.5 py-2 text-sm"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-[#3B271D]">
              Movie Time Slots (comma separated)
            </label>
            <input
              type="text"
              placeholder="10:00 AM, 01:30 PM, 05:00 PM, 09:00 PM"
              value={form.movieTimeSlots}
              onChange={(e) =>
                setForm({ ...form, movieTimeSlots: e.target.value })
              }
              className="w-full rounded-xl border border-[#C0A891] bg-white px-3.5 py-2 text-sm"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-[#3B271D]">
              Reserved 3D Screens (always preserved for 3D)
            </label>
            <input
              type="text"
              placeholder="e.g. Screen 2, Screen 4"
              value={form.reserved3DScreens}
              onChange={(e) =>
                setForm({ ...form, reserved3DScreens: e.target.value })
              }
              className="w-full rounded-xl border border-[#C0A891] bg-white px-3.5 py-2 text-sm"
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
              <Clapperboard className="h-4 w-4" />
            )}
            Book Theater
          </button>
        </form>

        <div className="lg:col-span-7 space-y-4">
          <div className="flex gap-3 rounded-2xl border border-[#C0A891]/60 bg-[#EFE0BB]/35 p-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-[#7A5A44]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search theater..."
                className="w-full rounded-xl border border-[#C0A891] bg-white py-2 pl-9 pr-3 text-sm"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-xl border border-[#C0A891] bg-white px-3 py-2 text-sm"
            >
              <option value="">All Statuses</option>
              {BOOKING_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>

          {loading ? (
            <div className="flex justify-center py-12 text-sm text-[#7A5A44]">
              <Loader2 className="mr-2 h-5 w-5 animate-spin" /> Loading...
            </div>
          ) : (
            theaters.map((item) => (
              <div
                key={item._id}
                className="rounded-2xl border border-[#C0A891]/70 bg-white p-5 shadow-sm"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-serif text-lg font-bold text-[#3B271D]">
                      {item.theaterName}
                    </h3>
                    {item.city && (
                      <p className="flex items-center gap-1 text-xs text-[#7A5A44]">
                        <MapPin className="h-3.5 w-3.5" /> {item.city}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <select
                      value={item.bookingStatus}
                      onChange={async (e) => {
                        await updateBookTheater(item._id, {
                          bookingStatus: e.target.value,
                        });
                        setReloadTick((t) => t + 1);
                      }}
                      className="rounded-lg border border-[#C0A891] bg-[#FFFAF1] px-2 py-1 text-xs font-bold"
                    >
                      {BOOKING_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={async () => {
                        await deleteBookTheater(item._id);
                        setReloadTick((t) => t + 1);
                      }}
                      className="rounded-lg border border-red-200 p-1.5 text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
                <div className="mt-3 grid grid-cols-3 gap-2 text-xs">
                  <div className="rounded-lg bg-[#FFFAF1] p-2">
                    <Monitor className="inline h-3.5 w-3.5 mr-1" />
                    {item.noOfScreens} Screens
                  </div>
                  <div className="rounded-lg bg-[#FFFAF1] p-2">
                    <IndianRupee className="inline h-3.5 w-3.5 mr-1" />
                    {formatINR(item.averageMoviePrice)}
                  </div>
                  <div className="rounded-lg bg-[#FFFAF1] p-2">
                    <Clock className="inline h-3.5 w-3.5 mr-1" />
                    {item.noOfTimeSlots} Slots
                  </div>
                  <div className="rounded-lg bg-[#FFFAF1] p-2">
                    <Armchair className="inline h-3.5 w-3.5 mr-1" />
                    {item.noOfSeatArrangementsPerSection} Sections
                  </div>
                  <div className="rounded-lg bg-[#FFFAF1] p-2">
                    {item.noOfSeats} Seats
                  </div>
                  <div className="rounded-lg bg-[#EFE0BB]/50 p-2 font-bold">
                    Gross: {formatINR(item.estimatedDailyRevenue)}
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
