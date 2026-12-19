import React, { useEffect, useState } from "react";
import {
  Clapperboard,
  Clock,
  IndianRupee,
  Loader2,
  MapPin,
  Monitor,
  PlusCircle,
  Search,
  Trash2,
  Armchair,
} from "lucide-react";
import {
  getAvailableTheaters,
  createBookTheater,
  deleteBookTheater,
  getBookTheaters,
  updateBookTheater,
} from "../services/organizerService.js";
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
  venueId: "",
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
  amenities: "Parking, Food Court, Dolby Atmos",
  contactPhone: "",
  contactEmail: "",
  notes: "",
};

export default function OrganizerBookTheaterPage() {
  const [form, setForm] = useState(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [formMessage, setFormMessage] = useState({ type: "", text: "" });

  const [theaters, setTheaters] = useState([]);
  const [availableTheaters, setAvailableTheaters] = useState([]);
  const [summary, setSummary] = useState({
    totalTheaters: 0,
    totalScreens: 0,
    totalSeats: 0,
    totalEstimatedDailyRevenue: 0,
  });
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    let active = true;
    getAvailableTheaters()
      .then((res) => {
        if (active) setAvailableTheaters(res.theaters || []);
      })
      .catch(() => {
        if (active) setAvailableTheaters([]);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    const params = {};
    if (search.trim()) params.search = search.trim();
    if (statusFilter) params.status = statusFilter;

    getBookTheaters(params)
      .then((res) => {
        if (!active) return;
        setTheaters(res.bookedTheaters || []);
        setSummary(
          res.summary || {
            totalTheaters: 0,
            totalScreens: 0,
            totalSeats: 0,
            totalEstimatedDailyRevenue: 0,
          }
        );
        setFetchError("");
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setFetchError(
          err?.response?.data?.message || "Failed to load booked theaters"
        );
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [search, statusFilter, reloadTick]);

  const handleSelectTheater = (venueId) => {
    const selected = availableTheaters.find((v) => v._id === venueId);
    if (!selected) {
      setForm((prev) => ({
        ...prev,
        venueId: "",
        theaterName: "",
        city: "",
        address: "",
      }));
      return;
    }
    setForm((prev) => ({
      ...prev,
      venueId: selected._id,
      theaterName: selected.name,
      city: selected.city || "",
      address: selected.address || "",
    }));
  };

  const toggleFormat = (fmt) => {
    setForm((prev) => {
      const exists = prev.screenFormats.includes(fmt);
      const next = exists
        ? prev.screenFormats.filter((f) => f !== fmt)
        : [...prev.screenFormats, fmt];
      return { ...prev, screenFormats: next.length ? next : ["2D"] };
    });
  };

  const estimatedCapacity =
    Number(form.noOfScreens || 0) *
    Number(form.noOfTimeSlots || 0) *
    Number(form.noOfSeats || 0);
  const estimatedRevenue =
    estimatedCapacity * Number(form.averageMoviePrice || 0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setFormMessage({ type: "", text: "" });

    try {
      const payload = {
        venueId: form.venueId || null,
        theaterName: form.theaterName.trim(),
        city: form.city.trim(),
        address: form.address.trim(),
        noOfScreens: Number(form.noOfScreens),
        averageMoviePrice: Number(form.averageMoviePrice),
        noOfTimeSlots: Number(form.noOfTimeSlots),
        noOfSeatArrangementsPerSection: Number(
          form.noOfSeatArrangementsPerSection
        ),
        noOfSeats: Number(form.noOfSeats),
        theaterRentalCost: Number(form.theaterRentalCost || 0),
        screenFormats: form.screenFormats,
        amenities: form.amenities
          .split(",")
          .map((a) => a.trim())
          .filter(Boolean),
        contactPhone: form.contactPhone.trim(),
        contactEmail: form.contactEmail.trim(),
        notes: form.notes.trim(),
      };

      const res = await createBookTheater(payload);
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

  const handleStatusChange = async (id, bookingStatus) => {
    try {
      await updateBookTheater(id, { bookingStatus });
      setReloadTick((t) => t + 1);
    } catch (err) {
      setFetchError(
        err?.response?.data?.message || "Failed to update booking status"
      );
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteBookTheater(id);
      setReloadTick((t) => t + 1);
    } catch (err) {
      setFetchError(
        err?.response?.data?.message || "Failed to delete theater booking"
      );
    }
  };

  return (
    <div className="mx-auto max-w-[1280px] px-4 pt-8 sm:px-6">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-[#AF734A]">
            Organizer Theater Booking
          </p>
          <h1 className="mt-1 font-serif text-3xl font-bold text-[#3B271D]">
            Book Theater & Screen Configuration
          </h1>
          <p className="mt-1 text-sm text-[#7A5A44]">
            Configure theater screens, average ticket price, daily time slots,
            seat arrangements per section, and total seating capacity.
          </p>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-[#C0A891]/60 bg-[#EFE0BB]/45 p-5">
          <p className="text-xs font-semibold text-[#7A5A44]">Booked Theaters</p>
          <p className="mt-2 font-serif text-2xl font-bold text-[#3B271D]">
            {summary.totalTheaters}
          </p>
        </div>
        <div className="rounded-2xl border border-[#C0A891]/60 bg-[#EFE0BB]/45 p-5">
          <p className="text-xs font-semibold text-[#7A5A44]">Total Screens</p>
          <p className="mt-2 font-serif text-2xl font-bold text-[#3B271D]">
            {summary.totalScreens}
          </p>
        </div>
        <div className="rounded-2xl border border-[#C0A891]/60 bg-[#EFE0BB]/45 p-5">
          <p className="text-xs font-semibold text-[#7A5A44]">
            Seats Per Screen Sum
          </p>
          <p className="mt-2 font-serif text-2xl font-bold text-[#3B271D]">
            {summary.totalSeats}
          </p>
        </div>
        <div className="rounded-2xl border border-[#C0A891]/60 bg-[#EFE0BB]/45 p-5">
          <p className="text-xs font-semibold text-[#7A5A44]">
            Est. Daily Gross Revenue
          </p>
          <p className="mt-2 font-serif text-2xl font-bold text-[#3B271D]">
            {formatINR(summary.totalEstimatedDailyRevenue)}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Booking Form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-5 rounded-2xl border border-[#C0A891]/70 bg-[#FFFAF1] p-6 shadow-sm"
        >
          <div className="mb-4 flex items-center gap-2">
            <PlusCircle className="h-5 w-5 text-[#AF734A]" />
            <h2 className="font-serif text-xl font-bold text-[#3B271D]">
              New Theater Booking
            </h2>
          </div>

          {formMessage.text && (
            <div
              className={`mb-4 rounded-xl px-4 py-3 text-xs font-semibold ${
                formMessage.type === "success"
                  ? "bg-emerald-100 text-emerald-800"
                  : "bg-red-100 text-red-800"
              }`}
            >
              {formMessage.text}
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label className="mb-1 block text-xs font-bold text-[#3B271D]">
                Select Registered Theater *
              </label>
              <select
                required
                value={form.venueId}
                onChange={(e) => handleSelectTheater(e.target.value)}
                className="w-full rounded-xl border border-[#C0A891] bg-white px-3.5 py-2 text-sm text-[#3B271D] focus:border-[#AF734A] focus:outline-none"
              >
                <option value="">
                  {availableTheaters.length === 0
                    ? "No listed theaters available (Admin must register first)"
                    : "-- Choose an Admin-registered theater --"}
                </option>
                {availableTheaters.map((v) => (
                  <option key={v._id} value={v._id}>
                    {v.name} — {v.city} ({v.marketTier})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-bold text-[#3B271D]">
                  City
                </label>
                <input
                  type="text"
                  readOnly
                  value={form.city}
                  placeholder="Auto-filled from theater"
                  className="w-full rounded-xl border border-[#C0A891] bg-[#EFE0BB]/30 px-3.5 py-2 text-sm text-[#7A5A44] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-[#3B271D]">
                  No. of Screens *
                </label>
                <input
                  type="number"
                  min="1"
                  required
                  value={form.noOfScreens}
                  onChange={(e) =>
                    setForm({ ...form, noOfScreens: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#C0A891] bg-white px-3.5 py-2 text-sm text-[#3B271D] focus:border-[#AF734A] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-bold text-[#3B271D]">
                  Avg Movie Price (₹) *
                </label>
                <input
                  type="number"
                  min="0"
                  required
                  value={form.averageMoviePrice}
                  onChange={(e) =>
                    setForm({ ...form, averageMoviePrice: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#C0A891] bg-white px-3.5 py-2 text-sm text-[#3B271D] focus:border-[#AF734A] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-[#3B271D]">
                  No. of Time Slots *
                </label>
                <input
                  type="number"
                  min="1"
                  required
                  value={form.noOfTimeSlots}
                  onChange={(e) =>
                    setForm({ ...form, noOfTimeSlots: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#C0A891] bg-white px-3.5 py-2 text-sm text-[#3B271D] focus:border-[#AF734A] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-bold text-[#3B271D]">
                  Seat Arrangements / Section *
                </label>
                <input
                  type="number"
                  min="1"
                  required
                  value={form.noOfSeatArrangementsPerSection}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      noOfSeatArrangementsPerSection: e.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-[#C0A891] bg-white px-3.5 py-2 text-sm text-[#3B271D] focus:border-[#AF734A] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-[#3B271D]">
                  No. of Seats (per screen) *
                </label>
                <input
                  type="number"
                  min="1"
                  required
                  value={form.noOfSeats}
                  onChange={(e) =>
                    setForm({ ...form, noOfSeats: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#C0A891] bg-white px-3.5 py-2 text-sm text-[#3B271D] focus:border-[#AF734A] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-[#3B271D]">
                Screen Formats
              </label>
              <div className="flex flex-wrap gap-1.5">
                {SCREEN_FORMATS.map((fmt) => {
                  const selected = form.screenFormats.includes(fmt);
                  return (
                    <button
                      key={fmt}
                      type="button"
                      onClick={() => toggleFormat(fmt)}
                      className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                        selected
                          ? "bg-[#7A5A44] text-[#FFFAF1]"
                          : "border border-[#C0A891] bg-white text-[#7A5A44]"
                      }`}
                    >
                      {fmt}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-[#3B271D]">
                Address
              </label>
              <input
                type="text"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                placeholder="Mall road, Sector 14"
                className="w-full rounded-xl border border-[#C0A891] bg-white px-3.5 py-2 text-sm text-[#3B271D] focus:border-[#AF734A] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-bold text-[#3B271D]">
                  Rental Cost (₹)
                </label>
                <input
                  type="number"
                  min="0"
                  value={form.theaterRentalCost}
                  onChange={(e) =>
                    setForm({ ...form, theaterRentalCost: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#C0A891] bg-white px-3.5 py-2 text-sm text-[#3B271D] focus:border-[#AF734A] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-[#3B271D]">
                  Contact Phone
                </label>
                <input
                  type="text"
                  value={form.contactPhone}
                  onChange={(e) =>
                    setForm({ ...form, contactPhone: e.target.value })
                  }
                  placeholder="+91 9876543210"
                  className="w-full rounded-xl border border-[#C0A891] bg-white px-3.5 py-2 text-sm text-[#3B271D] focus:border-[#AF734A] focus:outline-none"
                />
              </div>
            </div>

            <div className="rounded-xl border border-[#C0A891]/60 bg-[#EFE0BB]/45 p-3 text-xs text-[#3B271D]">
              <p className="font-bold">Live Capacity & Revenue Projection</p>
              <p className="mt-1 text-[#7A5A44]">
                Daily Capacity:{" "}
                <span className="font-bold text-[#3B271D]">
                  {estimatedCapacity.toLocaleString()} seats/day
                </span>{" "}
                | Est. Daily Gross:{" "}
                <span className="font-bold text-[#3B271D]">
                  {formatINR(estimatedRevenue)}
                </span>
              </p>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#7A5A44] px-4 py-2.5 text-sm font-bold text-[#FFFAF1] transition hover:bg-[#AF734A] disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Booking...
                </>
              ) : (
                <>
                  <Clapperboard className="h-4 w-4" /> Book Theater
                </>
              )}
            </button>
          </div>
        </form>

        {/* Booked Theaters List */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-[#C0A891]/60 bg-[#EFE0BB]/35 p-4">
            <div className="relative flex-1 min-w-[180px]">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-[#7A5A44]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search theater name or city..."
                className="w-full rounded-xl border border-[#C0A891] bg-white py-2 pl-9 pr-3 text-sm text-[#3B271D] focus:border-[#AF734A] focus:outline-none"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-xl border border-[#C0A891] bg-white px-3 py-2 text-sm text-[#3B271D] focus:border-[#AF734A] focus:outline-none"
            >
              <option value="">All Statuses</option>
              {BOOKING_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>

          {fetchError && (
            <div className="rounded-xl bg-red-100 px-4 py-3 text-sm font-medium text-red-800">
              {fetchError}
            </div>
          )}

          {loading ? (
            <div className="flex items-center justify-center py-12 text-sm text-[#7A5A44]">
              <Loader2 className="mr-2 h-5 w-5 animate-spin text-[#AF734A]" />
              Loading booked theaters...
            </div>
          ) : theaters.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#C0A891] p-10 text-center text-sm text-[#7A5A44]">
              No booked theaters yet. Use the form on the left to book one.
            </div>
          ) : (
            theaters.map((item) => (
              <div
                key={item._id}
                className="rounded-2xl border border-[#C0A891]/70 bg-white p-5 shadow-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="font-serif text-lg font-bold text-[#3B271D]">
                      {item.theaterName}
                    </h3>
                    {item.city && (
                      <p className="mt-0.5 flex items-center gap-1 text-xs text-[#7A5A44]">
                        <MapPin className="h-3.5 w-3.5" />
                        <span className="capitalize">{item.city}</span>
                        {item.address ? ` — ${item.address}` : ""}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <select
                      value={item.bookingStatus}
                      onChange={(e) =>
                        handleStatusChange(item._id, e.target.value)
                      }
                      className="rounded-lg border border-[#C0A891] bg-[#FFFAF1] px-2.5 py-1 text-xs font-bold text-[#3B271D]"
                    >
                      {BOOKING_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => handleDelete(item._id)}
                      className="rounded-lg border border-red-200 p-1.5 text-red-600 transition hover:bg-red-50"
                      title="Delete Theater Booking"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                  <div className="rounded-xl bg-[#FFFAF1] p-2.5">
                    <p className="flex items-center gap-1 text-[11px] font-semibold text-[#7A5A44]">
                      <Monitor className="h-3.5 w-3.5" /> Screens
                    </p>
                    <p className="mt-0.5 text-sm font-bold text-[#3B271D]">
                      {item.noOfScreens}
                    </p>
                  </div>
                  <div className="rounded-xl bg-[#FFFAF1] p-2.5">
                    <p className="flex items-center gap-1 text-[11px] font-semibold text-[#7A5A44]">
                      <IndianRupee className="h-3.5 w-3.5" /> Avg Price
                    </p>
                    <p className="mt-0.5 text-sm font-bold text-[#3B271D]">
                      {formatINR(item.averageMoviePrice)}
                    </p>
                  </div>
                  <div className="rounded-xl bg-[#FFFAF1] p-2.5">
                    <p className="flex items-center gap-1 text-[11px] font-semibold text-[#7A5A44]">
                      <Clock className="h-3.5 w-3.5" /> Time Slots
                    </p>
                    <p className="mt-0.5 text-sm font-bold text-[#3B271D]">
                      {item.noOfTimeSlots} / day
                    </p>
                  </div>
                  <div className="rounded-xl bg-[#FFFAF1] p-2.5">
                    <p className="flex items-center gap-1 text-[11px] font-semibold text-[#7A5A44]">
                      <Armchair className="h-3.5 w-3.5" /> Sections
                    </p>
                    <p className="mt-0.5 text-sm font-bold text-[#3B271D]">
                      {item.noOfSeatArrangementsPerSection} arrangements
                    </p>
                  </div>
                  <div className="rounded-xl bg-[#FFFAF1] p-2.5">
                    <p className="text-[11px] font-semibold text-[#7A5A44]">
                      Seats / Screen
                    </p>
                    <p className="mt-0.5 text-sm font-bold text-[#3B271D]">
                      {item.noOfSeats}
                    </p>
                  </div>
                  <div className="rounded-xl bg-[#EFE0BB]/50 p-2.5">
                    <p className="text-[11px] font-semibold text-[#7A5A44]">
                      Est. Daily Gross
                    </p>
                    <p className="mt-0.5 text-sm font-bold text-[#3B271D]">
                      {formatINR(item.estimatedDailyRevenue)}
                    </p>
                  </div>
                </div>

                {item.screenFormats?.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {item.screenFormats.map((fmt) => (
                      <span
                        key={fmt}
                        className="rounded-full bg-[#EFE0BB] px-2.5 py-0.5 text-[11px] font-bold text-[#7A5A44]"
                      >
                        {fmt}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
