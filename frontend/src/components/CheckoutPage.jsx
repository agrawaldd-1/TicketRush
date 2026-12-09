import React, { useState } from "react";
import {
  Clock,
  CreditCard,
  Smartphone,
  Building2,
  Tag,
  ShieldCheck,
  ArrowLeft,
  Trash2,
  Sparkles,
  CheckCircle2,
} from "lucide-react";
import { formatINR } from "../data/mockData";

export default function CheckoutPage({
  heldContext,
  heldItems,
  holdSecondsLeft,
  onReleaseHold,
  onConfirmPayment,
  onBackToSeats,
  onExplore,
  onQuickHoldSample,
}) {
  const [attendeeName, setAttendeeName] = useState("Aarav Mehta");
  const [attendeeEmail, setAttendeeEmail] = useState("aarav.mehta@ticketrush.in");
  const [attendeePhone, setAttendeePhone] = useState("+91 98204 51290");
  const [promoInput, setPromoInput] = useState("");
  const [appliedPromo, setAppliedPromo] = useState(null);
  const [promoError, setPromoError] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("upi");
  const [isProcessing, setIsProcessing] = useState(false);

  const mins = String(Math.floor(holdSecondsLeft / 60)).padStart(2, "0");
  const secs = String(holdSecondsLeft % 60).padStart(2, "0");

  if (!heldContext || heldItems.length === 0) {
    return (
      <div className="mx-auto w-full max-w-[1280px] px-4 sm:px-6">
        <div className="mx-auto my-7 max-w-[620px] rounded-[20px] border border-tr-tan bg-tr-moonrise px-7 py-10 text-center shadow-tr-card">
          <Sparkles size={30} className="mx-auto mb-3 text-tr-ochre" />
          <h2 className="font-display mb-2 text-2xl font-bold text-tr-brown">
            Your Checkout Cart is Empty
          </h2>
          <p className="mb-5 text-sm text-tr-espresso">
            Select an event and lock seats on the interactive seat map to preview the live hold
            countdown and payment flow.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <button
              type="button"
              className="rounded-xl bg-tr-chestnut px-5 py-2.5 text-sm font-bold text-tr-white shadow-sm transition hover:bg-tr-ochre"
              onClick={onExplore}
            >
              Explore Events
            </button>
            <button type="button" className="rounded-xl border border-tr-tan bg-tr-white px-5 py-2.5 text-sm font-semibold text-tr-brown transition hover:border-tr-ochre" onClick={onQuickHoldSample}>
              Quick-Hold Sample Passes
            </button>
          </div>
        </div>
      </div>
    );
  }

  const totalCount = heldItems.reduce((sum, s) => sum + (s.quantity || 1), 0);
  const subtotal = heldItems.reduce((sum, s) => sum + s.price * (s.quantity || 1), 0);
  const convenienceFee = Math.round(subtotal * 0.06);
  const gst = Math.round(convenienceFee * 0.18);

  let discount = 0;
  if (appliedPromo === "RUSH15") {
    discount = Math.round(subtotal * 0.15);
  } else if (appliedPromo === "BROWN10") {
    discount = Math.min(250, Math.round(subtotal * 0.1));
  }

  const totalPayable = Math.max(0, subtotal + convenienceFee + gst - discount);

  const handleApplyPromo = (e) => {
    e.preventDefault();
    const code = promoInput.trim().toUpperCase();
    if (code === "RUSH15" || code === "BROWN10") {
      setAppliedPromo(code);
      setPromoError("");
    } else {
      setPromoError("Try RUSH15 (15% off) or BROWN10 (10% up to ₹250).");
    }
  };

  const handlePayNow = (e) => {
    e.preventDefault();
    setIsProcessing(true);
    setTimeout(() => {
      setIsProcessing(false);
      onConfirmPayment({
        attendeeName,
        attendeeEmail,
        attendeePhone,
        paymentMethod,
        totalAmount: totalPayable,
        discount,
      });
    }, 650);
  };

  const inputClass =
    "w-full rounded-xl border border-tr-tan bg-tr-white px-3.5 py-2.5 text-sm text-tr-brown outline-none transition focus:border-tr-ochre focus:ring-2 focus:ring-tr-ochre/20";

  return (
    <div className="mx-auto w-full max-w-[1280px] px-4 sm:px-6">
      {/* Top Navigation */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          className="inline-flex items-center gap-2 rounded-xl border border-tr-tan bg-tr-moonrise px-4 py-2 text-sm font-semibold text-tr-brown transition hover:border-tr-ochre"
          onClick={onBackToSeats}
        >
          <ArrowLeft size={16} />
          Modify Selection
        </button>

        <button
          type="button"
          className="inline-flex items-center gap-1.5 rounded-xl border border-tr-sand bg-tr-moonrise px-4 py-2 text-sm font-semibold text-tr-amber-ink transition hover:bg-tr-ivory-soft"
          onClick={onReleaseHold}
        >
          <Trash2 size={15} />
          Release Hold
        </button>
      </div>

      {/* Rust Orange / Sand Expiry Notification Banner */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-tr-sand bg-tr-sand/15 p-3.5">
        <div className="flex items-center gap-2.5">
          <Clock size={20} className="shrink-0 text-tr-amber-ink" />
          <div>
            <div className="text-sm font-bold text-tr-brown">
              Seats Locked &amp; Held Exclusively For You
            </div>
            <div className="text-xs text-tr-espresso">
              Complete payment before your temporary hold expires to avoid releasing seats.
            </div>
          </div>
        </div>
        <div className="font-mono rounded-xl border border-tr-sand bg-tr-white px-3.5 py-1.5 text-lg font-bold text-tr-amber-ink">
          {mins}:{secs}
        </div>
      </div>

      <form
        className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[1.35fr_1fr]"
        onSubmit={handlePayNow}
      >
        {/* Left Column */}
        <div className="flex flex-col gap-5">
          <div className="rounded-[20px] border border-tr-tan bg-tr-moonrise p-5 shadow-tr-card">
            <h2 className="font-display mb-3.5 text-xl font-bold text-tr-brown">
              1. Attendee &amp; Ticket Delivery
            </h2>
            <div className="grid gap-3">
              <div>
                <label htmlFor="tr-name" className="mb-1 block text-xs font-bold text-tr-brown">
                  Full Name
                </label>
                <input
                  id="tr-name"
                  className={inputClass}
                  value={attendeeName}
                  onChange={(e) => setAttendeeName(e.target.value)}
                  required
                />
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="tr-email" className="mb-1 block text-xs font-bold text-tr-brown">
                    Email for E-Ticket &amp; PDF
                  </label>
                  <input
                    id="tr-email"
                    type="email"
                    className={inputClass}
                    value={attendeeEmail}
                    onChange={(e) => setAttendeeEmail(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label htmlFor="tr-phone" className="mb-1 block text-xs font-bold text-tr-brown">
                    WhatsApp / SMS Number
                  </label>
                  <input
                    id="tr-phone"
                    className={inputClass}
                    value={attendeePhone}
                    onChange={(e) => setAttendeePhone(e.target.value)}
                    required
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-[20px] border border-tr-tan bg-tr-moonrise p-5 shadow-tr-card">
            <h2 className="font-display mb-3.5 text-xl font-bold text-tr-brown">
              2. Payment Method
            </h2>
            <div className="flex flex-col gap-2.5">
              {[
                {
                  id: "upi",
                  title: "UPI Instant Pay",
                  subtitle: "GPay, PhonePe, Paytm, BHIM QR",
                  icon: <Smartphone size={18} className="text-tr-ochre" />,
                },
                {
                  id: "card",
                  title: "Credit / Debit Card",
                  subtitle: "Visa, Mastercard, RuPay • Instant Razorpay Checkout",
                  icon: <CreditCard size={18} className="text-tr-ochre" />,
                },
                {
                  id: "netbanking",
                  title: "NetBanking & Wallets",
                  subtitle: "HDFC, ICICI, SBI, Axis & Partner Wallets",
                  icon: <Building2 size={18} className="text-tr-ochre" />,
                },
              ].map((m) => (
                <label
                  key={m.id}
                  className={`flex cursor-pointer items-center justify-between rounded-2xl border p-3.5 transition ${
                    paymentMethod === m.id
                      ? "border-tr-ochre bg-tr-ivory-soft"
                      : "border-tr-tan bg-tr-white hover:border-tr-ochre"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    {m.icon}
                    <div>
                      <div className="text-sm font-bold text-tr-brown">{m.title}</div>
                      <div className="text-xs text-tr-espresso">{m.subtitle}</div>
                    </div>
                  </div>
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === m.id}
                    onChange={() => setPaymentMethod(m.id)}
                    className="accent-tr-ochre"
                  />
                </label>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Order Summary */}
        <div className="rounded-[20px] border border-tr-tan bg-tr-surface p-5 shadow-tr-card lg:sticky lg:top-[92px]">
          <h2 className="font-display mb-3 text-xl font-bold text-tr-brown">Order Summary</h2>

          <div className="mb-3.5 rounded-2xl border border-tr-tan bg-tr-moonrise p-3.5">
            <div className="mb-1 text-sm font-bold text-tr-brown">{heldContext.event.title}</div>
            <div className="mb-2 text-xs text-tr-espresso">
              {heldContext.show.dateLabel} • {heldContext.show.time} •{" "}
              {heldContext.venue?.venueName || heldContext.event.city}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {heldItems.map((s) => (
                <span
                  key={s.id}
                  className="rounded-full bg-tr-ochre px-2.5 py-0.5 text-[11px] font-bold text-tr-white"
                >
                  {s.kind === "SECTION"
                    ? `${s.sectionName} × ${s.quantity}`
                    : `${s.seatLabel} (${s.tierName})`}
                </span>
              ))}
            </div>
          </div>

          {/* Promo Code */}
          <div className="mb-4">
            <div className="flex gap-2">
              <input
                type="text"
                className={inputClass}
                placeholder="Promo code (e.g. RUSH15)"
                value={promoInput}
                onChange={(e) => setPromoInput(e.target.value)}
              />
              <button
                type="button"
                className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-tr-tan bg-tr-moonrise px-3.5 py-2 text-sm font-semibold text-tr-brown transition hover:border-tr-ochre"
                onClick={handleApplyPromo}
              >
                <Tag size={14} />
                Apply
              </button>
            </div>
            {appliedPromo && (
              <div className="mt-1.5 flex items-center gap-1.5 text-xs font-bold text-tr-amber-ink">
                <CheckCircle2 size={14} className="text-tr-ochre" />
                Code {appliedPromo} applied (-{formatINR(discount)})
              </div>
            )}
            {promoError && <div className="mt-1.5 text-xs text-tr-ochre">{promoError}</div>}
          </div>

          {/* Breakdown */}
          <div className="mb-3.5 flex flex-col gap-2 border-b border-dashed border-tr-tan pb-3.5 text-sm">
            <div className="flex justify-between">
              <span className="text-tr-espresso">Tickets ({totalCount})</span>
              <strong className="text-tr-brown">{formatINR(subtotal)}</strong>
            </div>
            <div className="flex justify-between">
              <span className="text-tr-espresso">Convenience Fee</span>
              <span>{formatINR(convenienceFee)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-tr-espresso">GST (18% on fee)</span>
              <span>{formatINR(gst)}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between font-bold text-tr-ochre">
                <span>Promo Savings ({appliedPromo})</span>
                <span>-{formatINR(discount)}</span>
              </div>
            )}
          </div>

          <div className="mb-4 flex items-center justify-between">
            <span className="text-base font-bold text-tr-brown">Total Payable</span>
            <span className="text-2xl font-extrabold text-tr-brown">{formatINR(totalPayable)}</span>
          </div>

          <button
            type="submit"
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-tr-chestnut px-5 py-3.5 text-sm font-bold text-tr-white shadow-md transition hover:bg-tr-ochre disabled:cursor-not-allowed disabled:bg-tr-tan"
            disabled={isProcessing}
          >
            <ShieldCheck size={18} />
            {isProcessing
              ? "Confirming Reservation..."
              : `Pay ${formatINR(totalPayable)} & Confirm`}
          </button>

          <p className="mt-2.5 text-center text-xs text-tr-espresso">
            Instant QR E-Ticket &amp; PDF pass generated upon confirmation.
          </p>
        </div>
      </form>
    </div>
  );
}
