import mongoose from "mongoose";

const ManagementEventSchema = new mongoose.Schema(
  {
    managementId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    eventTitle: {
      type: String,
      required: [true, "Event title is required"],
      trim: true,
    },
    eventType: {
      type: String,
      enum: ["CONCERT", "STANDUP", "FESTIVAL", "WORKSHOP", "OTHER"],
      required: true,
      default: "CONCERT",
    },
    organizerEmail: {
      type: String,
      required: [true, "Organizer email is required"],
      trim: true,
      lowercase: true,
    },
    city: {
      type: String,
      required: [true, "City is required"],
      trim: true,
      lowercase: true,
    },
    venue: {
      type: String,
      required: [true, "Venue is required"],
      trim: true,
    },
    posterUrl: {
      type: String,
      trim: true,
      default: "",
    },
    eventPrice: {
      type: Number,
      required: [true, "Event price is required"],
      min: [0, "Event price cannot be negative"],
    },
    totalTickets: {
      type: Number,
      required: [true, "Total tickets count is required"],
      min: [1, "At least 1 ticket is required"],
    },
    eventDate: {
      type: Date,
      required: [true, "Event date is required"],
      index: true,
    },
  },
  { timestamps: true }
);

export const ManagementEvent =
  mongoose.models.ManagementEvent ||
  mongoose.model("ManagementEvent", ManagementEventSchema);
