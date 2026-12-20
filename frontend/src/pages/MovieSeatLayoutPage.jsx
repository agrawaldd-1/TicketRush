import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { io } from "socket.io-client";
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  Loader2,
  MapPin,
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

export default function MovieSeatLayoutPage({ currentUser }) {
  const { scheduleId } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const theaterId = searchParams.get("theaterId") || "";
  const timeSlot = searchParams.get("timeSlot") || "";
  const currentUserId = String(currentUser?._id || currentUser?.id || "");

  const [layout, setLayout] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [lockedByOthers, setLockedByOthers] = useState({});
  const [myLocks, setMyLocks] = useState({});
  const [nowTick, setNowTick] = useState(() => Date.now());
  const [paying, setPaying] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState(null);

  const socketRef = useRef(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    api
      .get("/public/seat-layout", {
        params: { scheduleId, theaterId, timeSlot },
      })
      .then((res) => {
        if (!active) return;
        const data = res.data;
        setLayout(data);

        const others = {};
        const mine = {};
        const restored = [];
        const seatLookup = new Map();

        for (const sec of data.sections || []) {
          for (const row of sec.rows || []) {
            for (const seat of row.seats || []) {
              seatLookup.set(seat.seatLabel, {
                seatLabel: seat.seatLabel,
                sectionName: sec.sectionName,
                price: sec.price,
              });
            }
          }
        }

        for (const lock of data.lockedSeats || []) {
          if (lock.expiresAt <= Date.now()) continue;
          if (currentUserId && String(lock.userId) === currentUserId) {
            mine[lock.seatLabel] = lock.expiresAt;
            const info = seatLookup.get(lock.seatLabel);
            if (info) restored.push(info);
          } else {
            others[lock.seatLabel] = lock.expiresAt;
          }
        }

        setLockedByOthers(others);
        setMyLocks(mine);
        if (restored.length > 0) {
          setSelectedSeats(restored);
        }
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err?.response?.data?.message || "Failed to load theater seat layout"
        );
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [scheduleId, theaterId, timeSlot, currentUserId]);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token || !scheduleId || !theaterId || !timeSlot) {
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
      socket.emit("joinShow", { scheduleId, theaterId, timeSlot });
    });

    socket.on("seatLocksSnapshot", ({ lockedSeats = [] }) => {
      const others = {};
      const mine = {};
      const now = Date.now();

      for (const lock of lockedSeats) {
        if (lock.expiresAt <= now) continue;
        if (currentUserId && String(lock.userId) === currentUserId) {
          mine[lock.seatLabel] = lock.expiresAt;
        } else {
          others[lock.seatLabel] = lock.expiresAt;
        }
      }

      setLockedByOthers(others);
      setMyLocks(mine);
    });

    socket.on("seatLocked", ({ seatLabel, userId, expiresAt }) => {
      if (currentUserId && String(userId) === currentUserId) {
        setMyLocks((prev) => ({ ...prev, [seatLabel]: expiresAt }));
        setLockedByOthers((prev) => {
          if (!prev[seatLabel]) return prev;
          const next = { ...prev };
          delete next[seatLabel];
          return next;
        });
      } else {
        setLockedByOthers((prev) => ({ ...prev, [seatLabel]: expiresAt }));
        setSelectedSeats((prev) =>
          prev.filter((s) => s.seatLabel !== seatLabel)
        );
      }
    });

    socket.on("seatUnlocked", ({ seatLabel, reason }) => {
      setLockedByOthers((prev) => {
        if (!prev[seatLabel]) return prev;
        const next = { ...prev };
        delete next[seatLabel];
        return next;
      });

      setMyLocks((prev) => {
        if (!prev[seatLabel]) return prev;
        const next = { ...prev };
        delete next[seatLabel];
        if (reason === "expired") {
          setNotice(
            `Seat ${seatLabel} hold expired after 5 minutes and was unfrozen.`
          );
        }
        return next;
      });

      if (reason === "expired") {
        setSelectedSeats((prev) =>
          prev.filter((s) => s.seatLabel !== seatLabel)
        );
      }
    });

    socket.on("seatsBooked", ({ seatLabels = [] }) => {
      setLayout((prev) =>
        prev
          ? {
              ...prev,
              bookedSeats: [
                ...new Set([...(prev.bookedSeats || []), ...seatLabels]),
              ],
            }
          : prev
      );
      setLockedByOthers((prev) => {
        const next = { ...prev };
        for (const s of seatLabels) delete next[s];
        return next;
      });
      setMyLocks((prev) => {
        const next = { ...prev };
        for (const s of seatLabels) delete next[s];
        return next;
      });
      setSelectedSeats((prev) =>
        prev.filter((s) => !seatLabels.includes(s.seatLabel))
      );
    });

    socket.on("seatLockError", ({ seatLabel, message }) => {
      setNotice(message || `Unable to hold seat ${seatLabel}.`);
      if (seatLabel) {
        setSelectedSeats((prev) =>
          prev.filter((s) => s.seatLabel !== seatLabel)
        );
      }
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [scheduleId, theaterId, timeSlot, currentUserId]);

  useEffect(() => {
    const activeMyLocks = Object.values(myLocks);
    const activeOtherLocks = Object.values(lockedByOthers);
    if (activeMyLocks.length === 0 && activeOtherLocks.length === 0) {
      return;
    }

    const timer = setInterval(() => {
      const now = Date.now();
      setNowTick(now);

      setLockedByOthers((prev) => {
        let changed = false;
        const next = {};
        for (const [k, exp] of Object.entries(prev)) {
          if (exp > now) {
            next[k] = exp;
          } else {
            changed = true;
          }
        }
        return changed ? next : prev;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [myLocks, lockedByOthers]);

  const bookedSet = useMemo(
    () => new Set(layout?.bookedSeats || []),
    [layout]
  );

  const activeHoldExpiresAt = useMemo(() => {
    const times = Object.values(myLocks).filter((exp) => exp > nowTick);
    if (times.length === 0) return null;
    return Math.min(...times);
  }, [myLocks, nowTick]);

  const toggleSeat = (seatLabel, sectionName, price) => {
    setNotice("");

    if (bookedSet.has(seatLabel)) return;
    if ((lockedByOthers[seatLabel] || 0) > Date.now()) {
      setNotice(`Seat ${seatLabel} is currently held by another user.`);
      return;
    }

    const token = localStorage.getItem("token");
    if (!currentUser || !token) {
      setNotice("Please log in to freeze seats and book tickets.");
      return;
    }

    const exists = selectedSeats.some((s) => s.seatLabel === seatLabel);

    if (exists) {
      socketRef.current?.emit("unlockSeat", {
        scheduleId,
        theaterId,
        timeSlot,
        seatLabel,
      });
      setMyLocks((prev) => {
        const next = { ...prev };
        delete next[seatLabel];
        return next;
      });
      setSelectedSeats((prev) =>
        prev.filter((s) => s.seatLabel !== seatLabel)
      );
      return;
    }

    if (selectedSeats.length >= 10) {
      setNotice("You can freeze up to 10 seats at a time.");
      return;
    }

    socketRef.current?.emit("lockSeat", {
      scheduleId,
      theaterId,
      timeSlot,
      seatLabel,
    });
    setSelectedSeats((prev) => [...prev, { seatLabel, sectionName, price }]);
  };

  const totalAmount = useMemo(
    () => selectedSeats.reduce((sum, s) => sum + Number(s.price || 0), 0),
    [selectedSeats]
  );

  const handleRazorpayPayment = async () => {
    if (selectedSeats.length === 0 || paying) return;
    setNotice("");

    if (!window.Razorpay) {
      setNotice("Razorpay checkout failed to load. Please refresh the page.");
      return;
    }

    setPaying(true);

    try {
      const seatLabels = selectedSeats.map((s) => s.seatLabel);
      const orderRes = await api.post("/user/movie-booking/create-order", {
        scheduleId,
        theaterId,
        timeSlot,
        seats: seatLabels,
      });

      const { orderId, amount, currency, keyId } = orderRes.data;

      const options = {
        key: keyId,
        amount,
        currency: currency || "INR",
        name: "TicketRush",
        description: `${layout.movieTitle} · ${seatLabels.join(", ")}`,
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
            const verifyRes = await api.post("/user/movie-booking/verify", {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              scheduleId,
              theaterId,
              timeSlot,
              seats: seatLabels,
            });

            const booking = verifyRes.data.booking;
            setConfirmedBooking(booking);
            setSelectedSeats([]);
            setMyLocks({});
            setLayout((prev) =>
              prev
                ? {
                    ...prev,
                    bookedSeats: [
                      ...new Set([...(prev.bookedSeats || []), ...seatLabels]),
                    ],
                  }
                : prev
            );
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
        Loading theater seat map...
      </div>
    );
  }

  if (error || !layout) {
    return (
      <div className="mx-auto max-w-xl px-4 pt-12 text-center">
        <p className="rounded-xl bg-red-100 px-4 py-3 text-sm font-semibold text-red-800">
          {error || "Seat layout not found"}
        </p>
        <Link
          to="/"
          className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-[#7A5A44] px-4 py-2 text-xs font-bold text-[#FFFAF1] no-underline"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Movies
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
                Booking Confirmed!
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
              <span className="text-[#7A5A44]">Movie</span>
              <span className="font-bold">
                {confirmedBooking.movieTitle} ({confirmedBooking.movieFormat})
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#7A5A44]">Theater</span>
              <span className="font-semibold">
                {confirmedBooking.theaterName}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#7A5A44]">Screen & Slot</span>
              <span className="font-semibold">
                {confirmedBooking.screenNumber} · {confirmedBooking.timeSlot}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#7A5A44]">Seats</span>
              <span className="font-bold">
                {(confirmedBooking.seats || [])
                  .map((s) => s.seatLabel)
                  .join(", ")}
              </span>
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
              Browse More Movies
            </Link>
            <button
              type="button"
              onClick={() => setConfirmedBooking(null)}
              className="rounded-xl border border-[#C0A891] px-4 py-2.5 text-sm font-bold text-[#3B271D] hover:bg-[#EFE0BB]/40"
            >
              View Seat Map
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Render sections in reverse (VIP at top/back of hall, Regular closest to screen)
  const orderedSections = [...(layout.sections || [])].reverse();

  return (
    <div className="min-h-screen bg-[#FFFAF1] pb-28">
      {/* Top Header */}
      <div className="border-b border-[#C0A891]/60 bg-white">
        <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <div>
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="mb-1.5 inline-flex items-center gap-1.5 text-xs font-bold text-[#7A5A44] hover:text-[#3B271D]"
            >
              <ArrowLeft className="h-4 w-4" /> Back to Showtimes
            </button>
            <h1 className="font-serif text-xl font-bold text-[#3B271D] sm:text-2xl">
              {layout.movieTitle}{" "}
              <span className="ml-1 rounded-full bg-[#EFE0BB] px-2.5 py-0.5 text-xs font-bold text-[#7A5A44]">
                {layout.movieFormat} · {layout.movieCategory}
              </span>
            </h1>
            <p className="mt-1 flex flex-wrap items-center gap-3 text-xs text-[#7A5A44]">
              <span className="font-bold text-[#3B271D]">
                {layout.theaterName}
              </span>
              <span className="inline-flex items-center gap-1 capitalize">
                <MapPin className="h-3.5 w-3.5" /> {layout.city}
              </span>
              <span>· {layout.assignedScreen}</span>
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5" />
                {new Date(layout.bookDate).toLocaleDateString()}
              </span>
              <span className="inline-flex items-center gap-1 font-bold text-[#3B271D]">
                <Clock className="h-3.5 w-3.5" /> {layout.timeSlot}
              </span>
            </p>
          </div>

          {/* Seat Legend */}
          <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-[#3B271D]">
            <span className="flex items-center gap-1.5">
              <span className="h-4 w-4 rounded border border-[#7A5A44] bg-white" />
              Available
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-4 w-4 rounded bg-[#7A5A44]" />
              Selected
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-4 w-4 rounded bg-gray-300" />
              Sold
            </span>
          </div>
        </div>
      </div>

      {/* Seat Sections */}
      <div className="mx-auto max-w-[1000px] px-4 pt-8 sm:px-6 space-y-8">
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

        {orderedSections.map((sec) => (
          <div
            key={sec.sectionName}
            className="rounded-2xl border border-[#C0A891]/60 bg-white p-5 shadow-sm"
          >
            <div className="mb-4 flex items-center justify-between border-b border-[#C0A891]/40 pb-2.5">
              <div>
                <h2 className="text-sm font-bold uppercase tracking-wider text-[#3B271D]">
                  {sec.sectionName} — {formatINR(sec.price)}
                </h2>
                <p className="text-[11px] text-[#7A5A44]">
                  {sec.rowsCount} rows × {sec.seatsPerRow} seats (
                  {sec.totalSeats} seats)
                </p>
              </div>
              <span className="rounded-full bg-[#EFE0BB]/60 px-3 py-1 text-[11px] font-bold text-[#7A5A44]">
                {sec.arrangementType}
              </span>
            </div>

            <div className="overflow-x-auto pb-2">
              <div className="inline-flex min-w-full flex-col items-center gap-2">
                {sec.rows.map((row) => {
                  const mid = Math.ceil(row.seats.length / 2);
                  return (
                    <div
                      key={row.rowLabel}
                      className="flex items-center gap-2"
                    >
                      <span className="w-6 text-right text-xs font-bold text-[#7A5A44]">
                        {row.rowLabel}
                      </span>
                      <div className="flex items-center gap-1.5">
                        {row.seats.map((seat, idx) => {
                          const isSold = bookedSet.has(seat.seatLabel);
                          const isHeldByOther =
                            (lockedByOthers[seat.seatLabel] || 0) > nowTick;
                          const isBookedOrFrozen = isSold || isHeldByOther;
                          const isSelected = selectedSeats.some(
                            (s) => s.seatLabel === seat.seatLabel
                          );
                          return (
                            <React.Fragment key={seat.seatLabel}>
                              {idx === mid && <div className="w-5" />}
                              <button
                                type="button"
                                disabled={isBookedOrFrozen}
                                onClick={() =>
                                  toggleSeat(
                                    seat.seatLabel,
                                    sec.sectionName,
                                    sec.price
                                  )
                                }
                                title={
                                  isSold
                                    ? `${seat.seatLabel} — Sold`
                                    : isHeldByOther
                                      ? `${seat.seatLabel} — Booked / Frozen by another user`
                                      : `${seat.seatLabel} (${sec.sectionName} - ${formatINR(sec.price)})`
                                }
                                className={`h-7 w-7 rounded-md text-[10px] font-bold transition ${
                                  isBookedOrFrozen
                                    ? "cursor-not-allowed bg-gray-200 text-gray-400"
                                    : isSelected
                                      ? "bg-[#7A5A44] text-[#FFFAF1] shadow-sm"
                                      : "border border-[#7A5A44]/60 bg-white text-[#3B271D] hover:border-[#AF734A] hover:bg-[#EFE0BB]/50"
                                }`}
                              >
                                {seat.number}
                              </button>
                            </React.Fragment>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        ))}

        {/* Screen Indicator */}
        <div className="pt-4 text-center">
          <div className="mx-auto h-3 w-3/4 max-w-md rounded-b-full bg-gradient-to-b from-[#AF734A] to-[#EFE0BB] shadow-md" />
          <p className="mt-2 text-xs font-semibold text-[#7A5A44]">
            All eyes this way please! ({layout.assignedScreen})
          </p>
        </div>
      </div>

      {/* Bottom Summary Bar */}
      {selectedSeats.length > 0 && (
        <div className="fixed bottom-0 left-0 right-0 z-40 border-t border-[#C0A891] bg-white/95 px-4 py-3.5 shadow-xl backdrop-blur-md">
          <div className="mx-auto flex max-w-[1000px] flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs font-bold text-[#7A5A44]">
                Selected Seats ({selectedSeats.length}/10)
              </p>
              <p className="text-sm font-bold text-[#3B271D]">
                {selectedSeats.map((s) => s.seatLabel).join(", ")}
              </p>
            </div>
            <div className="flex items-center gap-4">
              {activeHoldExpiresAt && (
                <div className="inline-flex items-center gap-1.5 rounded-xl border border-[#AF734A]/50 bg-[#EFE0BB]/70 px-3 py-1.5 text-xs font-bold text-[#3B271D]">
                  <Timer className="h-4 w-4 text-[#AF734A]" />
                  <span>
                    Seat hold: {formatCountdown(activeHoldExpiresAt - nowTick)}
                  </span>
                </div>
              )}
              <div className="text-right">
                <p className="text-[11px] font-semibold text-[#7A5A44]">
                  Total Payable
                </p>
                <p className="font-serif text-xl font-bold text-[#3B271D]">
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
  );
}
