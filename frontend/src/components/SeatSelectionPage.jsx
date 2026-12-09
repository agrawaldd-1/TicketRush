import React, { useMemo, useState } from "react";
import {
  ArrowLeft,
  Calendar,
  Clock,
  Lock,
  MapPin,
  Sparkles,
  CheckCircle2,
  Armchair,
  Building2,
  Ticket,
  Minus,
  Plus,
  Layers,
} from "lucide-react";
import { EventArtwork } from "./BrandAssets";
import { generateSeatMatrix, generateVenueSections, formatINR } from "../data/mockData";

export default function SeatSelectionPage({
  event,
  selectedVenueId,
  selectedShowId,
  onSelectVenueShow,
  heldItems,
  onToggleSeat,
  onUpdateSectionQty,
  holdSecondsLeft,
  onProceedCheckout,
  onBack,
}) {
  const isMovie = event.category === "MOVIE";
  const venues = event.venues || [];
  const activeVenue =
    venues.find((v) => v.venueId === selectedVenueId) || venues[0];
  const activeShow =
    (activeVenue?.shows || []).find((s) => s.id === selectedShowId) ||
    activeVenue?.shows?.[0];

  const [formatFilter, setFormatFilter] = useState("ALL");
  const [maxLimitNotice, setMaxLimitNotice] = useState(false);

  const seatMatrix = useMemo(
    () => (isMovie && activeShow ? generateSeatMatrix(activeShow) : []),
    [isMovie, activeShow]
  );

  const venueSections = useMemo(
    () => (!isMovie && activeShow ? generateVenueSections(activeShow, event.category) : []),
    [isMovie, activeShow, event.category]
  );

  const mins = String(Math.floor(holdSecondsLeft / 60)).padStart(2, "0");
  const secs = String(holdSecondsLeft % 60).padStart(2, "0");

  const totalHeldCount = heldItems.reduce((sum, item) => sum + (item.quantity || 1), 0);
  const subtotal = heldItems.reduce(
    (sum, item) => sum + item.price * (item.quantity || 1),
    0
  );

  const triggerLimitNotice = () => {
    setMaxLimitNotice(true);
    setTimeout(() => setMaxLimitNotice(false), 2600);
  };

  const handleSeatClick = (seat) => {
    if (seat.status === "BOOKED" || seat.status === "LOCKED") return;
    const isAlreadySelected = heldItems.some((s) => s.id === seat.id);
    if (!isAlreadySelected && totalHeldCount >= 6) {
      triggerLimitNotice();
      return;
    }
    onToggleSeat(seat, activeShow, activeVenue, event);
  };

  const handleSectionDelta = (section, delta) => {
    if (delta > 0 && totalHeldCount >= 6) {
      triggerLimitNotice();
      return;
    }
    onUpdateSectionQty(section, delta, activeShow, activeVenue, event);
  };

  return (
    <div className="mx-auto w-full max-w-[1280px] px-4 sm:px-6">
      {/* Top Back Bar */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          className="inline-flex items-center gap-2 rounded-xl border border-tr-tan bg-tr-moonrise px-4 py-2.5 text-sm font-semibold text-tr-brown transition hover:border-tr-ochre hover:bg-tr-ivory-soft"
          onClick={onBack}
        >
          <ArrowLeft size={16} />
          Back to Explore
        </button>

        {totalHeldCount > 0 && (
          <div className="inline-flex items-center gap-2 rounded-full border border-tr-sand bg-tr-sand/20 px-3.5 py-1.5 text-xs font-bold text-tr-amber-ink">
            <Clock size={14} />
            Temporary Hold Active • Expires in{" "}
            <strong className="font-mono">
              {mins}:{secs}
            </strong>
          </div>
        )}
      </div>

      {/* Movie / Event Overview Banner */}
      <div className="mb-6 grid grid-cols-1 items-center gap-5 rounded-[20px] border border-tr-tan bg-tr-moonrise p-5 shadow-tr-card md:grid-cols-[200px_1fr]">
        <div className="h-[220px] overflow-hidden rounded-2xl border border-tr-tan">
          <EventArtwork
            artType={event.artType}
            title={event.title}
            portrait={isMovie}
          />
        </div>

        <div>
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-tr-ochre px-2.5 py-1 text-[11px] font-bold text-tr-white">
              {event.badge}
            </span>
            <span className="rounded-full bg-tr-brown px-2.5 py-1 text-[11px] font-bold text-tr-white">
              {event.metricPrimary} • {event.metricSecondary}
            </span>
            <span className="text-xs font-semibold text-tr-espresso">
              {event.durationMinutes} mins • {event.language.join(", ")}
            </span>
          </div>

          <h1 className="font-display mb-1.5 text-2xl font-bold text-tr-brown sm:text-3xl">
            {event.title}
          </h1>

          <p className="mb-3.5 text-sm leading-relaxed text-tr-espresso">
            {event.description}
          </p>

          {/* Format Filter Pills */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-tr-brown">
              {isMovie ? "Filter Format:" : "Experience Type:"}
            </span>
            {["ALL", ...(event.formats || [])].map((fmt) => (
              <button
                key={fmt}
                type="button"
                className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${
                  formatFilter === fmt
                    ? "border-tr-ochre bg-tr-ochre text-tr-white"
                    : "border-tr-tan bg-tr-white text-tr-espresso hover:border-tr-ochre"
                }`}
                onClick={() => setFormatFilter(fmt)}
              >
                {fmt === "ALL" ? "All Formats" : fmt}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* STEP 1: SELECT THEATER / VENUE & SHOWTIME */}
      <section className="mb-6 rounded-[20px] border border-tr-tan bg-tr-surface p-5 shadow-tr-card">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display m-0 text-xl font-bold text-tr-brown">
              1. Select {isMovie ? "Theater" : "Venue"} &amp; {isMovie ? "Showtime" : "Session"}
            </h2>
            <p className="mt-0.5 text-xs text-tr-espresso">
              {isMovie
                ? "Ticket prices vary by theater, screen format, and seat tier. Click a showtime to pick seats."
                : "Pass prices vary by venue, stage layout, and section zone. Click a session to pick your section."}
            </p>
          </div>

          <div className="flex items-center gap-3 text-xs text-tr-espresso">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-tr-ochre" /> Available
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-tr-sand" /> Fast Filling
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-tr-tan" /> Sold Out
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-3">
          {venues.map((venue) => {
            const visibleShows = venue.shows.filter(
              (sh) => formatFilter === "ALL" || sh.format === formatFilter
            );
            if (visibleShows.length === 0) return null;

            return (
              <div
                key={venue.venueId}
                className="grid grid-cols-1 items-center gap-4 rounded-2xl border border-tr-tan/75 bg-tr-moonrise/60 p-4 md:grid-cols-[1.1fr_1.4fr]"
              >
                <div>
                  <div className="flex items-center gap-2 text-sm font-bold text-tr-brown sm:text-base">
                    <Building2 size={16} className="shrink-0 text-tr-ochre" />
                    {venue.venueName}
                  </div>
                  <div className="mt-0.5 flex items-center gap-1.5 text-xs text-tr-espresso">
                    <MapPin size={12} className="text-tr-chestnut" />
                    {venue.area}
                  </div>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {venue.amenities.map((am) => (
                      <span
                        key={am}
                        className="rounded-full border border-tr-tan bg-tr-white px-2 py-0.5 text-[10px] font-semibold text-tr-espresso"
                      >
                        {am}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap gap-2.5">
                  {visibleShows.map((sh) => {
                    const isSelected =
                      activeVenue?.venueId === venue.venueId &&
                      activeShow?.id === sh.id;
                    const prices = sh.tierPrices.map((t) => t.finalPrice);
                    const minP = Math.min(...prices);
                    const maxP = Math.max(...prices);
                    const isSoldOut = sh.occupancyStatus === "SOLD_OUT";
                    const isFast = sh.occupancyStatus === "FAST_FILLING";

                    return (
                      <button
                        key={sh.id}
                        type="button"
                        disabled={isSoldOut}
                        onClick={() => onSelectVenueShow(venue.venueId, sh.id)}
                        className={`min-w-[152px] rounded-xl border px-3.5 py-2 text-left transition ${
                          isSelected
                            ? "border-tr-brown bg-tr-ochre text-tr-white shadow-sm"
                            : isSoldOut
                            ? "cursor-not-allowed border-tr-tan bg-tr-tan/25 text-tr-espresso opacity-60"
                            : isFast
                            ? "border-tr-sand bg-tr-white text-tr-brown hover:border-tr-ochre"
                            : "border-tr-tan bg-tr-white text-tr-brown hover:border-tr-ochre"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-sm font-bold">{sh.time}</span>
                          <span
                            className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                              isSelected
                                ? "bg-tr-white/20 text-tr-white"
                                : isSoldOut
                                ? "bg-tr-tan/40 text-tr-espresso"
                                : isFast
                                ? "bg-tr-sand/20 text-tr-amber-ink"
                                : "bg-tr-moonrise text-tr-brown"
                            }`}
                          >
                            {sh.format}
                          </span>
                        </div>
                        <div
                          className={`mt-1 text-[11px] font-semibold ${
                            isSelected ? "text-tr-moonrise" : "text-tr-espresso"
                          }`}
                        >
                          {sh.dateLabel} • {formatINR(minP)}–{formatINR(maxP)}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* STEP 2: MOVIE SEAT MAP OR LIVE EVENT SECTION PICKER */}
      {activeVenue && activeShow && (
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[1.35fr_1fr]">
          {isMovie ? (
            /* MOVIE: INDIVIDUAL SEAT MAP */
            <div className="rounded-[20px] border border-tr-tan bg-tr-surface p-5 shadow-tr-card">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2.5">
                <div>
                  <h2 className="font-display m-0 text-xl font-bold text-tr-brown">
                    2. Choose Seats — {activeVenue.venueName}
                  </h2>
                  <p className="mt-1 text-xs text-tr-espresso">
                    {activeShow.dateLabel} at {activeShow.time} • {activeShow.screen} (
                    {activeShow.format})
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3 text-xs text-tr-espresso">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-3.5 w-3.5 rounded border border-tr-tan bg-tr-white" />
                    Available
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-3.5 w-3.5 rounded border border-tr-brown bg-tr-ochre" />
                    Selected
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-3.5 w-3.5 rounded border border-tr-sand bg-tr-sand/35" />
                    Hold/Locked
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-3.5 w-3.5 rounded bg-tr-tan opacity-60" />
                    Sold
                  </span>
                </div>
              </div>

              {maxLimitNotice && (
                <div className="mb-3.5 rounded-xl border border-tr-sand bg-tr-sand/15 px-3.5 py-2.5 text-xs font-semibold text-tr-brown">
                  Maximum 6 seats can be held in a single reservation.
                </div>
              )}

              <div className="mb-4 text-center">
                <div className="mx-auto mb-2 h-5 w-4/5 max-w-[520px] rounded-t-[100%] border-t-4 border-tr-chestnut bg-gradient-to-b from-tr-ochre/20 to-transparent" />
                <span className="text-[11px] font-bold tracking-[0.14em] text-tr-espresso uppercase">
                  SCREEN THIS WAY
                </span>
              </div>

              <div className="flex flex-col items-center gap-2.5 overflow-x-auto px-1 py-3">
                {seatMatrix.map((rowGroup, idx) => {
                  const prevTier = idx > 0 ? seatMatrix[idx - 1].tierName : null;
                  const showTierDivider = rowGroup.tierName !== prevTier;

                  return (
                    <React.Fragment key={rowGroup.row}>
                      {showTierDivider && (
                        <div
                          className={`flex w-full items-center justify-between border-b border-dashed border-tr-tan px-3 pb-1 text-xs font-bold text-tr-chestnut ${
                            idx === 0 ? "mt-0" : "mt-2"
                          }`}
                        >
                          <span>{rowGroup.tierName}</span>
                          <span>{formatINR(rowGroup.price)}</span>
                        </div>
                      )}

                      <div className="flex items-center gap-1.5">
                        <span className="font-mono w-6 text-center text-xs font-bold text-tr-espresso">
                          {rowGroup.row}
                        </span>
                        {rowGroup.seats.map((seat) => {
                          const isSelected = heldItems.some((s) => s.id === seat.id);
                          const seatStyle = isSelected
                            ? "border-tr-brown bg-tr-ochre text-tr-white shadow-sm"
                            : seat.status === "LOCKED"
                            ? "cursor-not-allowed border-tr-sand bg-tr-sand/30 text-tr-amber-ink"
                            : seat.status === "BOOKED"
                            ? "cursor-not-allowed border-tr-tan bg-tr-tan text-tr-white opacity-55"
                            : "border-tr-tan bg-tr-white text-tr-brown hover:-translate-y-0.5 hover:border-tr-ochre";

                          return (
                            <React.Fragment key={seat.id}>
                              <button
                                type="button"
                                className={`font-mono grid h-8 w-8.5 place-items-center rounded-t-lg rounded-b-sm border text-[11px] font-semibold transition ${seatStyle}`}
                                disabled={seat.status === "BOOKED" || seat.status === "LOCKED"}
                                onClick={() => handleSeatClick(seat)}
                                title={`${seat.seatLabel} • ${seat.tierName} • ${formatINR(seat.price)}`}
                              >
                                {seat.status === "LOCKED" ? <Lock size={11} /> : seat.col}
                              </button>
                              {seat.aisleAfter && <span className="w-4" />}
                            </React.Fragment>
                          );
                        })}
                        <span className="font-mono w-6 text-center text-xs font-bold text-tr-espresso">
                          {rowGroup.row}
                        </span>
                      </div>
                    </React.Fragment>
                  );
                })}
              </div>
            </div>
          ) : (
            /* LIVE EVENT: SECTION-BASED SELECTION (NO INDIVIDUAL SEATS) */
            <div className="rounded-[20px] border border-tr-tan bg-tr-surface p-5 shadow-tr-card">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2.5">
                <div>
                  <h2 className="font-display m-0 text-xl font-bold text-tr-brown">
                    2. Choose Section &amp; Passes — {activeVenue.venueName}
                  </h2>
                  <p className="mt-1 text-xs text-tr-espresso">
                    {activeShow.dateLabel} at {activeShow.time} • {activeShow.screen} •{" "}
                    General / Zone admission (no fixed seat numbers)
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-tr-tan bg-tr-moonrise px-3 py-1 text-xs font-bold text-tr-brown">
                  <Layers size={13} className="text-tr-ochre" />
                  Section Admission
                </span>
              </div>

              {maxLimitNotice && (
                <div className="mb-3.5 rounded-xl border border-tr-sand bg-tr-sand/15 px-3.5 py-2.5 text-xs font-semibold text-tr-brown">
                  Maximum 6 passes can be held across sections in a single order.
                </div>
              )}

              {/* Visual Stage & Section Zone Diagram */}
              <div className="mb-5 rounded-2xl border border-tr-tan/75 bg-tr-moonrise/45 p-4">
                <div className="mx-auto mb-3 w-2/3 rounded-b-2xl bg-tr-brown py-2 text-center text-xs font-bold tracking-[0.16em] text-tr-white uppercase">
                  {event.category === "SPORTS" ? "PLAYING FIELD / PITCH" : "MAIN STAGE"}
                </div>
                <div className="flex flex-col items-center gap-2">
                  {venueSections.map((sec, idx) => {
                    const held = heldItems.find((h) => h.id === sec.id);
                    const qty = held?.quantity || 0;
                    const widthPct = Math.min(100, 62 + idx * 12);
                    const isSoldOut = sec.status === "SOLD_OUT";
                    return (
                      <div
                        key={`map-${sec.id}`}
                        style={{ width: `${widthPct}%` }}
                        className={`flex items-center justify-between rounded-xl border px-3.5 py-2 text-xs font-bold transition ${
                          qty > 0
                            ? "border-tr-brown bg-tr-ochre text-tr-white shadow-sm"
                            : isSoldOut
                            ? "border-tr-tan bg-tr-tan/35 text-tr-espresso opacity-60"
                            : "border-tr-tan bg-tr-white text-tr-brown"
                        }`}
                      >
                        <span>
                          {sec.sectionName}
                          {qty > 0 ? ` (${qty} selected)` : ""}
                        </span>
                        <span className="font-mono">{formatINR(sec.price)}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Section Pass Cards with Quantity Steppers */}
              <div className="flex flex-col gap-3">
                {venueSections.map((sec) => {
                  const held = heldItems.find((h) => h.id === sec.id);
                  const qty = held?.quantity || 0;
                  const isSoldOut = sec.status === "SOLD_OUT";
                  const isFast = sec.status === "FAST_FILLING";

                  return (
                    <div
                      key={sec.id}
                      className={`flex flex-wrap items-center justify-between gap-4 rounded-2xl border p-4 transition ${
                        qty > 0
                          ? "border-tr-ochre bg-tr-ivory-soft"
                          : "border-tr-tan bg-tr-white"
                      }`}
                    >
                      <div className="min-w-[200px] flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="m-0 text-base font-bold text-tr-brown">
                            {sec.sectionName}
                          </h3>
                          {isSoldOut ? (
                            <span className="rounded-full border border-tr-tan bg-tr-tan/30 px-2 py-0.5 text-[10px] font-bold text-tr-espresso">
                              Sold Out
                            </span>
                          ) : isFast ? (
                            <span className="rounded-full border border-tr-sand bg-tr-sand/20 px-2 py-0.5 text-[10px] font-bold text-tr-amber-ink">
                              Fast Filling • {sec.remaining} passes left
                            </span>
                          ) : (
                            <span className="rounded-full bg-tr-ochre/15 px-2 py-0.5 text-[10px] font-bold text-tr-ochre">
                              Available
                            </span>
                          )}
                        </div>
                        <p className="mt-1 mb-0 text-xs text-tr-espresso">{sec.perk}</p>
                      </div>

                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <div className="text-base font-extrabold text-tr-brown">
                            {formatINR(sec.price)}
                          </div>
                          <div className="text-[11px] text-tr-espresso">per pass</div>
                        </div>

                        <div className="inline-flex items-center gap-2 rounded-xl border border-tr-tan bg-tr-moonrise px-2 py-1">
                          <button
                            type="button"
                            disabled={qty === 0}
                            onClick={() => handleSectionDelta(sec, -1)}
                            className="grid h-7 w-7 place-items-center rounded-lg bg-tr-white text-tr-brown transition hover:bg-tr-ochre hover:text-tr-white disabled:cursor-not-allowed disabled:opacity-45"
                            aria-label={`Remove ${sec.sectionName} pass`}
                          >
                            <Minus size={14} />
                          </button>
                          <span className="font-mono min-w-[20px] text-center text-sm font-bold text-tr-brown">
                            {qty}
                          </span>
                          <button
                            type="button"
                            disabled={isSoldOut}
                            onClick={() => handleSectionDelta(sec, 1)}
                            className="grid h-7 w-7 place-items-center rounded-lg bg-tr-chestnut text-tr-white transition hover:bg-tr-ochre disabled:cursor-not-allowed disabled:bg-tr-tan"
                            aria-label={`Add ${sec.sectionName} pass`}
                          >
                            <Plus size={14} />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Right: Summary & Proceed CTA */}
          <div className="rounded-[20px] border border-tr-tan bg-tr-moonrise p-5 shadow-tr-card lg:sticky lg:top-[92px]">
            <div className="mb-3.5 flex items-center gap-2">
              {isMovie ? (
                <Armchair size={18} className="text-tr-ochre" />
              ) : (
                <Ticket size={18} className="text-tr-ochre" />
              )}
              <h3 className="font-display m-0 text-xl font-bold text-tr-brown">
                {isMovie ? "Seat Reservation" : "Section Pass Summary"}
              </h3>
            </div>

            <div className="mb-3.5 rounded-2xl border border-tr-tan bg-tr-white p-3.5">
              <div className="mb-1 text-sm font-bold text-tr-brown">{event.title}</div>
              <div className="text-xs font-semibold text-tr-ochre">{activeVenue.venueName}</div>
              <div className="mt-0.5 flex items-center gap-1.5 text-xs text-tr-espresso">
                <Calendar size={12} />
                {activeShow.dateLabel} at {activeShow.time} • {activeShow.screen}
              </div>
            </div>

            {heldItems.length === 0 ? (
              <div className="mb-4 rounded-2xl border border-dashed border-tr-tan bg-tr-white/60 px-3.5 py-6 text-center">
                <Sparkles size={20} className="mx-auto mb-1.5 text-tr-ochre" />
                <div className="text-sm font-semibold text-tr-brown">
                  {isMovie ? "No seats selected yet" : "No section passes selected"}
                </div>
                <div className="mt-1 text-xs text-tr-espresso">
                  {isMovie
                    ? `Tap any seat on ${activeVenue.venueName}'s map to lock it for 10 minutes.`
                    : `Use + to add passes in any section at ${activeVenue.venueName}.`}
                </div>
              </div>
            ) : (
              <div className="mb-4 flex flex-col gap-2">
                {heldItems.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between rounded-xl border border-tr-tan bg-tr-white px-3 py-2 text-sm"
                  >
                    <div>
                      {item.kind === "SECTION" ? (
                        <>
                          <strong className="text-tr-brown">{item.sectionName}</strong>{" "}
                          <span className="text-tr-espresso">× {item.quantity}</span>
                        </>
                      ) : (
                        <>
                          <strong className="font-mono text-tr-brown">{item.seatLabel}</strong>{" "}
                          <span className="text-tr-espresso">• {item.tierName}</span>
                        </>
                      )}
                    </div>
                    <strong className="text-tr-brown">
                      {formatINR(item.price * (item.quantity || 1))}
                    </strong>
                  </div>
                ))}

                <div className="mt-1 rounded-2xl border border-tr-sand bg-tr-sand/15 p-3">
                  <div className="flex items-center justify-between text-xs font-bold text-tr-amber-ink">
                    <span className="inline-flex items-center gap-1.5">
                      <Clock size={14} />
                      {isMovie ? "Seat Hold Timer" : "Pass Hold Timer"}
                    </span>
                    <span className="font-mono">
                      {mins}:{secs}
                    </span>
                  </div>
                  <div className="mt-1 text-xs text-tr-espresso">
                    {isMovie
                      ? "Seats are locked exclusively for you until checkout completes."
                      : "Section passes are reserved for you until checkout completes."}
                  </div>
                </div>
              </div>
            )}

            <div className="mb-4 flex items-center justify-between border-t border-tr-tan pt-3">
              <span className="text-sm font-semibold text-tr-espresso">
                {isMovie ? "Seats" : "Passes"} Subtotal ({totalHeldCount})
              </span>
              <span className="text-xl font-extrabold text-tr-brown">
                {formatINR(subtotal)}
              </span>
            </div>

            <button
              type="button"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-tr-chestnut px-5 py-3.5 text-sm font-bold text-tr-white shadow-md transition hover:bg-tr-ochre disabled:cursor-not-allowed disabled:bg-tr-tan disabled:shadow-none"
              disabled={totalHeldCount === 0}
              onClick={onProceedCheckout}
            >
              <CheckCircle2 size={17} />
              Proceed to Checkout
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
