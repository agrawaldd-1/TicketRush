import React, { useState } from "react";
import { X, Clock, CheckCircle2, Circle, ArrowRight, ShieldAlert } from "lucide-react";
import { formatINR } from "../data/mockData";

export default function ChecklistDrawer({
  isOpen,
  onClose,
  activeScreen,
  heldItems,
  heldContext,
  holdSecondsLeft,
  ticketsCount,
  onResumeCheckout,
  onReleaseHold,
}) {
  const [customDone, setCustomDone] = useState({
    idCheck: true,
    notify: false,
  });

  if (!isOpen) return null;

  const mins = String(Math.floor(holdSecondsLeft / 60)).padStart(2, "0");
  const secs = String(holdSecondsLeft % 60).padStart(2, "0");
  const holdTotal = heldItems.reduce((s, x) => s + x.price * (x.quantity || 1), 0);

  const workflowSteps = [
    {
      id: "browse",
      label: "Explore City & Venue Showtimes",
      done: Boolean(heldContext) || ticketsCount > 0,
    },
    {
      id: "hold",
      label: "Lock Seats or Section Passes",
      done: heldItems.length > 0 || activeScreen === "tickets",
    },
    {
      id: "checkout",
      label: "Apply Promo & Complete Payment",
      done: activeScreen === "tickets" && heldItems.length === 0,
    },
    {
      id: "qr",
      label: "QR E-Ticket Issued in My Tickets",
      done: ticketsCount > 0,
    },
  ];

  const completedCount =
    workflowSteps.filter((w) => w.done).length +
    (customDone.idCheck ? 1 : 0) +
    (customDone.notify ? 1 : 0);

  return (
    <aside
      className="fixed top-[88px] right-4 z-[46] flex max-h-[calc(100vh-112px)] w-[332px] max-w-[calc(100vw-32px)] flex-col gap-3.5 overflow-y-auto rounded-[20px] border border-tr-tan bg-tr-white p-4 shadow-2xl sm:right-6"
      aria-label="TicketRush Checklist & Expiries"
    >
      <div className="flex items-center justify-between">
        <div>
          <div className="font-display text-base font-bold text-tr-brown">
            TicketRush Live Desk
          </div>
          <div className="text-xs text-tr-espresso">
            Booking Checklist &amp; Hold Expiries • {completedCount}/6
          </div>
        </div>
        <button
          type="button"
          className="grid h-7 w-7 place-items-center rounded-full border border-tr-tan bg-tr-moonrise text-tr-brown transition hover:border-tr-ochre hover:bg-tr-ochre hover:text-tr-white"
          onClick={onClose}
          aria-label="Close checklist panel"
        >
          <X size={15} />
        </button>
      </div>

      {/* Live Expiry Box (#C7934E Rust Orange / Sand) */}
      <div className="rounded-2xl border border-tr-sand bg-tr-sand/15 p-3.5">
        <div className="mb-1.5 flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-tr-amber-ink">
            <Clock size={14} />
            {heldItems.length > 0 ? "Active Hold" : "Hold Monitor"}
          </span>
          <span className="font-mono text-sm font-bold text-tr-amber-ink">
            {heldItems.length > 0 ? `${mins}:${secs}` : "No Active Hold"}
          </span>
        </div>

        {heldItems.length > 0 && heldContext ? (
          <>
            <div className="mb-1 text-xs font-bold text-tr-brown">
              {heldContext.event.title}
            </div>
            <div className="mb-2.5 text-xs text-tr-espresso">
              {heldItems
                .map((s) =>
                  s.kind === "SECTION" ? `${s.sectionName} × ${s.quantity}` : s.seatLabel
                )
                .join(", ")}{" "}
              • {formatINR(holdTotal)}
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-tr-chestnut px-3 py-1.5 text-xs font-bold text-tr-white transition hover:bg-tr-ochre"
                onClick={onResumeCheckout}
              >
                Checkout <ArrowRight size={13} />
              </button>
              <button
                type="button"
                className="rounded-xl border border-tr-tan bg-tr-moonrise px-3 py-1.5 text-xs font-semibold text-tr-brown transition hover:border-tr-ochre"
                onClick={onReleaseHold}
              >
                Release
              </button>
            </div>
          </>
        ) : (
          <div className="flex gap-1.5 text-xs text-tr-espresso">
            <ShieldAlert size={14} className="mt-0.5 shrink-0 text-tr-sand" />
            <span>Select seats on any event to start a 10-minute priority hold lock.</span>
          </div>
        )}
      </div>

      {/* Checklist items */}
      <div className="flex flex-col gap-2">
        {workflowSteps.map((step) => (
          <div
            key={step.id}
            className={`flex items-start gap-2.5 rounded-xl border px-3 py-2 text-xs text-tr-brown ${
              step.done
                ? "border-tr-ochre bg-tr-ivory-soft font-semibold"
                : "border-tr-tan/45 bg-tr-moonrise font-medium"
            }`}
          >
            {step.done ? (
              <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-tr-ochre" />
            ) : (
              <Circle size={16} className="mt-0.5 shrink-0 text-tr-tan" />
            )}
            <span>{step.label}</span>
          </div>
        ))}

        <button
          type="button"
          className={`flex w-full items-start gap-2.5 rounded-xl border px-3 py-2 text-left text-xs text-tr-brown transition ${
            customDone.idCheck
              ? "border-tr-ochre bg-tr-ivory-soft font-semibold"
              : "border-tr-tan/45 bg-tr-moonrise font-medium"
          }`}
          onClick={() => setCustomDone((p) => ({ ...p, idCheck: !p.idCheck }))}
        >
          {customDone.idCheck ? (
            <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-tr-ochre" />
          ) : (
            <Circle size={16} className="mt-0.5 shrink-0 text-tr-tan" />
          )}
          <span>Carry valid Govt ID for venue entry</span>
        </button>

        <button
          type="button"
          className={`flex w-full items-start gap-2.5 rounded-xl border px-3 py-2 text-left text-xs text-tr-brown transition ${
            customDone.notify
              ? "border-tr-ochre bg-tr-ivory-soft font-semibold"
              : "border-tr-tan/45 bg-tr-moonrise font-medium"
          }`}
          onClick={() => setCustomDone((p) => ({ ...p, notify: !p.notify }))}
        >
          {customDone.notify ? (
            <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-tr-ochre" />
          ) : (
            <Circle size={16} className="mt-0.5 shrink-0 text-tr-tan" />
          )}
          <span>Enable SMS &amp; gate alerts 1 hr prior</span>
        </button>
      </div>
    </aside>
  );
}
