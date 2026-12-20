import mongoose from "mongoose";
import { Booking } from "../models/Booking.js";
import { Event } from "../models/Event.js";
import { Payment } from "../models/Payment.js";
import { Show } from "../models/Show.js";
import { User } from "../models/User.js";
import { Venue } from "../models/Venue.js";
import { BookTheater } from "../models/BookTheater.js";

const escapeRegex = (str) => String(str).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const PERIOD_MONTHS = {
    monthly: 1,
    quarterly: 3,
    "half-yearly": 6,
    yearly: 12,
};

const PLATFORM_COMMISSION_RATE = 0.1;

/**
  * 1. Financial & Revenue Stats
  * GET /api/v1/admin/stats/revenue?period=monthly|quarterly|half-yearly|yearly
  */
export const getRevenueStats = async (req, res) => {
    try {
        const period = String(req.query.period || "monthly").toLowerCase();
        const months = PERIOD_MONTHS[period] || 1;

        const startDate = new Date();
        startDate.setMonth(startDate.getMonth() - months);

        const categoryBreakdown = await Booking.aggregate([
            {
                $match: {
                    status: "CONFIRMED",
                    createdAt: { $gte: startDate },
                },
            },
            {
                $lookup: {
                    from: "shows",
                    localField: "showId",
                    foreignField: "_id",
                    as: "show",
                },
            },
            { $unwind: "$show" },
            {
                $lookup: {
                    from: "events",
                    localField: "show.eventId",
                    foreignField: "_id",
                    as: "event",
                },
            },
            { $unwind: "$event" },
            {
                $group: {
                    _id: "$event.category",
                    gmv: { $sum: "$totalAmount" },
                    bookingsCount: { $sum: 1 },
                    ticketsSold: { $sum: { $size: "$seats" } },
                },
            },
            {
                $project: {
                    _id: 0,
                    category: "$_id",
                    gmv: 1,
                    platformCommission: {
                        $round: [{ $multiply: ["$gmv", PLATFORM_COMMISSION_RATE] }, 2],
                    },
                    organizerPayout: {
                        $round: [{ $multiply: ["$gmv", 1 - PLATFORM_COMMISSION_RATE] }, 2],
                    },
                    bookingsCount: 1,
                    ticketsSold: 1,
                },
            },
            { $sort: { gmv: -1 } },
        ]);

        const overallGMV = categoryBreakdown.reduce((sum, item) => sum + item.gmv, 0);
        const totalPlatformCommission = Number(
            (overallGMV * PLATFORM_COMMISSION_RATE).toFixed(2)
        );
        const totalBookings = categoryBreakdown.reduce(
            (sum, item) => sum + item.bookingsCount,
            0
        );
        const totalTicketsSold = categoryBreakdown.reduce(
            (sum, item) => sum + item.ticketsSold,
            0
        );

        return res.status(200).json({
            success: true,
            period: PERIOD_MONTHS[period] ? period : "monthly",
            fromDate: startDate,
            toDate: new Date(),
            summary: {
                overallGMV,
                platformCommissionRate: PLATFORM_COMMISSION_RATE,
                platformCommission: totalPlatformCommission,
                organizerNetPayout: Number((overallGMV - totalPlatformCommission).toFixed(2)),
                totalBookings,
                totalTicketsSold,
            },
            categoryBreakdown,
        });
    } catch (error) {
        console.error("getRevenueStats error:", error);
        return res.status(500).json({
            success: false,
            message: "Internal Server Error",
        });
    }
};

/**
  * 2A. Register Theater / Event Place
  * POST /api/v1/admin/venues
  */
