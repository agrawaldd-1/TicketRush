import crypto from "crypto";
import mongoose from "mongoose";
import Razorpay from "razorpay";

import { BookMovie } from "../models/BookMovie.js";
import { BookTheater } from "../models/BookTheater.js";
import { ManagementEvent } from "../models/ManagementEvent.js";
import { Movie } from "../models/Movie.js";
import { UserBooking } from "../models/UserBooking.js";
import {
    getActiveLockedSeats,
    getEventLockedTicketCount,
    releaseEventLockForUser,
    releaseRoomLocksForSeats,
} from "../sockets/socketIO.js";
import { sendTicketConfirmationEmail } from "../utils/mailer.js";
import {
    buildTheaterSections,
    resolveSeatDetails,
} from "../utils/seatPricing.js";

const getRazorpayClient = () => {
    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;

    if (!keyId || !keySecret) {
        return null;
    }

    return new Razorpay({
        key_id: keyId,
        key_secret: keySecret,
    });
};

const validateShowAndSeats = async ({
    scheduleId,
    theaterId,
    timeSlot,
    seats,
    userId,
}) => {
    if (!scheduleId || !theaterId || !timeSlot) {
        return {
            status: 400,
            message: "scheduleId, theaterId, and timeSlot are required",
        };
    }

    if (
        !mongoose.Types.ObjectId.isValid(scheduleId) ||
        !mongoose.Types.ObjectId.isValid(theaterId)
    ) {
        return {
            status: 400,
            message: "Invalid scheduleId or theaterId",
        };
    }

    const cleanSeatLabels = [
        ...new Set(
            (Array.isArray(seats) ? seats : [])
                .map((s) => String(s).trim())
                .filter(Boolean)
        ),
    ];

    if (cleanSeatLabels.length === 0 || cleanSeatLabels.length > 10) {
        return {
            status: 400,
            message: "Please select between 1 and 10 seats",
        };
    }

    const [schedule, theater] = await Promise.all([
        BookMovie.findById(scheduleId),
        BookTheater.findById(theaterId),
    ]);

    if (!schedule || !theater) {
        return {
            status: 404,
            message: "Schedule or theater not found",
        };
    }

    const scheduledTheater = (schedule.theaters || []).find(
        (item) => item.theaterId.toString() === theaterId.toString()
    );

    if (!scheduledTheater) {
        return {
            status: 404,
            message: "Theater not found in this schedule",
        };
    }

    const sections = buildTheaterSections(schedule, theater, scheduledTheater);
    const resolved = resolveSeatDetails(sections, cleanSeatLabels);

    if (resolved.error) {
        return {
            status: 400,
            message: resolved.error,
        };
    }

    const cleanTimeSlot = String(timeSlot).trim();

    const conflictingBooking = await UserBooking.findOne({
        bookingType: "MOVIE",
        bookMovieId: scheduleId,
        theaterId,
        timeSlot: cleanTimeSlot,
        status: "CONFIRMED",
        "seats.seatLabel": { $in: cleanSeatLabels },
    }).select("seats.seatLabel");

    if (conflictingBooking) {
        return {
            status: 409,
            message: "One or more selected seats have already been booked",
        };
    }

    const activeLocks = getActiveLockedSeats(
        scheduleId,
        theaterId,
        cleanTimeSlot
    );
    const lockedByOther = activeLocks.find(
        (lock) =>
            cleanSeatLabels.includes(lock.seatLabel) &&
            String(lock.userId) !== String(userId)
    );

    if (lockedByOther) {
        return {
            status: 409,
            message: `Seat ${lockedByOther.seatLabel} is currently held by another user`,
        };
    }

    const theaterSlots = (schedule.screenTimetable || []).filter((slot) =>
        slot.screenNumber?.startsWith(theater.theaterName)
    );
    const assignedScreen =
        theaterSlots[0]?.screenNumber.split("—").pop().trim() || "Screen 1";

    return {
        schedule,
        theater,
        cleanTimeSlot,
        cleanSeatLabels,
        assignedScreen,
        resolvedSeats: resolved.resolvedSeats,
        totalAmount: resolved.totalAmount,
    };
};

export const createMovieBookingOrder = async (req, res) => {
    try {
        const userId = req.user?.id;

        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "User not authenticated",
            });
        }

        const razorpay = getRazorpayClient();

        if (!razorpay) {
            return res.status(500).json({
                success: false,
                message: "Razorpay keys are not configured on the server",
            });
        }

        const { scheduleId, theaterId, timeSlot, seats } = req.body;

        const validation = await validateShowAndSeats({
            scheduleId,
            theaterId,
            timeSlot,
            seats,
            userId,
        });

        if (validation.status) {
            return res.status(validation.status).json({
                success: false,
                message: validation.message,
            });
        }

        const { totalAmount, resolvedSeats } = validation;

        const order = await razorpay.orders.create({
            amount: Math.round(totalAmount * 100),
            currency: "INR",
            receipt: `tr_${Date.now()}_${crypto.randomBytes(3).toString("hex")}`,
            notes: {
                userId: String(userId),
                scheduleId: String(scheduleId),
                theaterId: String(theaterId),
                timeSlot: validation.cleanTimeSlot,
            },
        });

        return res.status(200).json({
            success: true,
            orderId: order.id,
            amount: order.amount,
            currency: order.currency,
            totalAmount,
            keyId: process.env.RAZORPAY_KEY_ID,
            seats: resolvedSeats,
        });
    } catch (error) {
        console.error("Create Movie Booking Order Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to initiate Razorpay payment order",
        });
    }
};

