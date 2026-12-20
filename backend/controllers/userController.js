import mongoose from "mongoose";
import { Movie } from "../models/Movie.js";
import { BookMovie } from "../models/BookMovie.js";
import { BookTheater } from "../models/BookTheater.js";
import { ManagementEvent } from "../models/ManagementEvent.js";
import { UserBooking } from "../models/UserBooking.js";
import {
    getActiveLockedSeats,
    getEventLockedTicketCount,
} from "../sockets/socketIO.js";

const parseTimeSlotMinutes = (slotStr) => {
    const raw = String(slotStr || "").trim().toUpperCase();
    const match = raw.match(/^(\d{1,2}):(\d{2})(?:\s*(AM|PM))?$/);

    if (!match) {
        return null;
    }

    let hours = Number(match[1]);
    const minutes = Number(match[2]);
    const meridiem = match[3];

    if (meridiem === "PM" && hours < 12) {
        hours += 12;
    }

    if (meridiem === "AM" && hours === 12) {
        hours = 0;
    }

    return hours * 60 + minutes;
};

const isSameLocalDay = (firstDate, secondDate) => {
    return (
        firstDate.getFullYear() === secondDate.getFullYear() &&
        firstDate.getMonth() === secondDate.getMonth() &&
        firstDate.getDate() === secondDate.getDate()
    );
};