export const registerVenue = async (req, res) => {
    try {
        const {
            name,
            city,
            address,
            organizerId,
            pricingMultiplier = 1.0,
            marketTier = "STANDARD",
            isListed = true,
        } = req.body;

        if (!name || !city || !address) {
            return res.status(400).json({
                success: false,
                message: "Name, city, and address are required",
            });
        }

        const assignedOrganizerId = organizerId || req.user.id;
        if (!mongoose.Types.ObjectId.isValid(assignedOrganizerId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid organizerId",
            });
        }

        const venue = await Venue.create({
            name: String(name).trim(),
            city: String(city).trim().toLowerCase(),
            address: String(address).trim(),
            organizerId: assignedOrganizerId,
            pricingMultiplier: Number(pricingMultiplier),
            marketTier,
            isListed: Boolean(isListed),
        });

        return res.status(201).json({
            success: true,
            message: "Venue registered successfully",
            venue,
        });
    } catch (error) {
        console.error("registerVenue error:", error);

        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "A venue with this name already exists in this city",
            });
        }

        if (error.name === "ValidationError") {
            return res.status(400).json({
                success: false,
                message: error.message,
            });
        }

        return res.status(500).json({
            success: false,
            message: "Internal Server Error",
        });
    }
};

/**
  * 2B. City-Wise Venues List
  * GET /api/v1/admin/venues?city=nagpur&isListed=true
  */
export const getVenuesByCity = async (req, res) => {
    try {
        const { city, isListed } = req.query;
        const filter = {};

        if (city && city.trim() && city.toUpperCase() !== "ALL") {
            filter.city = city.trim().toLowerCase();
        }

        if (isListed === "true") filter.isListed = true;
        if (isListed === "false") filter.isListed = false;

        const venues = await Venue.find(filter)
            .populate("organizerId", "name email role")
            .sort({ city: 1, name: 1 });

        return res.status(200).json({
            success: true,
            count: venues.length,
            venues,
        });
    } catch (error) {
        console.error("getVenuesByCity error:", error);
        return res.status(500).json({
            success: false,
            message: "Internal Server Error",
        });
    }
};

/**
  * Optional Helper: List / Delist Venue & Update Market Value Multiplier
  * PATCH /api/v1/admin/venues/:id/listing
  */
export const toggleVenueListing = async (req, res) => {
    try {
        const { isListed, pricingMultiplier, marketTier } = req.body;
        const updates = {};

        if (typeof isListed === "boolean") updates.isListed = isListed;
        if (pricingMultiplier !== undefined) updates.pricingMultiplier = Number(pricingMultiplier);
        if (marketTier) updates.marketTier = marketTier;

        const venue = await Venue.findByIdAndUpdate(
            req.params.id,
            { $set: updates },
            { returnDocument: "after", runValidators: true }
        );

        if (!venue) {
            return res.status(404).json({
                success: false,
                message: "Venue not found",
            });
        }

        return res.status(200).json({
            success: true,
            message: `Venue ${venue.isListed ? "listed" : "delisted"} successfully`,
            venue,
        });
    } catch (error) {
        console.error("toggleVenueListing error:", error);
        return res.status(500).json({
            success: false,
            message: "Internal Server Error",
        });
    }
};

/**
  * 3. City & Theater Performance Data
  * GET /api/v1/admin/analytics/activity
  */
