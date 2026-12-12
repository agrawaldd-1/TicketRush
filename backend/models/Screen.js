import mongoose from "mongoose";

const SeatTierSchema = new mongoose.Schema(
    {
        tierName: { type: String, required: true, trim: true },
        basePrice: { type: Number, required: true, min: 0 },
        rows: { type: [String], default: [] },
        seatsPerRow: { type: Number, default: 15, min: 1 },
        capacity: { type: Number, min: 0 },
        totalSeats: { type: Number, min: 0 },
    },
    { _id: false }
);

const ScreenSchema = new mongoose.Schema(
    {
        venueId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Venue",
            required: true,
            index: true,
        },
        name: { type: String, required: true, trim: true },
        layoutType: {
            type: String,
            enum: ["SEATED", "STANDING"],
            default: "SEATED",
        },
        seatTiers: {
            type: [SeatTierSchema],
            validate: [(val) => val.length > 0, "At least one seat tier is required"],
        },
    },
    { timestamps: true }
);

ScreenSchema.index({ venueId: 1, name: 1 }, { unique: true });

ScreenSchema.pre("validate", function () {
    if (!Array.isArray(this.seatTiers)) return;
    for (const tier of this.seatTiers) {
        if (tier.totalSeats === undefined || tier.totalSeats === null) {
            if (this.layoutType === "STANDING") {
                tier.totalSeats = Number(tier.capacity || 0);
            } else {
                const rowCount = Array.isArray(tier.rows) ? tier.rows.length : 0;
                const perRow = Number(tier.seatsPerRow || 15);
                tier.totalSeats = rowCount * perRow;
            }
        }
    }
});

export const Screen =
    mongoose.models.Screen || mongoose.model("Screen", ScreenSchema);
