import mongoose from "mongoose";
import cloudinary from "../config/cloudinary.js";
import { BookMovie } from "../models/BookMovie.js";
import { BookTheater } from "../models/BookTheater.js";
import { ManagementEvent } from "../models/ManagementEvent.js";
import { Movie } from "../models/Movie.js";

const uploadBufferToCloudinary = (buffer, folder, resourceType = "image") =>
  new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder, resource_type: resourceType },
      (error, result) => {
        if (error) return reject(error);
        return resolve(result.secure_url);
      }
    );
    stream.end(buffer);
  });

/**
 * Get Admin-booked theaters for Management to select when booking a movie
 * GET /api/v1/management/theaters
 */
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
          "theaterName city noOfScreens averageMoviePrice noOfTimeSlots screenFormats"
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
    console.error("getRegisteredTheatersForManagement error:", error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

/**
 * Book Movie Timetable
 * POST /api/v1/management/book-movies
 */
export const createBookMovie = async (req, res) => {
  try {
    const {
      cities = [],
      theaters = [],
      movieTitle,
      movieCategory = "NORMAL",
      bookDate,
      dayType = "NORMAL_DAY",
      specialDayLabel = "",
      priceMultiplier = 1.0,
      screenTimetable = [],
    } = req.body;

    if (
      !Array.isArray(theaters) ||
      theaters.length === 0 ||
      !movieTitle ||
      !bookDate
    ) {
      return res.status(400).json({
        success: false,
        message:
          "theaters (at least 1), movieTitle, and bookDate are required",
      });
    }

    const theaterIds = theaters.map((t) => t.theaterId || t._id || t);
    const invalidId = theaterIds.find((id) => !mongoose.Types.ObjectId.isValid(id));
    if (invalidId) {
      return res.status(400).json({ success: false, message: "Invalid theaterId in selection" });
    }

    const existingTheaters = await BookTheater.find({
      _id: { $in: theaterIds },
    }).select("theaterName city averageMoviePrice");

    if (existingTheaters.length !== theaterIds.length) {
      return res.status(404).json({
        success: false,
        message: "One or more selected theaters were not found",
      });
    }

    const theaterMap = new Map(
      existingTheaters.map((doc) => [doc._id.toString(), doc])
    );

    const normalizedTheaters = theaters.map((item) => {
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
        ? cities.map((c) => String(c).trim().toLowerCase()).filter(Boolean)
        : [],
      theaters: normalizedTheaters,
      movieTitle: String(movieTitle).trim(),
      movieCategory,
      bookDate: new Date(bookDate),
      dayType,
      specialDayLabel: String(specialDayLabel || "").trim(),
      priceMultiplier: Number(priceMultiplier || 1.0),
      screenTimetable,
    });

    return res.status(201).json({
      success: true,
      message: "Movie timetable booked successfully",
      bookMovie,
    });
  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json({ success: false, message: error.message });
    }
    console.error("createBookMovie error:", error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

/**
 * GET /api/v1/management/book-movies
 */
export const getBookMovies = async (req, res) => {
  try {
    const movies = await BookMovie.find({ managementId: req.user.id })
      .sort({ bookDate: -1, createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: movies.length,
      movies,
    });
  } catch (error) {
    console.error("getBookMovies error:", error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

/**
 * DELETE /api/v1/management/book-movies/:id
 */
export const deleteBookMovie = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: "Invalid movie booking ID" });
    }
    const deleted = await BookMovie.findOneAndDelete({
      _id: id,
      managementId: req.user.id,
    });
    if (!deleted) {
      return res.status(404).json({ success: false, message: "Movie booking not found" });
    }
    return res.status(200).json({
      success: true,
      message: "Movie booking deleted successfully",
    });
  } catch (error) {
    console.error("deleteBookMovie error:", error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

/**
 * Event Booking (Concerts, Standups, etc.)
 * POST /api/v1/management/events
 */
export const createManagementEvent = async (req, res) => {
  try {
    const { eventTitle, eventType = "CONCERT", eventPrice, totalTickets, eventDate } =
      req.body;

    if (
      !eventTitle ||
      eventPrice === undefined ||
      totalTickets === undefined ||
      !eventDate
    ) {
      return res.status(400).json({
        success: false,
        message: "eventTitle, eventPrice, totalTickets, and eventDate are required",
      });
    }

    const event = await ManagementEvent.create({
      managementId: req.user.id,
      eventTitle: String(eventTitle).trim(),
      eventType,
      eventPrice: Number(eventPrice),
      totalTickets: Number(totalTickets),
      eventDate: new Date(eventDate),
    });

    return res.status(201).json({
      success: true,
      message: "Event booked successfully",
      event,
    });
  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json({ success: false, message: error.message });
    }
    console.error("createManagementEvent error:", error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

/**
 * GET /api/v1/management/events
 */
export const getManagementEvents = async (req, res) => {
  try {
    const events = await ManagementEvent.find({ managementId: req.user.id }).sort({
      eventDate: -1,
      createdAt: -1,
    });

    return res.status(200).json({
      success: true,
      count: events.length,
      events,
    });
  } catch (error) {
    console.error("getManagementEvents error:", error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

/**
 * DELETE /api/v1/management/events/:id
 */
export const deleteManagementEvent = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: "Invalid event ID" });
    }
    const deleted = await ManagementEvent.findOneAndDelete({
      _id: id,
      managementId: req.user.id,
    });
    if (!deleted) {
      return res.status(404).json({ success: false, message: "Event not found" });
    }
    return res.status(200).json({
      success: true,
      message: "Event deleted successfully",
    });
  } catch (error) {
    console.error("deleteManagementEvent error:", error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

/**
 * Create Movie with Cloudinary Trailer & Cast Images
 * POST /api/v1/management/movies
 */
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

    // Upload Poster to Cloudinary if file provided
    let posterUrl = String(rawPosterUrl || "").trim();
    if (posterFile) {
      posterUrl = await uploadBufferToCloudinary(
        posterFile.buffer,
        "ticketrush/posters",
        "image"
      );
    }

    // Upload Trailer Video to Cloudinary if file provided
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

    // Upload each cast member's image to Cloudinary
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
          message:
            "Every cast member needs actorName, characterName, and an image",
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
        .map((s) => s.trim())
        .filter(Boolean),
      genre: String(genre || "")
        .split(",")
        .map((s) => s.trim())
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
      return res.status(400).json({ success: false, message: error.message });
    }
    console.error("createMovie error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Internal Server Error",
    });
  }
};

/**
 * GET /api/v1/management/movies
 */
export const getMovies = async (req, res) => {
  try {
    const movies = await Movie.find({ managementId: req.user.id }).sort({
      createdAt: -1,
    });
    return res.status(200).json({
      success: true,
      count: movies.length,
      movies,
    });
  } catch (error) {
    console.error("getMovies error:", error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

/**
 * DELETE /api/v1/management/movies/:id
 */
export const deleteMovie = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: "Invalid movie ID" });
    }
    const deleted = await Movie.findOneAndDelete({
      _id: id,
      managementId: req.user.id,
    });
    if (!deleted) {
      return res.status(404).json({ success: false, message: "Movie not found" });
    }
    return res.status(200).json({
      success: true,
      message: "Movie deleted successfully",
    });
  } catch (error) {
    console.error("deleteMovie error:", error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};