export const getCityAndTheaterAnalytics = async (req, res) => {
    try {
        const now = new Date();
        const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
        const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 1);

        const cityFilter = req.query.city ? req.query.city.trim().toLowerCase() : null;

        // 3A. City-Wise Events Report (this month's shows & tickets sold per city and event)
        const cityEventsPipeline = [
            {
                $match: {
                    status: { $ne: "CANCELLED" },
                    startTime: { $gte: monthStart, $lt: monthEnd },
                },
            },
            {
                $lookup: {
                    from: "venues",
                    localField: "venueId",
                    foreignField: "_id",
                    as: "venue",
                },
            },
            { $unwind: "$venue" },
            ...(cityFilter ? [{ $match: { "venue.city": cityFilter } }] : []),
            {
                $lookup: {
                    from: "events",
                    localField: "eventId",
                    foreignField: "_id",
                    as: "event",
                },
            },
            { $unwind: "$event" },
            {
                $addFields: {
                    showTicketsSold: {
                        $sum: "$tierPrices.bookedCount",
                    },
                },
            },
            {
                $group: {
                    _id: {
                        city: "$venue.city",
                        eventId: "$event._id",
                        eventTitle: "$event.title",
                        category: "$event.category",
                    },
                    showCount: { $sum: 1 },
                    ticketsSold: { $sum: "$showTicketsSold" },
                },
            },
            {
                $group: {
                    _id: "$_id.city",
                    totalShows: { $sum: "$showCount" },
                    totalTicketsSold: { $sum: "$ticketsSold" },
                    events: {
                        $push: {
                            eventId: "$_id.eventId",
                            title: "$_id.eventTitle",
                            category: "$_id.category",
                            showCount: "$showCount",
                            ticketsSold: "$ticketsSold",
                        },
                    },
                },
            },
            {
                $project: {
                    _id: 0,
                    city: "$_id",
                    totalShows: 1,
                    totalTicketsSold: 1,
                    events: 1,
                },
            },
            { $sort: { city: 1 } },
        ];

        // 3B. Movie Play Count per Theater (this month)
        const moviePerTheaterPipeline = [
            {
                $match: {
                    status: { $ne: "CANCELLED" },
                    startTime: { $gte: monthStart, $lt: monthEnd },
                },
            },
            {
                $lookup: {
                    from: "events",
                    localField: "eventId",
                    foreignField: "_id",
                    as: "event",
                },
            },
            { $unwind: "$event" },
            { $match: { "event.category": "MOVIE" } },
            {
                $lookup: {
                    from: "venues",
                    localField: "venueId",
                    foreignField: "_id",
                    as: "venue",
                },
            },
            { $unwind: "$venue" },
            ...(cityFilter ? [{ $match: { "venue.city": cityFilter } }] : []),
            {
                $addFields: {
                    showTicketsSold: {
                        $sum: "$tierPrices.bookedCount",
                    },
                },
            },
            {
                $group: {
                    _id: {
                        eventId: "$event._id",
                        venueId: "$venue._id",
                    },
                    movieTitle: { $first: "$event.title" },
                    theaterName: { $first: "$venue.name" },
                    city: { $first: "$venue.city" },
                    showCount: { $sum: 1 },
                    ticketsSold: { $sum: "$showTicketsSold" },
                },
            },
            {
                $project: {
                    _id: 0,
                    eventId: "$_id.eventId",
                    venueId: "$_id.venueId",
                    movieTitle: 1,
                    theaterName: 1,
                    city: 1,
                    showCount: 1,
                    ticketsSold: 1,
                },
            },
            { $sort: { showCount: -1, ticketsSold: -1 } },
        ];

        const [cityEventsReport, moviePlayCountPerTheater] = await Promise.all([
            Show.aggregate(cityEventsPipeline),
            Show.aggregate(moviePerTheaterPipeline),
        ]);

        return res.status(200).json({
            success: true,
            monthRange: { start: monthStart, end: monthEnd },
            cityEventsReport,
            moviePlayCountPerTheater,
        });
    } catch (error) {
        console.error("getCityAndTheaterAnalytics error:", error);
        return res.status(500).json({
            success: false,
            message: "Internal Server Error",
        });
    }
};

/**
  * 4A. List Users & Organizers
  * GET /api/v1/admin/users?role=ORGANIZER&isVerified=false&search=...
  */
