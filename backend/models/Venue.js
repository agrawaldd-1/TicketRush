import mongoose from "mongoose";

const VenueSchema = new mongoose.Schema(
    {
        name: { type: String, required: true, trim: true },
        city: { type: String, required: true, lowercase: true, trim: true, index: true },
        address: { type: String, required: true, trim: true },
        organizerId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true,
        },
        pricingMultiplier: { type: Number, default: 1.0, min: 0.5, max: 3.0 },
        marketTier: {
            type: String,
            enum: ["BUDGET", "STANDARD", "PREMIUM", "LUXURY"],
            default: "STANDARD",
        },
        isListed: { type: Boolean, default: false },
    },
    { timestamps: true }
);

VenueSchema.index({ name: 1, city: 1 }, { unique: true });

export const Venue =
    mongoose.models.Venue || mongoose.model("Venue", VenueSchema);
