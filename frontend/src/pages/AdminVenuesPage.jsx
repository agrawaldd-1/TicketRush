import React, { useEffect, useState } from "react";
import {
  Building2,
  CheckCircle2,
  Loader2,
  MapPin,
  PlusCircle,
  Search,
  ToggleLeft,
  ToggleRight,
} from "lucide-react";
import {
  getVenuesByCity,
  registerVenue,
  toggleVenueListing,
} from "../services/adminService.js";

const MARKET_TIERS = ["BUDGET", "STANDARD", "PREMIUM", "LUXURY"];

const INITIAL_FORM = {
  name: "",
  city: "",
  address: "",
  organizerId: "",
  pricingMultiplier: "1.0",
  marketTier: "STANDARD",
  isListed: true,
};

export default function AdminVenuesPage() {
  const [cityQuery, setCityQuery] = useState("");
  const [listingFilter, setListingFilter] = useState("all");
  const [appliedFilter, setAppliedFilter] = useState({ city: "", isListed: "all" });

  const [venues, setVenues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState("");
  const [reloadTick, setReloadTick] = useState(0);

  const [form, setForm] = useState(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [formMessage, setFormMessage] = useState({ type: "", text: "" });
  const [togglingId, setTogglingId] = useState("");

  useEffect(() => {
    let active = true;
    const params = {};
    if (appliedFilter.city.trim()) {
      params.city = appliedFilter.city.trim();
    }
    if (appliedFilter.isListed !== "all") {
      params.isListed = appliedFilter.isListed;
    }

    getVenuesByCity(params)
      .then((res) => {
        if (!active) return;
        setVenues(res.venues || []);
        setFetchError("");
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setFetchError(err.response?.data?.message || "Failed to fetch venues.");
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [appliedFilter, reloadTick]);

  const handleApplyFilter = (e) => {
    e.preventDefault();
    setLoading(true);
    setFetchError("");
    setAppliedFilter({ city: cityQuery, isListed: listingFilter });
  };

  const handleResetFilter = () => {
    setCityQuery("");
    setListingFilter("all");
    setLoading(true);
    setFetchError("");
    setAppliedFilter({ city: "", isListed: "all" });
  };

  const handleFormChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleCreateVenue = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setFormMessage({ type: "", text: "" });

    try {
      const payload = {
        name: form.name.trim(),
        city: form.city.trim(),
        address: form.address.trim(),
        pricingMultiplier: Number(form.pricingMultiplier) || 1.0,
        marketTier: form.marketTier,
        isListed: form.isListed,
      };
      if (form.organizerId.trim()) {
        payload.organizerId = form.organizerId.trim();
      }

      const res = await registerVenue(payload);
      setFormMessage({
        type: "success",
        text: res.message || "Venue registered successfully.",
      });
      setForm(INITIAL_FORM);
      setLoading(true);
      setReloadTick((t) => t + 1);
    } catch (err) {
      setFormMessage({
        type: "error",
        text: err.response?.data?.message || "Could not register venue.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleListing = async (venue) => {
    setTogglingId(venue._id);
    setFetchError("");
    try {
      const res = await toggleVenueListing(venue._id, { isListed: !venue.isListed });
      setVenues((prev) =>
        prev.map((item) => (item._id === venue._id ? res.venue : item))
      );
    } catch (err) {
      setFetchError(err.response?.data?.message || "Failed to update venue listing.");
    } finally {
      setTogglingId("");
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
      {/* Header */}
      <div className="rounded-2xl border border-[#C0A891]/60 bg-[#EFE0BB]/55 p-6">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#AF734A]/15 px-3 py-1 text-xs font-semibold tracking-wide text-[#AF734A] uppercase">
          <Building2 className="h-3.5 w-3.5" />
          City-Wise Venues &amp; Pricing Multiplier
        </span>
        <h1 className="mt-2 font-serif text-2xl font-bold text-[#3B271D] sm:text-3xl">
          Theaters &amp; Event Places
        </h1>
        <p className="mt-1 text-sm text-[#7A5A44]">
          Register theaters, auditoriums, or concert venues per city, configure market pricing multipliers, and control live listing status.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Registration Form */}
        <section className="rounded-2xl border border-[#C0A891]/60 bg-[#FFFAF1] p-6 lg:col-span-4">
          <div className="flex items-center gap-2 border-b border-[#C0A891]/50 pb-4">
            <PlusCircle className="h-5 w-5 text-[#AF734A]" />
            <h2 className="font-serif text-lg font-bold text-[#3B271D]">
              Register New Venue
            </h2>
          </div>

          <form onSubmit={handleCreateVenue} className="mt-5 space-y-4">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#3B271D] uppercase">
                Venue / Theater Name *
              </label>
              <input
                type="text"
                name="name"
                required
                value={form.name}
                onChange={handleFormChange}
                placeholder="e.g. Cinepolis VR Mall"
                className="w-full rounded-xl border border-[#C0A891] bg-[#FFFAF1] px-3.5 py-2.5 text-sm text-[#3B271D] placeholder:text-[#C0A891] focus:border-[#AF734A] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#3B271D] uppercase">
                  City *
                </label>
                <input
                  type="text"
                  name="city"
                  required
                  value={form.city}
                  onChange={handleFormChange}
                  placeholder="Nagpur"
                  className="w-full rounded-xl border border-[#C0A891] bg-[#FFFAF1] px-3.5 py-2.5 text-sm text-[#3B271D] placeholder:text-[#C0A891] focus:border-[#AF734A] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[#3B271D] uppercase">
                  Market Tier
                </label>
                <select
                  name="marketTier"
                  value={form.marketTier}
                  onChange={handleFormChange}
                  className="w-full rounded-xl border border-[#C0A891] bg-[#FFFAF1] px-3 py-2.5 text-sm text-[#3B271D] focus:border-[#AF734A] focus:outline-none"
                >
                  {MARKET_TIERS.map((tier) => (
                    <option key={tier} value={tier}>
                      {tier}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#3B271D] uppercase">
                Full Address *
              </label>
              <textarea
                name="address"
                required
                rows={2}
                value={form.address}
                onChange={handleFormChange}
                placeholder="Medical Square, Rambagh Road, Nagpur"
                className="w-full rounded-xl border border-[#C0A891] bg-[#FFFAF1] px-3.5 py-2 text-sm text-[#3B271D] placeholder:text-[#C0A891] focus:border-[#AF734A] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#3B271D] uppercase">
                  Price Multiplier
                </label>
                <input
                  type="number"
                  name="pricingMultiplier"
                  step="0.05"
                  min="0.5"
                  max="5"
                  value={form.pricingMultiplier}
                  onChange={handleFormChange}
                  className="w-full rounded-xl border border-[#C0A891] bg-[#FFFAF1] px-3.5 py-2.5 font-mono text-sm text-[#3B271D] focus:border-[#AF734A] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[#3B271D] uppercase">
                  Organizer ID (Opt)
                </label>
                <input
                  type="text"
                  name="organizerId"
                  value={form.organizerId}
                  onChange={handleFormChange}
                  placeholder="Defaults to you"
                  className="w-full rounded-xl border border-[#C0A891] bg-[#FFFAF1] px-3 py-2.5 text-sm text-[#3B271D] placeholder:text-[#C0A891] focus:border-[#AF734A] focus:outline-none"
                />
              </div>
            </div>

            <label className="flex cursor-pointer items-center gap-2.5 rounded-xl bg-[#EFE0BB]/45 px-3.5 py-2.5 text-sm font-medium text-[#3B271D]">
              <input
                type="checkbox"
                name="isListed"
                checked={form.isListed}
                onChange={handleFormChange}
                className="h-4 w-4 accent-[#AF734A]"
              />
              List venue immediately for shows
            </label>

            {formMessage.text && (
              <div
                className={`rounded-xl border px-3.5 py-2.5 text-xs font-medium ${
                  formMessage.type === "success"
                    ? "border-[#AF734A]/50 bg-[#EFE0BB]/60 text-[#3B271D]"
                    : "border-[#C7934E] bg-[#C7934E]/15 text-[#3B271D]"
                }`}
              >
                {formMessage.text}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#7A5A44] px-4 py-2.5 text-sm font-semibold text-[#FFFAF1] transition hover:bg-[#AF734A] disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Registering...
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-4 w-4" />
                  Register Venue
                </>
              )}
            </button>
          </form>
        </section>

        {/* Venues Directory */}
        <section className="space-y-4 lg:col-span-8">
          <form
            onSubmit={handleApplyFilter}
            className="flex flex-col gap-3 rounded-2xl border border-[#C0A891]/60 bg-[#FFFAF1] p-4 sm:flex-row sm:items-center"
          >
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#7A5A44]" />
              <input
                type="text"
                value={cityQuery}
                onChange={(e) => setCityQuery(e.target.value)}
                placeholder="Filter by city (e.g. Nagpur, Mumbai, Pune)..."
                className="w-full rounded-xl border border-[#C0A891] bg-[#FFFAF1] py-2 pr-3 pl-10 text-sm text-[#3B271D] placeholder:text-[#C0A891] focus:border-[#AF734A] focus:outline-none"
              />
            </div>

            <select
              value={listingFilter}
              onChange={(e) => setListingFilter(e.target.value)}
              className="rounded-xl border border-[#C0A891] bg-[#FFFAF1] px-3 py-2 text-sm text-[#3B271D] focus:border-[#AF734A] focus:outline-none"
            >
              <option value="all">All Statuses</option>
              <option value="true">Listed Only</option>
              <option value="false">Delisted Only</option>
            </select>

            <div className="flex gap-2">
              <button
                type="submit"
                className="rounded-xl bg-[#3B271D] px-4 py-2 text-sm font-semibold text-[#FFFAF1] transition hover:bg-[#7A5A44]"
              >
                Search
              </button>
              <button
                type="button"
                onClick={handleResetFilter}
                className="rounded-xl border border-[#C0A891] px-3.5 py-2 text-sm font-semibold text-[#7A5A44] transition hover:bg-[#EFE0BB]/50"
              >
                Reset
              </button>
            </div>
          </form>

          {fetchError && (
            <div className="rounded-xl border border-[#C7934E] bg-[#C7934E]/15 px-4 py-3 text-sm font-medium text-[#3B271D]">
              {fetchError}
            </div>
          )}

          {loading ? (
            <div className="flex min-h-[260px] items-center justify-center rounded-2xl border border-[#C0A891]/60 bg-[#FFFAF1]">
              <div className="flex items-center gap-2 text-sm font-medium text-[#7A5A44]">
                <Loader2 className="h-5 w-5 animate-spin text-[#AF734A]" />
                Loading city venues...
              </div>
            </div>
          ) : venues.length === 0 ? (
            <div className="rounded-2xl border border-[#C0A891]/60 bg-[#FFFAF1] px-6 py-12 text-center">
              <p className="text-sm font-semibold text-[#3B271D]">
                No venues matched your filter.
              </p>
              <p className="mt-1 text-xs text-[#7A5A44]">
                Use the registration form on the left to add a new theater or event place.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {venues.map((venue) => {
                const isUpdating = togglingId === venue._id;
                return (
                  <div
                    key={venue._id}
                    className="flex flex-col justify-between gap-4 rounded-2xl border border-[#C0A891]/60 bg-[#FFFAF1] p-5 transition hover:border-[#AF734A]/60 sm:flex-row sm:items-center"
                  >
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-serif text-lg font-bold text-[#3B271D]">
                          {venue.name}
                        </h3>
                        <span className="rounded-full bg-[#EFE0BB] px-2.5 py-0.5 text-xs font-bold text-[#3B271D]">
                          {venue.marketTier}
                        </span>
                        <span className="rounded-full bg-[#AF734A]/15 px-2.5 py-0.5 font-mono text-xs font-semibold text-[#AF734A]">
                          {venue.pricingMultiplier}x rate
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            venue.isListed
                              ? "bg-[#3B271D] text-[#FFFAF1]"
                              : "bg-[#C7934E]/25 text-[#3B271D]"
                          }`}
                        >
                          {venue.isListed ? "Listed" : "Delisted"}
                        </span>
                      </div>

                      <p className="flex items-center gap-1.5 text-sm text-[#7A5A44]">
                        <MapPin className="h-3.5 w-3.5 shrink-0 text-[#AF734A]" />
                        <span>
                          <strong className="text-[#3B271D]">{venue.city}</strong> — {venue.address}
                        </span>
                      </p>

                      {venue.organizerId && typeof venue.organizerId === "object" && (
                        <p className="text-xs text-[#7A5A44]">
                          Organizer: {venue.organizerId.name} ({venue.organizerId.email})
                        </p>
                      )}
                    </div>

                    <button
                      type="button"
                      disabled={isUpdating}
                      onClick={() => handleToggleListing(venue)}
                      className={`inline-flex shrink-0 items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition disabled:opacity-60 ${
                        venue.isListed
                          ? "border-[#C7934E] bg-[#C7934E]/15 text-[#3B271D] hover:bg-[#C7934E]/30"
                          : "border-[#7A5A44] bg-[#7A5A44] text-[#FFFAF1] hover:bg-[#AF734A]"
                      }`}
                    >
                      {isUpdating ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : venue.isListed ? (
                        <ToggleRight className="h-4 w-4 text-[#AF734A]" />
                      ) : (
                        <ToggleLeft className="h-4 w-4" />
                      )}
                      {venue.isListed ? "Delist Venue" : "List Venue"}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
