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

const SelectedTheaterSchema = new mongoose.Schema(
  {
    theaterId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "BookTheater",
      required: true,
    },
    theaterName: { type: String, trim: true, default: "" },
    city: { type: String, trim: true, lowercase: true, default: "" },
    basePrice: { type: Number, required: true, min: 0 },
    finalPrice: { type: Number, min: 0, default: 0 },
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
    cities: {
      type: [String],
      default: [],
    },
    theaters: {
      type: [SelectedTheaterSchema],
      validate: [
        (val) => Array.isArray(val) && val.length > 0,
        "At least one theater must be selected",
      ],
    },
    movieId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Movie",
      required: [true, "Running movie selection is required"],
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
    movieFormat: {
      type: String,
      enum: ["2D", "3D"],
      required: true,
      default: "2D",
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
    priceMultiplier: {
      type: Number,
      required: true,
      min: [0.5, "Price multiplier must be at least 0.5"],
      default: 1.0,
    },
    // Auto-assigned screen & theater time slots
    screenTimetable: {
      type: [ScreenSlotSchema],
      default: [],
    },
  },
  { timestamps: true }
);

BookMovieSchema.pre("validate", function () {
  const mult = Number(this.priceMultiplier || 1.0);
  if (Array.isArray(this.theaters)) {
    for (const t of this.theaters) {
      t.finalPrice = Math.round(Number(t.basePrice || 0) * mult);
    }
  }
});

export const BookMovie =
  mongoose.models.BookMovie || mongoose.model("BookMovie", BookMovieSchema);
