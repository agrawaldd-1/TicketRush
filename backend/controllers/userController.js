import mongoose from "mongoose";
import { Movie } from "../models/Movie.js";
import { BookMovie } from "../models/BookMovie.js";
import { BookTheater } from "../models/BookTheater.js";
import { ManagementEvent } from "../models/ManagementEvent.js";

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
        let events = [];

        if (rawCity && rawCity !== "all") {
            const movieIdsInCity = await BookMovie.find({
                "theaters.city": rawCity,
            }).distinct("movieId");

            [movies, events] = await Promise.all([
                Movie.find({ _id: { $in: movieIdsInCity }, isRunning: true }).sort({
                    createdAt: -1,
                }),
                ManagementEvent.find({ city: rawCity }).sort({
                    eventDate: -1,
                    createdAt: -1,
                }),
            ]);
        } else {
            [movies, events] = await Promise.all([
                Movie.find({ isRunning: true }).sort({ createdAt: -1 }),
                ManagementEvent.find({}).sort({ eventDate: -1, createdAt: -1 }),
            ]);
        }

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