export const getAllUsers = async (req, res) => {
    try {
        const { role, isVerified, search } = req.query;
        const filter = {};

        if (role && ["USER", "MANAGEMENT", "ADMIN"].includes(String(role).toUpperCase())) {
            filter.role = String(role).toUpperCase();
        }
        if (isVerified === "true") filter.isVerified = true;
        if (isVerified === "false") filter.isVerified = false;
        if (search && String(search).trim()) {
            const rx = new RegExp(escapeRegex(String(search).trim()), "i");
            filter.$or = [{ name: rx }, { email: rx }];
        }

        const [users, roleAgg] = await Promise.all([
            User.find(filter).sort({ createdAt: -1 }).limit(100),
            User.aggregate([{ $group: { _id: "$role", count: { $sum: 1 } } }]),
        ]);

        const roleCounts = roleAgg.reduce((acc, item) => {
            acc[item._id] = item.count;
            return acc;
        }, {});

        return res.status(200).json({
            success: true,
            count: users.length,
            roleCounts,
            users,
        });
    } catch (error) {
        console.error("getAllUsers error:", error);
        return res.status(500).json({ success: false, message: "Internal Server Error" });
    }
};

/**
  * 4B. Verify / Unverify Organizer or User
  * PATCH /api/v1/admin/users/:id/verify
  */
export const updateUserVerification = async (req, res) => {
    try {
        const { id } = req.params;
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ success: false, message: "Invalid user ID" });
        }

        const user = await User.findById(id);
        if (!user) {
            return res.status(404).json({ success: false, message: "User not found" });
        }

        user.isVerified =
            typeof req.body?.isVerified === "boolean"
                ? req.body.isVerified
                : !user.isVerified;
        await user.save();

        return res.status(200).json({
            success: true,
            message: `User ${user.isVerified ? "verified" : "unverified"} successfully`,
            user,
        });
    } catch (error) {
        console.error("updateUserVerification error:", error);
        return res.status(500).json({ success: false, message: "Internal Server Error" });
    }
};

/**
  * 4C. Update User Role
  * PATCH /api/v1/admin/users/:id/role
  */
export const updateUserRole = async (req, res) => {
    try {
        const { id } = req.params;
        const nextRole = String(req.body?.role || "").toUpperCase();
        const allowedRoles = ["USER", "MANAGEMENT", "ADMIN"];

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ success: false, message: "Invalid user ID" });
        }
        if (!allowedRoles.includes(nextRole)) {
            return res.status(400).json({ success: false, message: "Invalid role value" });
        }
        if (req.user?._id?.toString() === id && nextRole !== "ADMIN") {
            return res.status(400).json({
                success: false,
                message: "You cannot demote your own active Admin account",
            });
        }

        const user = await User.findByIdAndUpdate(
            id,
            { role: nextRole },
            { new: true, runValidators: true }
        );
        if (!user) {
            return res.status(404).json({ success: false, message: "User not found" });
        }

        return res.status(200).json({
            success: true,
            message: `Role updated to ${nextRole}`,
            user,
        });
    } catch (error) {
        console.error("updateUserRole error:", error);
        return res.status(500).json({ success: false, message: "Internal Server Error" });
    }
};

/**
  * 5A. List Events for Approval & Moderation
  * GET /api/v1/admin/events?approvalStatus=PENDING&category=MOVIE&search=...
  */
export const getAllEventsForAdmin = async (req, res) => {
    try {
        const { approvalStatus, category, search } = req.query;
        const filter = {};

        if (
            approvalStatus &&
            ["PENDING", "APPROVED", "REJECTED"].includes(String(approvalStatus).toUpperCase())
        ) {
            filter.approvalStatus = String(approvalStatus).toUpperCase();
        }
        if (
            category &&
            ["MOVIE", "CONCERT", "COMEDY", "SPORTS", "THEATRE"].includes(
                String(category).toUpperCase()
            )
        ) {
            filter.category = String(category).toUpperCase();
        }
        if (search && String(search).trim()) {
            filter.title = new RegExp(escapeRegex(String(search).trim()), "i");
        }

        const [events, statusAgg] = await Promise.all([
            Event.find(filter)
                .populate("createdBy", "name email role")
                .sort({ createdAt: -1 })
                .limit(100),
            Event.aggregate([{ $group: { _id: "$approvalStatus", count: { $sum: 1 } } }]),
        ]);

        const statusCounts = statusAgg.reduce((acc, item) => {
            acc[item._id] = item.count;
            return acc;
        }, {});

        return res.status(200).json({
            success: true,
            count: events.length,
            statusCounts,
            events,
        });
    } catch (error) {
        console.error("getAllEventsForAdmin error:", error);
        return res.status(500).json({ success: false, message: "Internal Server Error" });
    }
};