export const verifyMovieBookingPayment = async (req, res) => {
    try {
        const userId = req.user?.id;

        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "User not authenticated",
            });
        }

        const {
            razorpay_order_id,
            razorpay_payment_id,
            razorpay_signature,
            scheduleId,
            theaterId,
            timeSlot,
            seats,
        } = req.body;

        if (
            !razorpay_order_id ||
            !razorpay_payment_id ||
            !razorpay_signature
        ) {
            return res.status(400).json({
                success: false,
                message: "Missing Razorpay payment verification details",
            });
        }

        const keySecret = process.env.RAZORPAY_KEY_SECRET;

        if (!keySecret) {
            return res.status(500).json({
                success: false,
                message: "Razorpay secret is not configured on the server",
            });
        }

        const expectedSignature = crypto
            .createHmac("sha256", keySecret)
            .update(`${razorpay_order_id}|${razorpay_payment_id}`)
            .digest("hex");

        if (expectedSignature !== razorpay_signature) {
            return res.status(400).json({
                success: false,
                message: "Invalid Razorpay payment signature",
            });
        }

        const validation = await validateShowAndSeats({
            scheduleId,
            theaterId,
            timeSlot,
            seats,
            userId,
        });

        if (validation.status) {
            return res.status(validation.status).json({
                success: false,
                message: validation.message,
            });
        }

        const {
            schedule,
            theater,
            cleanTimeSlot,
            cleanSeatLabels,
            assignedScreen,
            resolvedSeats,
            totalAmount,
        } = validation;

        const bookingCode = `TR-${crypto
            .randomBytes(4)
            .toString("hex")
            .toUpperCase()}`;

        const booking = await UserBooking.create({
            bookingCode,
            userId,
            bookingType: "MOVIE",
            bookMovieId: schedule._id,
            movieId: schedule.movieId,
            movieTitle: schedule.movieTitle,
            theaterId: theater._id,
            theaterName: theater.theaterName,
            city: theater.city,
            screenNumber: assignedScreen,
            movieFormat: schedule.movieFormat || "2D",
            bookDate: schedule.bookDate,
            timeSlot: cleanTimeSlot,
            seats: resolvedSeats,
            ticketCount: resolvedSeats.length,
            totalAmount,
            paymentMode: "RAZORPAY",
            razorpayOrderId: razorpay_order_id,
            razorpayPaymentId: razorpay_payment_id,
            status: "CONFIRMED",
        });

        releaseRoomLocksForSeats(
            scheduleId,
            theaterId,
            cleanTimeSlot,
            cleanSeatLabels
        );

        releaseEventLockForUser(eventId, userId, qty);

        let emailSent = false;

        if (req.user?.email) {
            const movieDoc = schedule.movieId
                ? await Movie.findById(schedule.movieId).select("posterUrl")
                : null;

            const mailResult = await sendTicketConfirmationEmail({
                to: req.user.email,
                userName: req.user.name,
                booking,
                posterUrl: movieDoc?.posterUrl || "",
            });

            emailSent = Boolean(mailResult?.sent);
        }

        return res.status(201).json({
            success: true,
            message: "Booking confirmed successfully",
            booking,
            emailSent,
        });
    } catch (error) {
        console.error("Verify Movie Booking Payment Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to verify payment and confirm booking",
        });
    }
};

