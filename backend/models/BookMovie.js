import mongoose from "mongoose";

const ScreenSlotSchema = new mongoose.Schema(
  {
    screenNumber: { type: String, required: true, trim: true },
    format: {
      type: String,
      enum: ["2D", "3D"],
      required: true,
      default: "2D",
    },
    timeSlot: { type: String, required: true, trim: true },
  },
  { _id: false }
);

const BookMovieSchema = new mongoose.Schema(
  {
    managementId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    theaterId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "BookTheater",
      required: true,
      index: true,
    },
    movieTitle: {
      type: String,
      required: [true, "Movie title is required"],
      trim: true,
    },
    movieCategory: {
      type: String,
      enum: ["PREMIUM", "NORMAL"],
      required: true,
      default: "NORMAL",
    },
    bookDate: {
      type: Date,
      required: [true, "Book date is required"],
      index: true,
    },
    // Price alter section: normal day, release date, or special day (e.g. 15th August)
    dayType: {
      type: String,
      enum: ["NORMAL_DAY", "RELEASE_DATE", "SPECIAL_DAY"],
      required: true,
      default: "NORMAL_DAY",
    },
    specialDayLabel: {
      type: String,
      trim: true,
      default: "",
    },
    basePrice: {
      type: Number,
      required: [true, "Base ticket price is required"],
      min: [0, "Base price cannot be negative"],
    },
    priceMultiplier: {
      type: Number,
      required: true,
      min: [0.5, "Price multiplier must be at least 0.5"],
      default: 1.0,
    },
    finalTicketPrice: {
      type: Number,
      min: 0,
      default: 0,
    },
    // Screen-wise 2D / 3D timetable
    screenTimetable: {
      type: [ScreenSlotSchema],
      validate: [
        (val) => Array.isArray(val) && val.length > 0,
        "At least one screen timetable entry is required",
      ],
    },
  },
  { timestamps: true }
);

BookMovieSchema.pre("validate", function () {
  const base = Number(this.basePrice || 0);
  const mult = Number(this.priceMultiplier || 1.0);
  this.finalTicketPrice = Math.round(base * mult);
});

export const BookMovie =
  mongoose.models.BookMovie || mongoose.model("BookMovie", BookMovieSchema);