/**
  * 5B. Approve / Reject / Toggle Active Status on an Event
  * PATCH /api/v1/admin/events/:id/approval
  */
export const updateEventApproval = async (req, res) => {
    try {
        const { id } = req.params;
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ success: false, message: "Invalid event ID" });
        }

        const updates = {};
        if (req.body?.approvalStatus !== undefined) {
            const nextStatus = String(req.body.approvalStatus).toUpperCase();
            if (!["PENDING", "APPROVED", "REJECTED"].includes(nextStatus)) {
                return res.status(400).json({ success: false, message: "Invalid approvalStatus" });
            }
            updates.approvalStatus = nextStatus;
        }
        if (typeof req.body?.isActive === "boolean") {
            updates.isActive = req.body.isActive;
        }

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                success: false,
                message: "Provide approvalStatus or isActive to update",
            });
        }

        const event = await Event.findByIdAndUpdate(id, updates, {
            new: true,
            runValidators: true,
        }).populate("createdBy", "name email role");

        if (!event) {
            return res.status(404).json({ success: false, message: "Event not found" });
        }

        return res.status(200).json({
            success: true,
            message: "Event moderation status updated",
            event,
        });
    } catch (error) {
        console.error("updateEventApproval error:", error);
        return res.status(500).json({ success: false, message: "Internal Server Error" });
    }
};

/**
  * 6. View Platform Bookings
  * GET /api/v1/admin/bookings?status=CONFIRMED&search=TR-...
  */
export const getAllBookingsForAdmin = async (req, res) => {
    try {
        const { status, search } = req.query;
        const filter = {};

        if (
            status &&
            ["PENDING", "CONFIRMED", "FAILED", "CANCELLED"].includes(String(status).toUpperCase())
        ) {
            filter.status = String(status).toUpperCase();
        }
        if (search && String(search).trim()) {
            filter.bookingCode = new RegExp(escapeRegex(String(search).trim()), "i");
        }

        const [bookings, statusAgg] = await Promise.all([
            Booking.find(filter)
                .populate("userId", "name email")
                .populate({
                    path: "showId",
                    select: "startTime eventId venueId",
                    populate: [
                        { path: "eventId", select: "title category" },
                        { path: "venueId", select: "name city" },
                    ],
                })
                .sort({ createdAt: -1 })
                .limit(100),
            Booking.aggregate([
                {
                    $group: {
                        _id: "$status",
                        count: { $sum: 1 },
                        amount: { $sum: "$totalAmount" },
                    },
                },
            ]),
        ]);

        const statusCounts = statusAgg.reduce((acc, item) => {
            acc[item._id] = { count: item.count, amount: item.amount };
            return acc;
        }, {});

        return res.status(200).json({
            success: true,
            count: bookings.length,
            statusCounts,
            bookings,
        });
    } catch (error) {
        console.error("getAllBookingsForAdmin error:", error);
        return res.status(500).json({ success: false, message: "Internal Server Error" });
    }
};

/**
  * 7. Monitor Platform Payments
  * GET /api/v1/admin/payments?status=CAPTURED&search=order_...
  */
