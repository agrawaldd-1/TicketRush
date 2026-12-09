import React, { useState } from "react";
import {
  Calendar,
  MapPin,
  Download,
  QrCode,
  XCircle,
  Clock,
  ArrowRight,
  Ticket as TicketIcon,
  X,
} from "lucide-react";
import { EventArtwork, TicketQRCode } from "./BrandAssets";
import { formatINR } from "../data/mockData";

export default function MyTicketsPage({
  tickets,
  heldItems,
  heldContext,
  holdSecondsLeft,
  onCancelTicket,
  onResumeCheckout,
  onExplore,
}) {
  const [filterTab, setFilterTab] = useState("ALL");
  const [previewTicket, setPreviewTicket] = useState(null);

  const mins = String(Math.floor(holdSecondsLeft / 60)).padStart(2, "0");
  const secs = String(holdSecondsLeft % 60).padStart(2, "0");

  const filteredTickets = tickets.filter((t) => {
    if (filterTab === "ALL") return true;
    return t.status === filterTab;
  });

  const counts = {
    ALL: tickets.length,
    ACTIVE: tickets.filter((t) => t.status === "ACTIVE").length,
    USED: tickets.filter((t) => t.status === "USED").length,
    CANCELLED: tickets.filter((t) => t.status === "CANCELLED").length,
  };

  const handleDownloadPass = (ticket) => {
    const passLines = ticket.seats
      .map((s) => (s.label ? s.label : `${s.seatLabel} (${s.tierName})`))
      .join(", ");
    const content = `TicketRush E-Ticket Pass\n========================\nTicket Code: ${ticket.ticketCode}\nBooking Code: ${ticket.bookingCode}\nEvent: ${ticket.eventTitle}\nVenue: ${ticket.venue}, ${ticket.city}\nShowtime: ${ticket.dateLabel} at ${ticket.time}\nScreen/Stage: ${ticket.screen}\nAccess: ${passLines}\nTotal Paid: ${formatINR(ticket.totalAmount)}\nStatus: ${ticket.status}\n`;

    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${ticket.ticketCode}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mx-auto w-full max-w-[1280px] px-4 sm:px-6">
      {/* Header */}
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="mb-2 inline-flex rounded-full bg-tr-ochre px-2.5 py-1 text-[11px] font-bold text-tr-white">
            Digital Wallet
          </span>
          <h1 className="font-display m-0 text-3xl font-bold text-tr-brown">
            My Tickets &amp; Passes
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: "ALL", label: `All (${counts.ALL})` },
            { id: "ACTIVE", label: `Upcoming (${counts.ACTIVE})` },
            { id: "USED", label: `Past (${counts.USED})` },
            { id: "CANCELLED", label: `Cancelled (${counts.CANCELLED})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                filterTab === tab.id
                  ? "border-tr-ochre bg-tr-ochre text-tr-white"
                  : "border-tr-tan bg-tr-white text-tr-espresso hover:border-tr-ochre hover:text-tr-brown"
              }`}
              onClick={() => setFilterTab(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Active Hold Banner */}
      {heldItems.length > 0 && heldContext && (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3.5 rounded-2xl border border-tr-sand bg-tr-sand/15 p-3.5">
          <div className="flex items-center gap-2.5">
            <Clock size={20} className="shrink-0 text-tr-amber-ink" />
            <div>
              <div className="text-sm font-bold text-tr-brown">
                Pending Hold: {heldContext.event.title} (
                {heldItems
                  .map((s) =>
                    s.kind === "SECTION" ? `${s.sectionName} × ${s.quantity}` : s.seatLabel
                  )
                  .join(", ")}
                )
              </div>
              <div className="text-xs text-tr-espresso">
                Hold expires in{" "}
                <strong className="font-mono">
                  {mins}:{secs}
                </strong>
                . Complete checkout to issue your QR pass.
              </div>
            </div>
          </div>
          <button
            type="button"
            className="inline-flex items-center gap-1.5 rounded-xl bg-tr-chestnut px-4 py-2.5 text-sm font-bold text-tr-white shadow-sm transition hover:bg-tr-ochre"
            onClick={onResumeCheckout}
          >
            Complete Checkout <ArrowRight size={15} />
          </button>
        </div>
      )}

      {/* Tickets List */}
      {filteredTickets.length === 0 ? (
        <div className="rounded-[20px] border border-tr-tan bg-tr-moonrise px-5 py-11 text-center shadow-tr-card">
          <TicketIcon size={28} className="mx-auto mb-2.5 text-tr-ochre" />
          <h3 className="font-display mb-1.5 text-xl font-bold text-tr-brown">
            No tickets in this category
          </h3>
          <p className="mb-4 text-sm text-tr-espresso">
            Discover upcoming concerts, movies, theatre plays, and live matches.
          </p>
          <button
            type="button"
            className="rounded-xl bg-tr-chestnut px-5 py-2.5 text-sm font-bold text-tr-white shadow-sm transition hover:bg-tr-ochre"
            onClick={onExplore}
          >
            Browse Events
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {filteredTickets.map((ticket) => {
            const statusClass =
              ticket.status === "ACTIVE"
                ? "bg-tr-ochre text-tr-white"
                : ticket.status === "USED"
                ? "bg-tr-brown text-tr-white"
                : "border border-tr-tan bg-tr-tan/30 text-tr-espresso";

            return (
              <article
                key={ticket.id}
                className="grid grid-cols-1 overflow-hidden rounded-[20px] border border-tr-tan bg-tr-moonrise shadow-tr-card md:grid-cols-[200px_1fr_190px]"
              >
                {/* Left Poster Strip */}
                <div className="relative min-h-[160px]">
                  <EventArtwork artType={ticket.artType} title={ticket.eventTitle} />
                  <div className="absolute inset-0 bg-gradient-to-b from-tr-brown/20 to-tr-brown/80" />
                  <div className="absolute top-3 left-3">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-bold ${statusClass}`}
                    >
                      {ticket.status}
                    </span>
                  </div>
                  <div className="font-mono absolute right-3 bottom-3 left-3 text-xs font-semibold text-tr-white">
                    {ticket.bookingCode}
                  </div>
                </div>

                {/* Middle Ticket Info */}
                <div className="flex flex-col justify-between gap-2.5 px-5 py-4">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-bold tracking-wider text-tr-ochre uppercase">
                        {ticket.category} • {ticket.screen}
                      </span>
                      <span className="text-xs text-tr-espresso">Booked {ticket.bookedAt}</span>
                    </div>

                    <h2 className="font-display my-1.5 text-xl font-bold text-tr-brown">
                      {ticket.eventTitle}
                    </h2>

                    <div className="flex flex-wrap gap-4 text-xs text-tr-espresso sm:text-sm">
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar size={14} className="text-tr-ochre" />
                        {ticket.dateLabel} • {ticket.time}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin size={14} className="text-tr-ochre" />
                        {ticket.venue}, {ticket.city}
                      </span>
                    </div>
                  </div>

                  {/* Seats & Gate */}
                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-tr-tan/55 pt-2.5">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {ticket.seats.map((s, idx) => (
                        <span
                          key={s.seatLabel || `${s.tierName}-${idx}`}
                          className="rounded-full border border-tr-sand bg-tr-sand/20 px-2.5 py-0.5 text-[11px] font-bold text-tr-amber-ink"
                        >
                          {s.label ? s.label : `Seat ${s.seatLabel} • ${s.tierName}`}
                        </span>
                      ))}
                      <span className="ml-1 text-xs text-tr-espresso">{ticket.gate}</span>
                    </div>

                    <div className="text-base font-extrabold text-tr-brown">
                      {formatINR(ticket.totalAmount)}
                    </div>
                  </div>
                </div>

                {/* Right QR Stub */}
                <div className="flex flex-col items-center justify-center gap-2.5 border-t-2 border-dashed border-tr-tan bg-tr-surface p-4 md:border-t-0 md:border-l-2">
                  <TicketQRCode value={ticket.ticketCode} size={86} />
                  <div className="font-mono text-xs font-bold text-tr-brown">
                    {ticket.ticketCode}
                  </div>
                  <div className="flex w-full gap-1.5">
                    <button
                      type="button"
                      className="inline-flex flex-1 items-center justify-center gap-1 rounded-xl border border-tr-tan bg-tr-moonrise px-2 py-1.5 text-xs font-semibold text-tr-brown transition hover:border-tr-ochre"
                      onClick={() => setPreviewTicket(ticket)}
                    >
                      <QrCode size={13} />
                      Pass
                    </button>
                    <button
                      type="button"
                      className="inline-flex items-center justify-center rounded-xl border border-tr-tan bg-tr-moonrise px-2 py-1.5 text-xs font-semibold text-tr-brown transition hover:border-tr-ochre"
                      onClick={() => handleDownloadPass(ticket)}
                      title="Download Pass"
                    >
                      <Download size={13} />
                    </button>
                    {ticket.status === "ACTIVE" && (
                      <button
                        type="button"
                        className="inline-flex items-center justify-center rounded-xl border border-tr-sand bg-tr-moonrise px-2 py-1.5 text-xs font-semibold text-tr-amber-ink transition hover:bg-tr-ivory-soft"
                        onClick={() => onCancelTicket(ticket.id)}
                        title="Cancel Ticket"
                      >
                        <XCircle size={13} />
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* E-Ticket Pass Modal */}
      {previewTicket && (
        <div
          className="fixed inset-0 z-[55] grid place-items-center bg-tr-brown/55 p-5 backdrop-blur-xs"
          onClick={() => setPreviewTicket(null)}
        >
          <div
            className="w-full max-w-[520px] rounded-[22px] border border-tr-tan bg-tr-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3.5 flex items-center justify-between">
              <span className="rounded-full bg-tr-ochre px-2.5 py-1 text-xs font-bold text-tr-white">
                Verified Entry Pass
              </span>
              <button
                type="button"
                className="grid h-8 w-8 place-items-center rounded-full border border-tr-tan bg-tr-moonrise text-tr-brown transition hover:border-tr-ochre hover:bg-tr-ochre hover:text-tr-white"
                onClick={() => setPreviewTicket(null)}
                aria-label="Close pass modal"
              >
                <X size={16} />
              </button>
            </div>

            <div className="mb-4 rounded-[20px] border border-tr-tan bg-tr-moonrise p-5 text-center shadow-tr-card">
              <h3 className="font-display mb-1 text-xl font-bold text-tr-brown">
                {previewTicket.eventTitle}
              </h3>
              <p className="mb-3.5 text-xs text-tr-espresso">
                {previewTicket.dateLabel} • {previewTicket.time} • {previewTicket.venue}
              </p>

              <TicketQRCode value={previewTicket.ticketCode} size={146} />

              <div className="font-mono mt-2.5 text-sm font-bold text-tr-brown">
                {previewTicket.ticketCode}
              </div>
              <div className="mt-1.5 text-xs text-tr-espresso">
                {previewTicket.seats
                  .map((s) => (s.label ? s.label : `${s.seatLabel} (${s.tierName})`))
                  .join(", ")}
              </div>
            </div>

            <div className="flex gap-2.5">
              <button
                type="button"
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-tr-chestnut px-4 py-2.5 text-sm font-bold text-tr-white transition hover:bg-tr-ochre"
                onClick={() => handleDownloadPass(previewTicket)}
              >
                <Download size={16} />
                Download Pass
              </button>
              <button
                type="button"
                className="rounded-xl border border-tr-tan bg-tr-moonrise px-4 py-2.5 text-sm font-semibold text-tr-brown transition hover:border-tr-ochre"
                onClick={() => setPreviewTicket(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