export const getPublicMoviesAndEvents = async (req, res) => {
    try {
        const rawCity = req.query.city
            ? String(req.query.city).trim().toLowerCase()
            : "";

        const [theaterCities, eventCities] = await Promise.all([
            BookTheater.distinct("city", { isActive: true }),
            ManagementEvent.distinct("city"),
        ]);

        const cities = [
            ...new Set(
                [...theaterCities, ...eventCities]
                    .map((city) => String(city || "").trim().toLowerCase())
                    .filter(Boolean)
            ),
        ].sort();

        let movies = [];
        let rawEvents = [];

        if (rawCity && rawCity !== "all") {
            const movieIdsInCity = await BookMovie.find({
                "theaters.city": rawCity,
            }).distinct("movieId");

            [movies, rawEvents] = await Promise.all([
                Movie.find({ _id: { $in: movieIdsInCity }, isRunning: true }).sort({
                    createdAt: -1,
                }),
                ManagementEvent.find({ city: rawCity })
                    .sort({
                        eventDate: -1,
                        createdAt: -1,
                    })
                    .lean(),
            ]);
        } else {
            [movies, rawEvents] = await Promise.all([
                Movie.find({ isRunning: true }).sort({ createdAt: -1 }),
                ManagementEvent.find({})
                    .sort({
                        eventDate: -1,
                        createdAt: -1,
                    })
                    .lean(),
            ]);
        }

        const eventIds = rawEvents.map((ev) => ev._id);
        const bookedByEvent = new Map();

        if (eventIds.length > 0) {
            const bookedAgg = await UserBooking.aggregate([
                {
                    $match: {
                        bookingType: "EVENT",
                        eventId: { $in: eventIds },
                        status: "CONFIRMED",
                    },
                },
                {
                    $group: {
                        _id: "$eventId",
                        total: { $sum: "$ticketCount" },
                    },
                },
            ]);

            for (const row of bookedAgg) {
                bookedByEvent.set(String(row._id), Number(row.total || 0));
            }
        }

        const events = rawEvents.map((ev) => {
            const booked = bookedByEvent.get(String(ev._id)) || 0;
            const locked = getEventLockedTicketCount(ev._id);
            const remainingTickets = Math.max(
                0,
                Number(ev.totalTickets || 0) - booked
            );
            const availableTickets = Math.max(0, remainingTickets - locked);

            return {
                ...ev,
                bookedTickets: booked,
                lockedTickets: locked,
                remainingTickets,
                availableTickets,
            };
        });

        res.set("Cache-Control", "no-store");

        return res.status(200).json({
            success: true,
            city: rawCity || "all",
            cities,
            movies,
            events,
        });
    } catch (error) {
        console.error("Get Public Movies And Events Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};

const getRowLabel = (index) => {
    let n = index;
    let label = "";

    while (n >= 0) {
        label = String.fromCharCode((n % 26) + 65) + label;
        n = Math.floor(n / 26) - 1;
    }

    return label;
};

export const getMovieSeatLayout = async (req, res) => {
    try {
        const { scheduleId, theaterId, timeSlot } = req.query;

        if (!scheduleId || !theaterId || !timeSlot) {
            return res.status(400).json({
                success: false,
                message: "scheduleId, theaterId, and timeSlot are required",
            });
        }

        if (
            !mongoose.Types.ObjectId.isValid(scheduleId) ||
            !mongoose.Types.ObjectId.isValid(theaterId)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid scheduleId or theaterId",
            });
        }

        const [schedule, theater] = await Promise.all([
            BookMovie.findById(scheduleId),
            BookTheater.findById(theaterId),
        ]);

        if (!schedule || !theater) {
            return res.status(404).json({
                success: false,
                message: "Schedule or theater not found",
            });
        }

        const scheduledTheater = (schedule.theaters || []).find(
            (item) => item.theaterId.toString() === theaterId.toString()
        );

        if (!scheduledTheater) {
            return res.status(404).json({
                success: false,
                message: "Theater not found in this schedule",
            });
        }

        const theaterSlots = (schedule.screenTimetable || []).filter((slot) =>
            slot.screenNumber?.startsWith(theater.theaterName)
        );
        const assignedScreen =
            theaterSlots[0]?.screenNumber.split("—").pop().trim() || "Screen 1";

        const multiplier = Number(schedule.priceMultiplier || 1.0);
        const fallbackBase = Number(
            scheduledTheater.basePrice || theater.averageMoviePrice || 200
        );

        let rawSections = Array.isArray(theater.seatSections)
            ? theater.seatSections
            : [];

        if (rawSections.length === 0) {
            const sectionCount = Math.max(
                1,
                Number(theater.noOfSeatArrangementsPerSection || 3)
            );
            const totalSeats = Math.max(10, Number(theater.noOfSeats || 120));
            const seatsPerSection = Math.ceil(totalSeats / sectionCount);
            const defaultNames = ["Regular", "Premium", "VIP", "Recliner", "Balcony"];

            rawSections = Array.from({ length: sectionCount }, (_, idx) => {
                const seatsPerRow = 12;
                const rows = Math.max(1, Math.ceil(seatsPerSection / seatsPerRow));

                return {
                    sectionName: defaultNames[idx] || `Section ${idx + 1}`,
                    arrangementType: (defaultNames[idx] || "REGULAR").toUpperCase(),
                    rows,
                    seatsPerRow,
                    seatCount: rows * seatsPerRow,
                    sectionPrice: Math.round(fallbackBase * (1 + idx * 0.25)),
                };
            });
        }

        let rowCursor = 0;

        const sections = rawSections.map((sec) => {
            const rowCount = Math.max(1, Number(sec.rows || 4));
            const seatsPerRow = Math.max(1, Number(sec.seatsPerRow || 12));
            const baseSecPrice = Number(sec.sectionPrice || fallbackBase);
            const finalPrice = Math.round(baseSecPrice * multiplier);

            const rows = [];

            for (let r = 0; r < rowCount; r++) {
                const rowLabel = getRowLabel(rowCursor);
                rowCursor += 1;

                const seats = [];

                for (let s = 1; s <= seatsPerRow; s++) {
                    seats.push({
                        seatLabel: `${rowLabel}${s}`,
                        number: s,
                    });
                }

                rows.push({
                    rowLabel,
                    seats,
                });
            }

            return {
                sectionName: sec.sectionName,
                arrangementType: sec.arrangementType || "REGULAR",
                price: finalPrice,
                rowsCount: rowCount,
                seatsPerRow,
                totalSeats: rowCount * seatsPerRow,
                rows,
            };
        });

        const existingBookings = await UserBooking.find({
            bookingType: "MOVIE",
            bookMovieId: scheduleId,
            theaterId,
            timeSlot: String(timeSlot).trim(),
            status: "CONFIRMED",
        }).select("seats.seatLabel");

        const bookedSeats = [];

        for (const booking of existingBookings) {
            for (const seat of booking.seats || []) {
                if (seat.seatLabel) {
                    bookedSeats.push(seat.seatLabel);
                }
            }
        }

        const lockedSeats = getActiveLockedSeats(
            scheduleId,
            theaterId,
            timeSlot
        );

        res.set("Cache-Control", "no-store");

        return res.status(200).json({
            success: true,
            movieId: schedule.movieId,
            movieTitle: schedule.movieTitle,
            movieFormat: schedule.movieFormat || "2D",
            movieCategory: schedule.movieCategory,
            bookDate: schedule.bookDate,
            timeSlot: String(timeSlot).trim(),
            theaterId: theater._id,
            theaterName: theater.theaterName,
            city: theater.city,
            assignedScreen,
            sections,
            bookedSeats: [...new Set(bookedSeats)],
            lockedSeats,
        });
    } catch (error) {
        console.error("Get Movie Seat Layout Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};

export const getPublicMovieDetails = async (req, res) => {
    try {
        const { movieId } = req.params;
        const rawCity = req.query.city
            ? String(req.query.city).trim().toLowerCase()
            : "";

        if (!mongoose.Types.ObjectId.isValid(movieId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid movie id",
            });
        }

        const movie = await Movie.findOne({ _id: movieId, isRunning: true });

        if (!movie) {
            return res.status(404).json({
                success: false,
                message: "Running movie not found",
            });
        }

        const query = { movieId };

        if (rawCity && rawCity !== "all") {
            query["theaters.city"] = rawCity;
        }

        let schedules = await BookMovie.find(query).sort({
            bookDate: 1,
            createdAt: -1,
        });

        const now = new Date();
        const nowMinutes = now.getHours() * 60 + now.getMinutes();

        schedules = schedules
            .map((schedule) => {
                const obj =
                    typeof schedule.toObject === "function"
                        ? schedule.toObject()
                        : schedule;

                if (rawCity && rawCity !== "all") {
                    obj.theaters = (obj.theaters || []).filter(
                        (theater) => (theater.city || "").toLowerCase() === rawCity
                    );
                }

                const allowedNames = new Set(
                    obj.theaters.map((theater) => theater.theaterName)
                );
                const isToday = isSameLocalDay(new Date(obj.bookDate), now);

                obj.screenTimetable = (obj.screenTimetable || []).filter((slot) => {
                    const theaterMatch = [...allowedNames].some((name) =>
                        slot.screenNumber?.startsWith(name)
                    );

                    if (!theaterMatch) {
                        return false;
                    }

                    if (isToday) {
                        const slotMinutes = parseTimeSlotMinutes(slot.timeSlot);

                        if (slotMinutes !== null && slotMinutes <= nowMinutes) {
                            return false;
                        }
                    }

                    return true;
                });

                const activeTheaterNames = new Set(
                    obj.screenTimetable.map((slot) =>
                        String(slot.screenNumber || "").split("—")[0].trim()
                    )
                );

                obj.theaters = obj.theaters.filter((theater) =>
                    activeTheaterNames.has(theater.theaterName)
                );

                return obj;
            })
            .filter((obj) => obj.theaters.length > 0);

        res.set("Cache-Control", "no-store");

        return res.status(200).json({
            success: true,
            city: rawCity || "all",
            movie,
            schedules,
        });
    } catch (error) {
        console.error("Get Public Movie Details Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};

export const getPublicEventDetails = async (req, res) => {
    try {
        const { eventId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(eventId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid event id",
            });
        }

        const event = await ManagementEvent.findById(eventId).lean();

        if (!event) {
            return res.status(404).json({
                success: false,
                message: "Event not found",
            });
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
        const lockedTickets = getEventLockedTicketCount(eventId);
        const remainingTickets = Math.max(
            0,
            Number(event.totalTickets || 0) - bookedTickets
        );
        const availableTickets = Math.max(
            0,
            remainingTickets - lockedTickets
        );

        res.set("Cache-Control", "no-store");

        return res.status(200).json({
            success: true,
            event,
            bookedTickets,
            lockedTickets,
            remainingTickets,
            availableTickets,
        });
    } catch (error) {
        console.error("Get Public Event Details Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};