export const getAllPaymentsForAdmin = async (req, res) => {
    try {
        const { status, search } = req.query;
        const filter = {};

        if (
            status &&
            ["CREATED", "AUTHORIZED", "CAPTURED", "FAILED", "REFUNDED"].includes(
                String(status).toUpperCase()
            )
        ) {
            filter.status = String(status).toUpperCase();
        }
        if (search && String(search).trim()) {
            const rx = new RegExp(escapeRegex(String(search).trim()), "i");
            filter.$or = [{ razorpayOrderId: rx }, { razorpayPaymentId: rx }];
        }

        const [payments, summaryAgg] = await Promise.all([
            Payment.find(filter)
                .populate("userId", "name email")
                .populate("bookingId", "bookingCode status totalAmount")
                .sort({ createdAt: -1 })
                .limit(100),
            Payment.aggregate([
                {
                    $group: {
                        _id: "$status",
                        count: { $sum: 1 },
                        amount: { $sum: "$amount" },
                    },
                },
            ]),
        ]);

        const byStatus = summaryAgg.reduce((acc, item) => {
            acc[item._id] = { count: item.count, amount: item.amount };
            return acc;
        }, {});

        return res.status(200).json({
            success: true,
            count: payments.length,
            summary: {
                totalPayments: summaryAgg.reduce((sum, item) => sum + item.count, 0),
                capturedAmount: byStatus.CAPTURED?.amount || 0,
                capturedCount: byStatus.CAPTURED?.count || 0,
                failedCount: byStatus.FAILED?.count || 0,
                refundedAmount: byStatus.REFUNDED?.amount || 0,
                byStatus,
            },
            payments,
        });
    } catch (error) {
        console.error("getAllPaymentsForAdmin error:", error);
        return res.status(500).json({ success: false, message: "Internal Server Error" });
    }
};

/**
  * 7. Book Theater Management (Admin)
  * POST /api/v1/admin/book-theaters
  */
export const createBookTheater = async (req, res) => {
    try {
        const {
            theaterName,
            noOfScreens,
            averageMoviePrice,
            noOfTimeSlots,
            noOfSeatArrangementsPerSection,
            noOfSeats,
            city = "",
            address = "",
            screenFormats = ["2D"],
            movieTimeSlots = [],
            reserved3DScreens = [],
            amenities = [],
            theaterRentalCost = 0,
            contactPhone = "",
            contactEmail = "",
            ownerEmail = "",
            notes = "",
        } = req.body;

        if (
            !theaterName ||
            noOfScreens === undefined ||
            averageMoviePrice === undefined ||
            noOfTimeSlots === undefined ||
            noOfSeatArrangementsPerSection === undefined ||
            noOfSeats === undefined
        ) {
            return res.status(400).json({
                success: false,
                message:
                    "theaterName, noOfScreens, averageMoviePrice, noOfTimeSlots, noOfSeatArrangementsPerSection, and noOfSeats are required",
            });
        }

        const bookedTheater = await BookTheater.create({
            theaterName: String(theaterName).trim(),
            noOfScreens: Number(noOfScreens),
            averageMoviePrice: Number(averageMoviePrice),
            noOfTimeSlots: Number(noOfTimeSlots),
            noOfSeatArrangementsPerSection: Number(noOfSeatArrangementsPerSection),
            noOfSeats: Number(noOfSeats),
            adminId: req.user.id,
            city: String(city || "").trim().toLowerCase(),
            address: String(address || "").trim(),
            screenFormats:
                Array.isArray(screenFormats) && screenFormats.length > 0
                    ? screenFormats
                    : ["2D"],
            movieTimeSlots: Array.isArray(movieTimeSlots)
                ? movieTimeSlots.map((s) => String(s).trim()).filter(Boolean)
                : [],
            reserved3DScreens: Array.isArray(reserved3DScreens)
                ? reserved3DScreens.map((s) => String(s).trim()).filter(Boolean)
                : [],
            amenities: Array.isArray(amenities) ? amenities : [],
            theaterRentalCost: Number(theaterRentalCost || 0),
            contactPhone: String(contactPhone || "").trim(),
            contactEmail: String(contactEmail || "").trim().toLowerCase(),
            ownerEmail: String(ownerEmail || contactEmail || "").trim().toLowerCase(),
            notes: String(notes || "").trim(),
        });

        return res.status(201).json({
            success: true,
            message: "Theater booked successfully",
            bookedTheater,
        });
    } catch (error) {
        if (error.name === "ValidationError") {
            return res.status(400).json({ success: false, message: error.message });
        }
        console.error("createBookTheater error:", error);
        return res.status(500).json({ success: false, message: "Internal Server Error" });
    }
};

