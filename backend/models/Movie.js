import mongoose from "mongoose";

const CastMemberSchema = new mongoose.Schema(
  {
    actorName: { type: String, required: true, trim: true },
    characterName: { type: String, required: true, trim: true },
    imageUrl: { type: String, required: true, trim: true },
  },
  { _id: false }
);

const MovieSchema = new mongoose.Schema(
  {
    managementId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, "Movie title is required"],
      trim: true,
      index: true,
    },
    description: {
      type: String,
      trim: true,
      default: "",
    },
    language: {
      type: [String],
      default: ["Hindi"],
    },
    genre: {
      type: [String],
      default: [],
    },
    durationMinutes: {
      type: Number,
      min: 15,
      default: 140,
    },
    releaseDate: {
      type: Date,
      default: null,
    },
    posterUrl: {
      type: String,
      trim: true,
      default: "",
    },
    trailerUrl: {
      type: String,
      required: [true, "Movie trailer is required"],
      trim: true,
    },
    cast: {
      type: [CastMemberSchema],
      validate: [
        (val) => Array.isArray(val) && val.length > 0,
        "At least one cast member with image is required",
      ],
    },
    isRunning: {
      type: Boolean,
      default: true,
      index: true,
    },
  },
  { timestamps: true }
);

export const Movie =
  mongoose.models.Movie || mongoose.model("Movie", MovieSchema);
