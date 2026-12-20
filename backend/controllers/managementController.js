import mongoose from "mongoose";
import cloudinary from "../config/cloudinary.js";
import { sendEmail } from "../utils/mailer.js";
import {
    buildMovieBookingEmail,
    buildEventBookingEmail,
} from "../utils/emailTemplates.js";
import { BookMovie } from "../models/BookMovie.js";
import { BookTheater } from "../models/BookTheater.js";
import { ManagementEvent } from "../models/ManagementEvent.js";
import { Movie } from "../models/Movie.js";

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

const uploadBufferToCloudinary = (buffer, folder, resourceType = "image") => {
    return new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
            { folder, resource_type: resourceType },
            (error, result) => {
                if (error) {
                    return reject(error);
                }

                return resolve(result.secure_url);
            }
        );

        stream.end(buffer);
    });
};

export const getRegisteredTheatersForManagement = async (req, res) => {
    try {
        const { city } = req.query;
        const filter = { isActive: true };

        if (city && String(city).trim() && String(city).toUpperCase() !== "ALL") {
            filter.city = String(city).trim().toLowerCase();
        }

        const [theaters, allCities] = await Promise.all([
            BookTheater.find(filter)
                .select(
                    "theaterName city noOfScreens averageMoviePrice noOfTimeSlots movieTimeSlots reserved3DScreens screenFormats ownerEmail"
                )
                .sort({ city: 1, theaterName: 1 }),
            BookTheater.distinct("city", { isActive: true }),
        ]);

        const cities = allCities.filter(Boolean).sort();

        return res.status(200).json({
            success: true,
            count: theaters.length,
            cities,
            theaters,
        });
    } catch (error) {
        console.error("Get Registered Theaters Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};

export const createBookMovie = async (req, res) => {
    try {
        const {
            cities = [],
            theaters = [],
            movieId,
            movieCategory = "NORMAL",
            movieFormat = "2D",
            bookDate,
            dayType = "NORMAL_DAY",
            specialDayLabel = "",
            priceMultiplier = 1.0,
        } = req.body;

        if (!Array.isArray(theaters) || theaters.length === 0 || !movieId || !bookDate) {
            return res.status(400).json({
                success: false,
                message: "theaters (at least 1), movieId, and bookDate are required",
            });
        }

        if (!mongoose.Types.ObjectId.isValid(movieId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid movie id",
            });
        }

        const selectedMovie = await Movie.findOne({
            _id: movieId,
            managementId: req.user.id,
        });

        if (!selectedMovie) {
            return res.status(404).json({
                success: false,
                message: "Selected movie not found",
            });
        }

        if (!selectedMovie.isRunning) {
            return res.status(400).json({
                success: false,
                message: `"${selectedMovie.title}" has been discontinued and cannot be booked.`,
            });
        }

        const theaterIds = theaters.map((theater) => theater.theaterId || theater._id || theater);
        const invalidId = theaterIds.find((id) => !mongoose.Types.ObjectId.isValid(id));

        if (invalidId) {
            return res.status(400).json({
                success: false,
                message: "Invalid theater id in selection",
            });
        }

        const existingTheaters = await BookTheater.find({
            _id: { $in: theaterIds },
        }).select(
            "theaterName city noOfScreens averageMoviePrice movieTimeSlots reserved3DScreens ownerEmail contactEmail"
        );

        if (existingTheaters.length !== theaterIds.length) {
            return res.status(404).json({
                success: false,
                message: "One or more selected theaters were not found",
            });
        }

        const theaterMap = new Map(
            existingTheaters.map((doc) => [doc._id.toString(), doc])
        );

        const targetDate = new Date(bookDate);
        const dayStart = new Date(targetDate);
        dayStart.setHours(0, 0, 0, 0);

        const dayEnd = new Date(targetDate);
        dayEnd.setHours(23, 59, 59, 999);

        const sameDayBookings = await BookMovie.find({
            "theaters.theaterId": { $in: theaterIds },
            bookDate: { $gte: dayStart, $lte: dayEnd },
        }).select("movieTitle theaters.theaterId screenTimetable");

        const format = String(movieFormat || "2D").toUpperCase();
        const autoTimetable = [];
        const validDocs = [];
        const skippedTheaters = [];
        const now = new Date();
        const nowMinutes = now.getHours() * 60 + now.getMinutes();

        for (const doc of existingTheaters) {
            const reserved3D = (doc.reserved3DScreens || []).map((screen) => screen.trim());
            const reserved3DLower = reserved3D.map((screen) => screen.toLowerCase());
            const allScreens = Array.from(
                { length: Math.max(1, Number(doc.noOfScreens || 1)) },
                (_, index) => `Screen ${index + 1}`
            );

            const usedScreens = new Set();

            for (const booking of sameDayBookings) {
                const hasTheater = booking.theaters.some(
                    (theater) => theater.theaterId.toString() === doc._id.toString()
                );

                if (hasTheater) {
                    for (const slot of booking.screenTimetable || []) {
                        if (slot.screenNumber) {
                            const screenOnly = slot.screenNumber
                                .split("—")
                                .pop()
                                .trim()
                                .toLowerCase();
                            usedScreens.add(screenOnly);
                        }
                    }
                }
            }

            let assignedScreen = null;

            if (format === "3D") {
                if (reserved3D.length === 0) {
                    skippedTheaters.push({
                        theaterName: doc.theaterName,
                        reason: "No preserved 3D screen",
                    });
                    continue;
                }

                assignedScreen = reserved3D.find(
                    (screen) => !usedScreens.has(screen.toLowerCase())
                );

                if (!assignedScreen) {
                    skippedTheaters.push({
                        theaterName: doc.theaterName,
                        reason: `3D screen busy on ${targetDate.toLocaleDateString()}`,
                    });
                    continue;
                }
            } else {
                const candidate2DScreens = allScreens.filter(
                    (screen) => !reserved3DLower.includes(screen.toLowerCase())
                );

                assignedScreen = candidate2DScreens.find(
                    (screen) => !usedScreens.has(screen.toLowerCase())
                );

                if (!assignedScreen) {
                    skippedTheaters.push({
                        theaterName: doc.theaterName,
                        reason: `No 2D screen available on ${targetDate.toLocaleDateString()}`,
                    });
                    continue;
                }
            }

            const rawSlots =
                doc.movieTimeSlots?.length > 0
                    ? doc.movieTimeSlots
                    : ["10:00", "13:15", "16:30", "19:45"];

            const slots = isSameLocalDay(targetDate, now)
                ? rawSlots.filter((timeSlot) => {
                      const slotMinutes = parseTimeSlotMinutes(timeSlot);
                      return slotMinutes === null || slotMinutes > nowMinutes;
                  })
                : rawSlots;

            if (slots.length === 0) {
                skippedTheaters.push({
                    theaterName: doc.theaterName,
                    reason: "All showtime slots for today have already passed",
                });
                continue;
            }

            validDocs.push(doc);

            for (const timeSlot of slots) {
                autoTimetable.push({
                    screenNumber: `${doc.theaterName} — ${assignedScreen}`,
                    format,
                    timeSlot,
                });
            }
        }

        if (validDocs.length === 0) {
            return res.status(400).json({
                success: false,
                message: `No eligible theaters available for ${format} on ${targetDate.toLocaleDateString()}.`,
                skippedTheaters,
            });
        }

        const validIds = new Set(validDocs.map((doc) => doc._id.toString()));

        const normalizedTheaters = theaters
            .filter((item) => validIds.has(String(item.theaterId || item._id || item)))
            .map((item) => {
                const tid = String(item.theaterId || item._id || item);
                const doc = theaterMap.get(tid);
                const basePrice =
                    item.basePrice !== undefined && item.basePrice !== ""
                        ? Number(item.basePrice)
                        : Number(doc.averageMoviePrice || 0);

                return {
                    theaterId: doc._id,
                    theaterName: doc.theaterName,
                    city: doc.city || "",
                    basePrice,
                };
            });

        const bookMovie = await BookMovie.create({
            managementId: req.user.id,
            cities: Array.isArray(cities)
                ? cities.map((city) => String(city).trim().toLowerCase()).filter(Boolean)
                : [],
            theaters: normalizedTheaters,
            movieId: selectedMovie._id,
            movieTitle: selectedMovie.title,
            movieCategory,
            movieFormat: format,
            bookDate: targetDate,
            dayType,
            specialDayLabel: String(specialDayLabel || "").trim(),
            priceMultiplier: Number(priceMultiplier || 1.0),
            screenTimetable: autoTimetable,
        });

        const ownerEmails = [
            ...new Set(
                validDocs
                    .map((doc) =>
                        String(doc.ownerEmail || doc.contactEmail || "")
                            .trim()
                            .toLowerCase()
                    )
                    .filter(Boolean)
            ),
        ];

        const theaterRows = validDocs.map((doc) => {
            const matched = normalizedTheaters.find(
                (item) => item.theaterId.toString() === doc._id.toString()
            );
            const finalPrice = Math.round(
                Number(matched?.basePrice || 0) * Number(priceMultiplier || 1.0)
            );
            const docSlots = autoTimetable.filter((slot) =>
                slot.screenNumber.startsWith(doc.theaterName)
            );
            const assignedScreen =
                docSlots[0]?.screenNumber.split("—").pop().trim() || "Screen 1";
            const timeSlots = docSlots.map((slot) => slot.timeSlot);

            return {
                theaterName: doc.theaterName,
                city: doc.city,
                assignedScreen,
                timeSlots,
                finalPrice,
            };
        });

        const html = buildMovieBookingEmail({
            movieTitle: bookMovie.movieTitle,
            posterUrl: selectedMovie.posterUrl,
            movieCategory: bookMovie.movieCategory,
            movieFormat: format,
            bookDate: bookMovie.bookDate,
            dayType: bookMovie.dayType,
            specialDayLabel: bookMovie.specialDayLabel,
            theaterRows,
        });

        const attachments = selectedMovie.posterUrl
            ? [
                  {
                      filename: `${bookMovie.movieTitle.replace(/[^a-z0-9]/gi, "_")}_poster.jpg`,
                      path: selectedMovie.posterUrl,
                  },
              ]
            : [];

        const emailResult = await sendEmail({
            to: ownerEmails[0] || "",
            cc: ownerEmails.slice(1),
            subject: `Movie Release Scheduled: ${bookMovie.movieTitle} (${format})`,
            html,
            text: `"${bookMovie.movieTitle}" (${bookMovie.movieCategory}, ${format}) scheduled on ${new Date(
                bookMovie.bookDate
            ).toLocaleDateString()} across ${validDocs.length} theater(s).`,
            attachments,
        });

        return res.status(201).json({
            success: true,
            message:
                skippedTheaters.length > 0
                    ? `Movie booked in ${validDocs.length} theater(s) (${skippedTheaters.length} skipped without available ${format} screen) & owners notified`
                    : `Movie booked in ${validDocs.length} theater(s) & owners notified`,
            bookMovie,
            skippedTheaters,
            emailResult,
        });
    } catch (error) {
        if (error.name === "ValidationError") {
            return res.status(400).json({
                success: false,
                message: error.message,
            });
        }

        console.error("Create Book Movie Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};

export const getBookMovies = async (req, res) => {
    try {
        const movies = await BookMovie.find({ managementId: req.user.id }).sort({
            bookDate: -1,
            createdAt: -1,
        });

        return res.status(200).json({
            success: true,
            count: movies.length,
            movies,
        });
    } catch (error) {
        console.error("Get Book Movies Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};

export const deleteBookMovie = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid movie booking id",
            });
        }

        const deleted = await BookMovie.findOneAndDelete({
            _id: id,
            managementId: req.user.id,
        });

        if (!deleted) {
            return res.status(404).json({
                success: false,
                message: "Movie booking not found",
            });
        }

        return res.status(200).json({
            success: true,
            message: "Movie booking deleted successfully",
        });
    } catch (error) {
        console.error("Delete Book Movie Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};

export const createManagementEvent = async (req, res) => {
    try {
        const {
            eventTitle,
            eventType = "CONCERT",
            organizerEmail,
            city,
            venue,
            eventPrice,
            totalTickets,
            eventDate,
            posterUrl: rawPosterUrl = "",
        } = req.body;

        if (
            !eventTitle ||
            !organizerEmail ||
            !city ||
            !venue ||
            eventPrice === undefined ||
            totalTickets === undefined ||
            !eventDate
        ) {
            return res.status(400).json({
                success: false,
                message:
                    "eventTitle, organizerEmail, city, venue, eventPrice, totalTickets, and eventDate are required",
            });
        }

        let posterUrl = String(rawPosterUrl || "").trim();

        if (req.file) {
            posterUrl = await uploadBufferToCloudinary(
                req.file.buffer,
                "ticketrush/events",
                "image"
            );
        }

        const event = await ManagementEvent.create({
            managementId: req.user.id,
            eventTitle: String(eventTitle).trim(),
            eventType,
            organizerEmail: String(organizerEmail).trim().toLowerCase(),
            city: String(city).trim().toLowerCase(),
            venue: String(venue).trim(),
            posterUrl,
            eventPrice: Number(eventPrice),
            totalTickets: Number(totalTickets),
            eventDate: new Date(eventDate),
        });

        const orgEmails = String(event.organizerEmail || "")
            .split(",")
            .map((email) => email.trim().toLowerCase())
            .filter(Boolean);

        const eventHtml = buildEventBookingEmail({ event });

        const eventAttachments = event.posterUrl
            ? [
                  {
                      filename: `${event.eventTitle.replace(/[^a-z0-9]/gi, "_")}_poster.jpg`,
                      path: event.posterUrl,
                  },
              ]
            : [];

        const emailResult = await sendEmail({
            to: orgEmails[0] || "",
            cc: orgEmails.slice(1),
            subject: `Event Booked: ${event.eventTitle} (${event.eventType})`,
            html: eventHtml,
            text: `Your event "${event.eventTitle}" (${event.eventType}) has been booked at ${event.venue}, ${event.city} on ${new Date(
                event.eventDate
            ).toLocaleDateString()}. Price: ₹${event.eventPrice}, Tickets: ${event.totalTickets}.`,
            attachments: eventAttachments,
        });

        return res.status(201).json({
            success: true,
            message: "Event booked & email sent to organizer",
            event,
            emailResult,
        });
    } catch (error) {
        if (error.name === "ValidationError") {
            return res.status(400).json({
                success: false,
                message: error.message,
            });
        }

        console.error("Create Management Event Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};

export const getManagementEvents = async (req, res) => {
    try {
        const events = await ManagementEvent.find({
            managementId: req.user.id,
        }).sort({
            eventDate: -1,
            createdAt: -1,
        });

        return res.status(200).json({
            success: true,
            count: events.length,
            events,
        });
    } catch (error) {
        console.error("Get Management Events Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};

export const deleteManagementEvent = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid event id",
            });
        }

        const deleted = await ManagementEvent.findOneAndDelete({
            _id: id,
            managementId: req.user.id,
        });

        if (!deleted) {
            return res.status(404).json({
                success: false,
                message: "Event not found",
            });
        }

        return res.status(200).json({
            success: true,
            message: "Event deleted successfully",
        });
    } catch (error) {
        console.error("Delete Management Event Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};

export const createMovie = async (req, res) => {
    try {
        const {
            title,
            description = "",
            language = "Hindi",
            genre = "",
            durationMinutes = 140,
            releaseDate = "",
            trailerUrl: rawTrailerUrl = "",
            posterUrl: rawPosterUrl = "",
        } = req.body;

        if (!title || !String(title).trim()) {
            return res.status(400).json({
                success: false,
                message: "Movie title is required",
            });
        }

        let parsedCast = [];

        if (req.body.cast) {
            try {
                parsedCast =
                    typeof req.body.cast === "string"
                        ? JSON.parse(req.body.cast)
                        : req.body.cast;
            } catch {
                return res.status(400).json({
                    success: false,
                    message: "Invalid cast JSON format",
                });
            }
        }

        if (!Array.isArray(parsedCast) || parsedCast.length === 0) {
            return res.status(400).json({
                success: false,
                message: "At least one cast member (actor & character) is required",
            });
        }

        const posterFile = req.files?.poster?.[0];
        const trailerFile = req.files?.trailer?.[0];
        const castFiles = req.files?.castImages || [];

        let posterUrl = String(rawPosterUrl || "").trim();

        if (posterFile) {
            posterUrl = await uploadBufferToCloudinary(
                posterFile.buffer,
                "ticketrush/posters",
                "image"
            );
        }

        let trailerUrl = String(rawTrailerUrl || "").trim();

        if (trailerFile) {
            trailerUrl = await uploadBufferToCloudinary(
                trailerFile.buffer,
                "ticketrush/trailers",
                "video"
            );
        }

        if (!trailerUrl) {
            return res.status(400).json({
                success: false,
                message: "Movie trailer video or trailer URL is required",
            });
        }

        const castWithImages = [];
        let fileCursor = 0;

        for (const member of parsedCast) {
            let imageUrl = String(member.imageUrl || "").trim();

            if (member.hasFile && castFiles[fileCursor]) {
                imageUrl = await uploadBufferToCloudinary(
                    castFiles[fileCursor].buffer,
                    "ticketrush/cast",
                    "image"
                );
                fileCursor += 1;
            }

            if (!member.actorName || !member.characterName || !imageUrl) {
                return res.status(400).json({
                    success: false,
                    message: "Every cast member needs actorName, characterName, and an image",
                });
            }

            castWithImages.push({
                actorName: String(member.actorName).trim(),
                characterName: String(member.characterName).trim(),
                imageUrl,
            });
        }

        const movie = await Movie.create({
            managementId: req.user.id,
            title: String(title).trim(),
            description: String(description || "").trim(),
            language: String(language || "Hindi")
                .split(",")
                .map((item) => item.trim())
                .filter(Boolean),
            genre: String(genre || "")
                .split(",")
                .map((item) => item.trim())
                .filter(Boolean),
            durationMinutes: Number(durationMinutes || 140),
            releaseDate: releaseDate ? new Date(releaseDate) : null,
            posterUrl,
            trailerUrl,
            cast: castWithImages,
        });

        return res.status(201).json({
            success: true,
            message: "Movie created with Cloudinary media!",
            movie,
        });
    } catch (error) {
        if (error.name === "ValidationError") {
            return res.status(400).json({
                success: false,
                message: error.message,
            });
        }

        console.error("Create Movie Error:", error);

        return res.status(500).json({
            success: false,
            message: error.message || "Internal server error",
        });
    }
};

export const getMovies = async (req, res) => {
    try {
        const filter = { managementId: req.user.id };

        if (req.query.isRunning === "true") {
            filter.isRunning = true;
        }

        if (req.query.isRunning === "false") {
            filter.isRunning = false;
        }

        const movies = await Movie.find(filter).sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: movies.length,
            movies,
        });
    } catch (error) {
        console.error("Get Movies Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};

export const toggleMovieStatus = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid movie id",
            });
        }

        const movie = await Movie.findOne({
            _id: id,
            managementId: req.user.id,
        });

        if (!movie) {
            return res.status(404).json({
                success: false,
                message: "Movie not found",
            });
        }

        const nextRunning =
            req.body.isRunning !== undefined
                ? Boolean(req.body.isRunning)
                : !movie.isRunning;

        movie.isRunning = nextRunning;
        await movie.save();

        return res.status(200).json({
            success: true,
            message: nextRunning
                ? `"${movie.title}" is now RUNNING`
                : `"${movie.title}" has been DISCONTINUED`,
            movie,
        });
    } catch (error) {
        console.error("Toggle Movie Status Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};

export const deleteMovie = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid movie id",
            });
        }

        const deleted = await Movie.findOneAndDelete({
            _id: id,
            managementId: req.user.id,
        });

        if (!deleted) {
            return res.status(404).json({
                success: false,
                message: "Movie not found",
            });
        }

        return res.status(200).json({
            success: true,
            message: "Movie deleted successfully",
        });
    } catch (error) {
        console.error("Delete Movie Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};
