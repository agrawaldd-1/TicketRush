import React, { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { io } from "socket.io-client";
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Loader2,
  MapPin,
  Minus,
  Plus,
  Ticket,
  Timer,
} from "lucide-react";
import api from "../services/api.js";
import { formatINR } from "../utils/formatters.js";

const formatCountdown = (ms) => {
  const totalSec = Math.max(0, Math.ceil(ms / 1000));
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
};

export default function EventBookingPage({ currentUser }) {
  const { eventId } = useParams();
  const navigate = useNavigate();
  const currentUserId = String(currentUser?._id || currentUser?.id || "");

  const [event, setEvent] = useState(null);
  const [remainingTickets, setRemainingTickets] = useState(0);
  const [totalLockedTickets, setTotalLockedTickets] = useState(0);
  const [myHold, setMyHold] = useState(null);
  const [nowTick, setNowTick] = useState(() => Date.now());
  const [ticketCount, setTicketCount] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [paying, setPaying] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState(null);

  const socketRef = useRef(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    api
      .get(`/public/events/${eventId}`)
      .then((res) => {
        if (!active) return;
        setEvent(res.data.event);
        setRemainingTickets(Number(res.data.remainingTickets || 0));
        setTotalLockedTickets(Number(res.data.lockedTickets || 0));
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setError(err?.response?.data?.message || "Failed to load event");
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [eventId]);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token || !eventId) {
      return;
    }

    const socketOrigin = import.meta.env.VITE_API_URL
      ? new URL(import.meta.env.VITE_API_URL, window.location.origin).origin
      : window.location.origin;

    const socket = io(socketOrigin, {
      auth: { token },
      transports: ["websocket", "polling"],
    });

    socketRef.current = socket;

    socket.on("connect", () => {
      socket.emit("joinEvent", { eventId });
    });

    socket.on("eventLocksSnapshot", ({ totalLockedTickets = 0, myHold: hold }) => {
      setTotalLockedTickets(Number(totalLockedTickets || 0));
      if (hold && hold.expiresAt > Date.now()) {
        setMyHold(hold);
        setTicketCount(hold.ticketCount);
      } else {
        setMyHold(null);
      }
    });

    socket.on(
      "eventLockUpdated",
      ({
        userId,
        ticketCount: updatedCount,
        expiresAt,
        reason,
        totalLockedTickets: updatedTotal,
      }) => {
        setTotalLockedTickets(Number(updatedTotal || 0));

        if (currentUserId && String(userId) === currentUserId) {
          if (expiresAt && expiresAt > Date.now() && updatedCount > 0) {
            setMyHold({ ticketCount: updatedCount, expiresAt });
          } else {
            setMyHold(null);
            if (reason === "expired") {
              setNotice(
                "Your 5-minute ticket hold expired and the tickets were released."
              );
            }
          }
        }
      }
    );

    socket.on(
      "eventTicketsBooked",
      ({ bookedByUserId, bookedTicketCount = 0, totalLockedTickets: updatedTotal }) => {
        setRemainingTickets((prev) =>
          Math.max(0, prev - Number(bookedTicketCount || 0))
        );
        setTotalLockedTickets(Number(updatedTotal || 0));
        if (currentUserId && String(bookedByUserId) === currentUserId) {
          setMyHold(null);
        }
      }
    );

    socket.on("eventLockError", ({ message }) => {
      setNotice(message || "Unable to hold tickets right now.");
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [eventId, currentUserId]);

  useEffect(() => {
    if (!myHold || myHold.expiresAt <= Date.now()) {
      return;
    }

    const timer = setInterval(() => {
      const now = Date.now();
      setNowTick(now);
      if (myHold.expiresAt <= now) {
        setMyHold(null);
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [myHold]);

  const myHeldCount =
    myHold && myHold.expiresAt > nowTick ? Number(myHold.ticketCount || 0) : 0;
  const lockedByOthers = Math.max(0, totalLockedTickets - myHeldCount);
  const unclaimedTickets = Math.max(0, remainingTickets - totalLockedTickets);
  const maxSelectable = Math.min(10, unclaimedTickets + myHeldCount);
  const totalAmount = Number(event?.eventPrice || 0) * ticketCount;

  const handleToggleHold = () => {
    setNotice("");
    const token = localStorage.getItem("token");
    if (!currentUser || !token) {
      setNotice("Please log in to freeze tickets.");
      return;
    }

    if (myHold && myHold.expiresAt > nowTick) {
      socketRef.current?.emit("unlockEventTickets", { eventId });
      setMyHold(null);
      return;
    }

    if (ticketCount > unclaimedTickets + myHeldCount || maxSelectable === 0) {
      setNotice("Not enough tickets available to hold.");
      return;
    }

    socketRef.current?.emit("lockEventTickets", {
      eventId,
      ticketCount,
    });
  };

  const handleChangeCount = (nextCount) => {
    setTicketCount(nextCount);
    const token = localStorage.getItem("token");
    if (currentUser && token) {
      socketRef.current?.emit("lockEventTickets", {
        eventId,
        ticketCount: nextCount,
      });
    }
  };

  const handleRazorpayPayment = async () => {
    if (!event || paying || maxSelectable <= 0) return;
    setNotice("");

    const token = localStorage.getItem("token");
    if (!currentUser || !token) {
      setNotice("Please log in to book event tickets.");
      return;
    }

    if (!window.Razorpay) {
      setNotice("Razorpay checkout failed to load. Please refresh the page.");
      return;
    }

    if (!myHold || myHold.expiresAt <= Date.now()) {
      socketRef.current?.emit("lockEventTickets", {
        eventId,
        ticketCount,
      });
    }

    setPaying(true);

    try {
      const orderRes = await api.post("/user/event-booking/create-order", {
        eventId,
        ticketCount,
      });

      const { orderId, amount, currency, keyId } = orderRes.data;

      const options = {
        key: keyId,
        amount,
        currency: currency || "INR",
        name: "TicketRush",
        description: `${event.eventTitle} · ${ticketCount} ticket(s)`,
        order_id: orderId,
        prefill: {
          name: currentUser?.name || "",
          email: currentUser?.email || "",
        },
        theme: {
          color: "#7A5A44",
        },
        modal: {
          ondismiss: () => {
            setPaying(false);
          },
        },
        handler: async (response) => {
          try {
            const verifyRes = await api.post("/user/event-booking/verify", {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              eventId,
              ticketCount,
            });

            setConfirmedBooking(verifyRes.data.booking);
            setMyHold(null);
          } catch (verifyErr) {
            setNotice(
              verifyErr?.response?.data?.message ||
                "Payment verification failed. Please contact support."
            );
          } finally {
            setPaying(false);
          }
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.on("payment.failed", (resp) => {
        setNotice(
          resp?.error?.description || "Payment failed. Please try again."
        );
        setPaying(false);
      });
      rzp.open();
    } catch (err) {
      setNotice(
        err?.response?.data?.message || "Could not start Razorpay checkout."
      );
      setPaying(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center text-sm text-[#7A5A44]">
        <Loader2 className="mr-2 h-5 w-5 animate-spin text-[#AF734A]" />
        Loading event details...
      </div>
    );
  }

  if (error || !event) {
    return (
      <div className="mx-auto max-w-xl px-4 pt-12 text-center">
        <p className="rounded-xl bg-red-100 px-4 py-3 text-sm font-semibold text-red-800">
          {error || "Event not found"}
        </p>
        <Link
          to="/"
          className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-[#7A5A44] px-4 py-2 text-xs font-bold text-[#FFFAF1] no-underline"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Home
        </Link>
      </div>
    );
  }

  if (confirmedBooking) {
    return (
      <div className="min-h-screen bg-[#FFFAF1] px-4 py-12">
        <div className="mx-auto max-w-lg rounded-2xl border border-[#C0A891] bg-white p-6 shadow-md">
          <div className="flex items-center gap-3 text-emerald-700">
            <CheckCircle2 className="h-8 w-8 shrink-0" />
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-emerald-600">
                Payment Successful
              </p>
              <h1 className="font-serif text-2xl font-bold text-[#3B271D]">
                Event Tickets Confirmed!
              </h1>
            </div>
          </div>

          <div className="mt-5 space-y-2.5 rounded-xl border border-[#C0A891]/60 bg-[#FFFAF1] p-4 text-sm text-[#3B271D]">
            <div className="flex justify-between">
              <span className="text-[#7A5A44]">Booking Code</span>
              <span className="font-mono font-bold">
                {confirmedBooking.bookingCode}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#7A5A44]">Event</span>
              <span className="font-bold">{confirmedBooking.eventTitle}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#7A5A44]">Venue</span>
              <span className="font-semibold capitalize">
                {event.venue}, {event.city}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#7A5A44]">Date</span>
              <span className="font-semibold">
                {new Date(event.eventDate).toLocaleDateString()}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#7A5A44]">Tickets</span>
              <span className="font-bold">{confirmedBooking.ticketCount}</span>
            </div>
            <div className="flex justify-between border-t border-[#C0A891]/50 pt-2">
              <span className="font-bold text-[#7A5A44]">Total Paid</span>
              <span className="font-serif text-lg font-bold text-[#3B271D]">
                {formatINR(confirmedBooking.totalAmount)}
              </span>
            </div>
            {confirmedBooking.razorpayPaymentId && (
              <div className="flex justify-between text-xs text-[#7A5A44]">
                <span>Razorpay Payment ID</span>
                <span className="font-mono">
                  {confirmedBooking.razorpayPaymentId}
                </span>
              </div>
            )}
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              to="/"
              className="flex-1 rounded-xl bg-[#7A5A44] px-4 py-2.5 text-center text-sm font-bold text-[#FFFAF1] no-underline hover:bg-[#AF734A]"
            >
              Back to Home
            </Link>
            <button
              type="button"
              onClick={() => setConfirmedBooking(null)}
              className="rounded-xl border border-[#C0A891] px-4 py-2.5 text-sm font-bold text-[#3B271D] hover:bg-[#EFE0BB]/40"
            >
              Book More
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FFFAF1] px-4 py-8 sm:px-6">
      <div className="mx-auto max-w-2xl">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="mb-4 inline-flex items-center gap-1.5 text-xs font-bold text-[#7A5A44] hover:text-[#3B271D]"
        >
          <ArrowLeft className="h-4 w-4" /> Back
        </button>

        <div className="rounded-2xl border border-[#C0A891]/80 bg-white p-6 shadow-sm space-y-6">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
            {event.posterUrl && (
              <img
                src={event.posterUrl}
                alt={event.eventTitle}
                className="h-44 w-32 rounded-xl border border-[#C0A891] object-cover shadow-sm"
              />
            )}
            <div className="flex-1 space-y-2">
              <span className="inline-block rounded-full bg-[#EFE0BB] px-3 py-0.5 text-xs font-bold text-[#7A5A44]">
                {event.eventType}
              </span>
              <h1 className="font-serif text-2xl font-bold text-[#3B271D]">
                {event.eventTitle}
              </h1>
              <p className="flex items-center gap-1.5 text-sm text-[#7A5A44] capitalize">
                <MapPin className="h-4 w-4 shrink-0 text-[#AF734A]" />
                {event.venue}, {event.city}
              </p>
              <p className="flex items-center gap-1.5 text-sm text-[#7A5A44]">
                <Calendar className="h-4 w-4 shrink-0 text-[#AF734A]" />
                {new Date(event.eventDate).toLocaleDateString("en-IN", {
                  weekday: "short",
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                })}
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-2 text-sm font-bold text-[#3B271D]">
                <span>Price: {formatINR(event.eventPrice)} / ticket</span>
                <span className="inline-flex items-center gap-1 text-emerald-700">
                  <Ticket className="h-4 w-4" />
                  {unclaimedTickets} tickets left
                </span>
                {myHeldCount > 0 && (
                  <span className="rounded-full bg-[#EFE0BB] px-2.5 py-0.5 text-xs font-bold text-[#3B271D]">
                    {myHeldCount} held by you
                  </span>
                )}
                {lockedByOthers > 0 && (
                  <span className="text-xs font-semibold text-[#AF734A]">
                    ({lockedByOthers} held by others)
                  </span>
                )}
              </div>
            </div>
          </div>

          {notice && (
            <div className="flex items-center justify-between rounded-xl border border-amber-300 bg-amber-50 px-4 py-2.5 text-xs font-semibold text-amber-900">
              <span>{notice}</span>
              {!currentUser && (
                <Link
                  to="/login"
                  className="ml-3 rounded-lg bg-[#7A5A44] px-3 py-1 text-[11px] font-bold text-[#FFFAF1] no-underline hover:bg-[#AF734A]"
                >
                  Login
                </Link>
              )}
            </div>
          )}

          {maxSelectable === 0 ? (
            <div className="rounded-xl bg-red-50 px-4 py-3 text-center text-sm font-bold text-red-700">
              {remainingTickets === 0
                ? "Sold Out — No tickets remaining for this event."
                : "All remaining tickets are currently frozen by other users. Please check back shortly."}
            </div>
          ) : (
            <div className="space-y-4 rounded-xl border border-[#C0A891]/60 bg-[#FFFAF1] p-4">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#7A5A44]">
                    Select Tickets
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-3">
                    <div className="inline-flex items-center gap-3 rounded-xl border border-[#C0A891] bg-white px-3 py-1.5">
                      <button
                        type="button"
                        disabled={ticketCount <= 1}
                        onClick={() =>
                          handleChangeCount(Math.max(1, ticketCount - 1))
                        }
                        className="rounded-lg p-1 text-[#3B271D] hover:bg-[#EFE0BB]/50 disabled:opacity-40"
                      >
                        <Minus className="h-4 w-4" />
                      </button>
                      <span className="w-6 text-center text-base font-bold text-[#3B271D]">
                        {ticketCount}
                      </span>
                      <button
                        type="button"
                        disabled={ticketCount >= maxSelectable}
                        onClick={() =>
                          handleChangeCount(
                            Math.min(maxSelectable, ticketCount + 1)
                          )
                        }
                        className="rounded-lg p-1 text-[#3B271D] hover:bg-[#EFE0BB]/50 disabled:opacity-40"
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>

                    {currentUser && (
                      <button
                        type="button"
                        onClick={handleToggleHold}
                        className={`rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                          myHold && myHold.expiresAt > nowTick
                            ? "border border-[#AF734A] bg-[#EFE0BB] text-[#3B271D]"
                            : "border border-[#C0A891] bg-white text-[#7A5A44] hover:border-[#AF734A]"
                        }`}
                      >
                        {myHold && myHold.expiresAt > nowTick
                          ? "Release Hold"
                          : "Freeze Tickets (5 min)"}
                      </button>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  {myHold && myHold.expiresAt > nowTick && (
                    <div className="inline-flex items-center gap-1.5 rounded-xl border border-[#AF734A]/50 bg-[#EFE0BB]/70 px-3 py-1.5 text-xs font-bold text-[#3B271D]">
                      <Timer className="h-4 w-4 text-[#AF734A]" />
                      <span>
                        Ticket hold:{" "}
                        {formatCountdown(myHold.expiresAt - nowTick)}
                      </span>
                    </div>
                  )}

                  <div className="text-right">
                    <p className="text-[11px] font-semibold text-[#7A5A44]">
                      Total Payable
                    </p>
                    <p className="font-serif text-2xl font-bold text-[#3B271D]">
                      {formatINR(totalAmount)}
                    </p>
                  </div>

                  {!currentUser ? (
                    <Link
                      to="/login"
                      className="rounded-xl bg-[#AF734A] px-6 py-2.5 text-sm font-bold text-[#FFFAF1] no-underline hover:bg-[#7A5A44]"
                    >
                      Login to Pay
                    </Link>
                  ) : (
                    <button
                      type="button"
                      disabled={paying}
                      onClick={handleRazorpayPayment}
                      className="inline-flex items-center gap-2 rounded-xl bg-[#7A5A44] px-6 py-2.5 text-sm font-bold text-[#FFFAF1] hover:bg-[#AF734A] disabled:opacity-60"
                    >
                      {paying && <Loader2 className="h-4 w-4 animate-spin" />}
                      {paying
                        ? "Processing..."
                        : `Pay ${formatINR(totalAmount)}`}
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
