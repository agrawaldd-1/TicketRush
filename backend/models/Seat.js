import mongoose from "mongoose";

const SeatSchema = new mongoose.Schema(
    {
        screenId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Screen",
            required: true,
            index: true,
        },
        venueId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Venue",
            required: true,
            index: true,
        },
        row: { type: String, required: true, trim: true, uppercase: true },
        number: { type: Number, required: true, min: 1 },
        seatLabel: { type: String, required: true, trim: true, uppercase: true },
        tierName: { type: String, required: true, trim: true },
        isActive: { type: Boolean, default: true },
    },
    { timestamps: true }
);

SeatSchema.index({ screenId: 1, seatLabel: 1 }, { unique: true });
SeatSchema.index({ screenId: 1, row: 1, number: 1 }, { unique: true });

export const Seat =
    mongoose.models.Seat || mongoose.model("Seat", SeatSchema);
