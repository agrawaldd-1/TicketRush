import mongoose from "mongoose";
import { Movie } from "../models/Movie.js";
import { BookMovie } from "../models/BookMovie.js";
import { BookTheater } from "../models/BookTheater.js";
import { ManagementEvent } from "../models/ManagementEvent.js";

const parseTimeSlotMinutes = (slotStr) => {
  const raw = String(slotStr || "").trim().toUpperCase();
  const match = raw.match(/^(\d{1,2}):(\d{2})(?:\s*(AM|PM))?$/);
  if (!match) return null;
  let hours = Number(match[1]);
  const minutes = Number(match[2]);
  const meridiem = match[3];
  if (meridiem === "PM" && hours < 12) hours += 12;
  if (meridiem === "AM" && hours === 12) hours = 0;
  return hours * 60 + minutes;
};

const isSameLocalDay = (d1, d2) =>
  d1.getFullYear() === d2.getFullYear() &&
  d1.getMonth() === d2.getMonth() &&
  d1.getDate() === d2.getDate();

/**
 * Get currently running movies & live events (filtered by city if provided)
 * GET /api/v1/public/movies?city=nagpur
 */
export const getPublicMoviesAndEvents = async (req, res) => {
  try {
    const rawCity = req.query.city ? String(req.query.city).trim().toLowerCase() : "";

    const [theaterCities, eventCities] = await Promise.all([
      BookTheater.distinct("city", { isActive: true }),
      ManagementEvent.distinct("city"),
    ]);
    const cities = [
      ...new Set(
        [...theaterCities, ...eventCities]
          .map((c) => String(c || "").trim().toLowerCase())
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
    console.error("getPublicMoviesAndEvents error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

/**
 * Get running movie details, trailer, cast, & scheduled theater timetables (filtered by city)
 * GET /api/v1/public/movies/:movieId?city=nagpur
 */
export const getPublicMovieDetails = async (req, res) => {
  try {
    const { movieId } = req.params;
    const rawCity = req.query.city ? String(req.query.city).trim().toLowerCase() : "";

    if (!mongoose.Types.ObjectId.isValid(movieId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid movieId",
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
      .map((sch) => {
        const obj = typeof sch.toObject === "function" ? sch.toObject() : sch;
        if (rawCity && rawCity !== "all") {
          obj.theaters = (obj.theaters || []).filter(
            (t) => (t.city || "").toLowerCase() === rawCity
          );
        }
        const allowedNames = new Set(obj.theaters.map((t) => t.theaterName));
        const isToday = isSameLocalDay(new Date(obj.bookDate), now);

        obj.screenTimetable = (obj.screenTimetable || []).filter((s) => {
          const theaterMatch = [...allowedNames].some((name) =>
            s.screenNumber?.startsWith(name)
          );
          if (!theaterMatch) return false;
          if (isToday) {
            const m = parseTimeSlotMinutes(s.timeSlot);
            if (m !== null && m <= nowMinutes) return false;
          }
          return true;
        });

        // Keep only theaters that still have at least 1 upcoming slot
        const activeTheaterNames = new Set(
          obj.screenTimetable.map((s) =>
            String(s.screenNumber || "").split("—")[0].trim()
          )
        );
        obj.theaters = obj.theaters.filter((t) =>
          activeTheaterNames.has(t.theaterName)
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
    console.error("getPublicMovieDetails error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};