export const getMyBookings = async (req, res) => {
    try {
        const userId = req.user?.id;

        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "User not authenticated",
            });
        }

        const bookings = await UserBooking.find({ userId })
            .sort({ createdAt: -1 })
            .lean();

        return res.status(200).json({
            success: true,
            count: bookings.length,
            bookings,
        });
    } catch (error) {
        console.error("Get My Bookings Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};

const validateEventAndTickets = async ({ eventId, ticketCount, userId }) => {
    if (!eventId || !mongoose.Types.ObjectId.isValid(eventId)) {
        return {
            status: 400,
            message: "Valid eventId is required",
        };
    }

    const qty = Number(ticketCount);

    if (!Number.isInteger(qty) || qty < 1 || qty > 10) {
        return {
            status: 400,
            message: "Please select between 1 and 10 tickets",
        };
    }

    const event = await ManagementEvent.findById(eventId);

    if (!event) {
        return {
            status: 404,
            message: "Event not found",
        };
    }

    const bookedAgg = await UserBooking.aggregate([
        {
            $match: {
                bookingType: "EVENT",
                eventId: new mongoose.Types.ObjectId(eventId),
                status: "CONFIRMED",
            },
        },
        {
            $group: {
                _id: null,
                total: { $sum: "$ticketCount" },
            },
        },
    ]);

    const bookedTickets = Number(bookedAgg[0]?.total || 0);
    const lockedByOthers = getEventLockedTicketCount(eventId, userId);
    const remainingTickets = Math.max(
        0,
        Number(event.totalTickets || 0) - bookedTickets - lockedByOthers
    );

    if (qty > remainingTickets) {
        return {
            status: 409,
            message:
                remainingTickets === 0
                    ? "Sorry, remaining tickets are sold out or held by other users"
                    : `Only ${remainingTickets} ticket(s) available for this event`,
        };
    }

    const totalAmount = Math.round(Number(event.eventPrice || 0) * qty);

    return {
        event,
        qty,
        remainingTickets,
        totalAmount,
    };
};

export const createEventBookingOrder = async (req, res) => {
    try {
        const userId = req.user?.id;

        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "User not authenticated",
            });
        }

        const razorpay = getRazorpayClient();

        if (!razorpay) {
            return res.status(500).json({
                success: false,
                message: "Razorpay keys are not configured on the server",
            });
        }

        const { eventId, ticketCount } = req.body;

        const validation = await validateEventAndTickets({
            eventId,
            ticketCount,
            userId,
        });

        if (validation.status) {
            return res.status(validation.status).json({
                success: false,
                message: validation.message,
            });
        }

        const { totalAmount, qty, remainingTickets } = validation;

        const order = await razorpay.orders.create({
            amount: Math.round(totalAmount * 100),
            currency: "INR",
            receipt: `tr_ev_${Date.now()}_${crypto.randomBytes(3).toString("hex")}`,
            notes: {
                userId: String(userId),
                eventId: String(eventId),
                ticketCount: String(qty),
            },
        });

        return res.status(200).json({
            success: true,
            orderId: order.id,
            amount: order.amount,
            currency: order.currency,
            totalAmount,
            remainingTickets,
            keyId: process.env.RAZORPAY_KEY_ID,
        });
    } catch (error) {
        console.error("Create Event Booking Order Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to initiate Razorpay payment order",
        });
    }
};

export const verifyEventBookingPayment = async (req, res) => {
    try {
        const userId = req.user?.id;

        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "User not authenticated",
            });
        }

        const {
            razorpay_order_id,
            razorpay_payment_id,
            razorpay_signature,
            eventId,
            ticketCount,
        } = req.body;

        if (
            !razorpay_order_id ||
            !razorpay_payment_id ||
            !razorpay_signature
        ) {
            return res.status(400).json({
                success: false,
                message: "Missing Razorpay payment verification details",
            });
        }

        const keySecret = process.env.RAZORPAY_KEY_SECRET;

        if (!keySecret) {
            return res.status(500).json({
                success: false,
                message: "Razorpay secret is not configured on the server",
            });
        }

        const expectedSignature = crypto
            .createHmac("sha256", keySecret)
            .update(`${razorpay_order_id}|${razorpay_payment_id}`)
            .digest("hex");

        if (expectedSignature !== razorpay_signature) {
            return res.status(400).json({
                success: false,
                message: "Invalid Razorpay payment signature",
            });
        }

        const validation = await validateEventAndTickets({
            eventId,
            ticketCount,
            userId,
        });

        if (validation.status) {
            return res.status(validation.status).json({
                success: false,
                message: validation.message,
            });
        }

        const { event, qty, totalAmount } = validation;

        const bookingCode = `TR-${crypto
            .randomBytes(4)
            .toString("hex")
            .toUpperCase()}`;

        const booking = await UserBooking.create({
            bookingCode,
            userId,
            bookingType: "EVENT",
            eventId: event._id,
            eventTitle: event.eventTitle,
            city: event.city,
            bookDate: event.eventDate,
            ticketCount: qty,
            totalAmount,
            paymentMode: "RAZORPAY",
            razorpayOrderId: razorpay_order_id,
            razorpayPaymentId: razorpay_payment_id,
            status: "CONFIRMED",
        });

        releaseEventLockForUser(eventId, userId, qty);

        let emailSent = false;

        if (req.user?.email) {
            const mailResult = await sendTicketConfirmationEmail({
                to: req.user.email,
                userName: req.user.name,
                booking,
                posterUrl: event.posterUrl || "",
                venue: event.venue || "",
            });

            emailSent = Boolean(mailResult?.sent);
        }

        return res.status(201).json({
            success: true,
            message: "Event tickets booked successfully",
            booking,
            emailSent,
        });
    } catch (error) {
        console.error("Verify Event Booking Payment Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to verify payment and confirm event booking",
        });
    }
};