/**
  * GET /api/v1/admin/book-theaters
  */
export const getBookTheaters = async (req, res) => {
    try {
        const { status, search } = req.query;
        const filter = {};
        if (
            status &&
            ["PENDING", "CONFIRMED", "ACTIVE", "CANCELLED", "COMPLETED"].includes(
                String(status).toUpperCase()
            )
        ) {
            filter.bookingStatus = String(status).toUpperCase();
        }
        if (search && String(search).trim()) {
            const rx = new RegExp(escapeRegex(String(search).trim()), "i");
            filter.$or = [{ theaterName: rx }, { city: rx }, { address: rx }];
        }

        const bookedTheaters = await BookTheater.find(filter)
            .populate("adminId", "name email")
            .sort({ createdAt: -1 });

        const summary = bookedTheaters.reduce(
            (acc, item) => {
                acc.totalTheaters += 1;
                acc.totalScreens += item.noOfScreens || 0;
                acc.totalSeats += item.noOfSeats || 0;
                acc.totalEstimatedDailyRevenue += item.estimatedDailyRevenue || 0;
                return acc;
            },
            {
                totalTheaters: 0,
                totalScreens: 0,
                totalSeats: 0,
                totalEstimatedDailyRevenue: 0,
            }
        );

        return res.status(200).json({
            success: true,
            count: bookedTheaters.length,
            summary,
            bookedTheaters,
        });
    } catch (error) {
        console.error("getBookTheaters error:", error);
        return res.status(500).json({ success: false, message: "Internal Server Error" });
    }
};

/**
  * PATCH /api/v1/admin/book-theaters/:id
  */
export const updateBookTheater = async (req, res) => {
    try {
        const { id } = req.params;
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ success: false, message: "Invalid theater booking ID" });
        }
        const bookedTheater = await BookTheater.findById(id);
        if (!bookedTheater) {
            return res.status(404).json({ success: false, message: "Theater booking not found" });
        }
        const updatableFields = [
            "theaterName",
            "noOfScreens",
            "averageMoviePrice",
            "noOfTimeSlots",
            "noOfSeatArrangementsPerSection",
            "noOfSeats",
            "city",
            "address",
            "screenFormats",
            "movieTimeSlots",
            "reserved3DScreens",
            "bookingStatus",
            "theaterRentalCost",
            "contactPhone",
            "ownerEmail",
            "notes",
        ];
        for (const field of updatableFields) {
            if (req.body[field] !== undefined) {
                bookedTheater[field] = req.body[field];
            }
        }
        await bookedTheater.save();
        return res.status(200).json({
            success: true,
            message: "Theater booking updated successfully",
            bookedTheater,
        });
    } catch (error) {
        if (error.name === "ValidationError") {
            return res.status(400).json({ success: false, message: error.message });
        }
        console.error("updateBookTheater error:", error);
        return res.status(500).json({ success: false, message: "Internal Server Error" });
    }
};

/**
  * DELETE /api/v1/admin/book-theaters/:id
  */
export const deleteBookTheater = async (req, res) => {
    try {
        const { id } = req.params;
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ success: false, message: "Invalid theater booking ID" });
        }
        const deleted = await BookTheater.findByIdAndDelete(id);
        if (!deleted) {
            return res.status(404).json({ success: false, message: "Theater booking not found" });
        }
        return res.status(200).json({
            success: true,
            message: "Theater booking deleted successfully",
        });
    } catch (error) {
        console.error("deleteBookTheater error:", error);
        return res.status(500).json({ success: false, message: "Internal Server Error" });
    }
};
