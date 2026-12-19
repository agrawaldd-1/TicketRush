import mongoose from "mongoose";
import { BookTheater } from "../models/BookTheater.js";
import { Venue } from "../models/Venue.js";

const escapeRegex = (str) => String(str).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * Get Admin-registered & listed theaters available for Organizer to select
 * GET /api/v1/organizer/theaters
 */
export const getAvailableTheaters = async (req, res) => {
  try {
    const { city } = req.query;
    const filter = { isListed: true };
    if (city && String(city).trim()) {
      filter.city = String(city).trim().toLowerCase();
    }

    const theaters = await Venue.find(filter)
      .select("name city address marketTier pricingMultiplier")
      .sort({ city: 1, name: 1 });

    return res.status(200).json({
      success: true,
      count: theaters.length,
      theaters,
    });
  } catch (error) {
    console.error("getAvailableTheaters error:", error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

/**
 * Book Theater Management (Organizer)
 * POST /api/v1/organizer/book-theaters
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
      venueId = null,
      city = "",
      address = "",
      timeSlots = [],
      seatSections = [],
      screenFormats = ["2D"],
      amenities = [],
      bookingStartDate,
      bookingEndDate = null,
      bookingStatus = "CONFIRMED",
      theaterRentalCost = 0,
      contactPhone = "",
      contactEmail = "",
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

    if (venueId) {
      if (!mongoose.Types.ObjectId.isValid(venueId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid venueId",
        });
      }
      const venue = await Venue.findById(venueId);
      if (!venue || !venue.isListed) {
        return res.status(400).json({
          success: false,
          message: "Selected theater is not registered or not listed",
        });
      }
    }

    const bookedTheater = await BookTheater.create({
      theaterName: String(theaterName).trim(),
      noOfScreens: Number(noOfScreens),
      averageMoviePrice: Number(averageMoviePrice),
      noOfTimeSlots: Number(noOfTimeSlots),
      noOfSeatArrangementsPerSection: Number(noOfSeatArrangementsPerSection),
      noOfSeats: Number(noOfSeats),
      organizerId: req.user.id,
      venueId: venueId || null,
      city: String(city || "").trim().toLowerCase(),
      address: String(address || "").trim(),
      timeSlots: Array.isArray(timeSlots) ? timeSlots : [],
      seatSections: Array.isArray(seatSections) ? seatSections : [],
      screenFormats:
        Array.isArray(screenFormats) && screenFormats.length > 0
          ? screenFormats
          : ["2D"],
      amenities: Array.isArray(amenities) ? amenities : [],
      bookingStartDate: bookingStartDate ? new Date(bookingStartDate) : new Date(),
      bookingEndDate: bookingEndDate ? new Date(bookingEndDate) : null,
      bookingStatus,
      theaterRentalCost: Number(theaterRentalCost || 0),
      contactPhone: String(contactPhone || "").trim(),
      contactEmail: String(contactEmail || "").trim().toLowerCase(),
      notes: String(notes || "").trim(),
    });

    return res.status(201).json({
      success: true,
      message: "Theater booked successfully",
      bookedTheater,
    });
  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }
    console.error("createBookTheater error:", error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

/**
 * GET /api/v1/organizer/book-theaters
 */
export const getBookTheaters = async (req, res) => {
  try {
    const { status, city, search } = req.query;
    const filter = { organizerId: req.user.id };

    if (
      status &&
      ["PENDING", "CONFIRMED", "ACTIVE", "CANCELLED", "COMPLETED"].includes(
        String(status).toUpperCase()
      )
    ) {
      filter.bookingStatus = String(status).toUpperCase();
    }
    if (city && String(city).trim()) {
      filter.city = String(city).trim().toLowerCase();
    }
    if (search && String(search).trim()) {
      const rx = new RegExp(escapeRegex(String(search).trim()), "i");
      filter.$or = [{ theaterName: rx }, { city: rx }, { address: rx }];
    }

    const bookedTheaters = await BookTheater.find(filter)
      .populate("organizerId", "name email")
      .populate("venueId", "name city")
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
 * PATCH /api/v1/organizer/book-theaters/:id
 */
export const updateBookTheater = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: "Invalid theater booking ID" });
    }

    const bookedTheater = await BookTheater.findOne({
      _id: id,
      organizerId: req.user.id,
    });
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
      "timeSlots",
      "seatSections",
      "screenFormats",
      "amenities",
      "bookingStartDate",
      "bookingEndDate",
      "bookingStatus",
      "theaterRentalCost",
      "contactPhone",
      "contactEmail",
      "notes",
      "isActive",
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
 * DELETE /api/v1/organizer/book-theaters/:id
 */
export const deleteBookTheater = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: "Invalid theater booking ID" });
    }

    const deleted = await BookTheater.findOneAndDelete({
      _id: id,
      organizerId: req.user.id,
    });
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
