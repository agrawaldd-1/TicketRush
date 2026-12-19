import mongoose from "mongoose";

const TimeSlotSchema = new mongoose.Schema(
  {
    label: { type: String, required: true, trim: true },
    startTime: { type: String, required: true, trim: true },
    endTime: { type: String, trim: true },
  },
  { _id: false }
);

const SeatSectionSchema = new mongoose.Schema(
  {
    sectionName: { type: String, required: true, trim: true },
    arrangementType: {
      type: String,
      enum: ["REGULAR", "PREMIUM", "VIP", "RECLINER", "BALCONY"],
      default: "REGULAR",
    },
    rows: { type: Number, required: true, min: 1 },
    seatsPerRow: { type: Number, required: true, min: 1 },
    seatCount: { type: Number, min: 1 },
    sectionPrice: { type: Number, min: 0 },
  },
  { _id: false }
);

const BookTheaterSchema = new mongoose.Schema(
  {
    theaterName: {
      type: String,
      required: [true, "Theater name is required"],
      trim: true,
      index: true,
    },
    noOfScreens: {
      type: Number,
      required: [true, "Number of screens is required"],
      min: [1, "At least 1 screen is required"],
    },
    averageMoviePrice: {
      type: Number,
      required: [true, "Average movie price is required"],
      min: [0, "Average movie price cannot be negative"],
    },
    noOfTimeSlots: {
      type: Number,
      required: [true, "Number of time slots is required"],
      min: [1, "At least 1 time slot is required"],
    },
    noOfSeatArrangementsPerSection: {
      type: Number,
      required: [true, "Number of seat arrangements per section is required"],
      min: [1, "At least 1 seat arrangement per section is required"],
    },
    noOfSeats: {
      type: Number,
      required: [true, "Number of seats is required"],
      min: [1, "At least 1 seat is required"],
    },

      // Detailed optional breakdowns & admin theater-booking metadata
      adminId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
        index: true,
      },
      venueId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Venue",
        default: null,
      },
      city: {
        type: String,
        trim: true,
        lowercase: true,
        default: "",
        index: true,
      },
      address: {
        type: String,
        trim: true,
        default: "",
      },
      timeSlots: {
        type: [TimeSlotSchema],
        default: [],
      },
      seatSections: {
        type: [SeatSectionSchema],
        default: [],
      },
      screenFormats: {
        type: [String],
        enum: ["2D", "3D", "IMAX", "4DX", "DOLBY_ATMOS"],
        default: ["2D"],
      },
      movieTimeSlots: {
        type: [String],
        default: [],
      },
      reserved3DScreens: {
        type: [String],
        default: [],
      },
      amenities: {
        type: [String],
        default: [],
      },
      bookingStartDate: {
        type: Date,
        default: Date.now,
      },
      bookingEndDate: {
        type: Date,
        default: null,
      },
      bookingStatus: {
        type: String,
        enum: ["PENDING", "CONFIRMED", "ACTIVE", "CANCELLED", "COMPLETED"],
        default: "CONFIRMED",
        index: true,
      },
      theaterRentalCost: {
        type: Number,
        min: 0,
        default: 0,
      },
      estimatedDailyCapacity: {
        type: Number,
        min: 0,
        default: 0,
      },
      estimatedDailyRevenue: {
        type: Number,
        min: 0,
        default: 0,
      },
      contactPhone: {
        type: String,
        trim: true,
        default: "",
      },
      contactEmail: {
        type: String,
        trim: true,
        lowercase: true,
        default: "",
      },
      ownerEmail: {
        type: String,
        trim: true,
        lowercase: true,
        default: "",
      },
      notes: {
        type: String,
        trim: true,
        default: "",
      },
      isActive: {
        type: Boolean,
        default: true,
      },
    },
  { timestamps: true }
);

BookTheaterSchema.index({ theaterName: 1, city: 1 });

BookTheaterSchema.pre("validate", function () {
  if (Array.isArray(this.seatSections) && this.seatSections.length > 0) {
    let totalSectionSeats = 0;
    for (const section of this.seatSections) {
      const computed =
        Number(section.rows || 0) * Number(section.seatsPerRow || 0);
      if (!section.seatCount && computed > 0) {
        section.seatCount = computed;
      }
      totalSectionSeats += Number(section.seatCount || 0);
    }
    if (!this.noOfSeats && totalSectionSeats > 0) {
      this.noOfSeats = totalSectionSeats;
    }
    if (!this.noOfSeatArrangementsPerSection) {
      this.noOfSeatArrangementsPerSection = this.seatSections.length;
    }
  }

  const screens = Number(this.noOfScreens || 0);
  const slots = Number(this.noOfTimeSlots || 0);
  const seats = Number(this.noOfSeats || 0);
  const avgPrice = Number(this.averageMoviePrice || 0);

  this.estimatedDailyCapacity = screens * slots * seats;
  this.estimatedDailyRevenue = Number(
    (this.estimatedDailyCapacity * avgPrice).toFixed(2)
  );
});

export const BookTheater =
  mongoose.models.BookTheater ||
  mongoose.model("BookTheater", BookTheaterSchema);
