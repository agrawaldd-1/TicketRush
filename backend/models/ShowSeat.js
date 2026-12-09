import mongoose from "mongoose";

const ShowSeatSchema = new mongoose.Schema(
    {
        showId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Show",
            required: true,
            index: true,
        },
        seatId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Seat",
            required: true,
        },
        seatLabel: { type: String, required: true, trim: true, uppercase: true },
        tierName: { type: String, required: true, trim: true },
        price: { type: Number, required: true, min: 0 },
        status: {
            type: String,
            enum: ["AVAILABLE", "LOCKED", "BOOKED"],
            default: "AVAILABLE",
            index: true,
        },
        lockedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            default: null,
        },
        lockExpiresAt: { type: Date, default: null },
        bookingId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Booking",
            default: null,
        },
    },
    { timestamps: true }
);

ShowSeatSchema.index({ showId: 1, seatId: 1 }, { unique: true });
ShowSeatSchema.index({ showId: 1, status: 1 });
ShowSeatSchema.index({ status: 1, lockExpiresAt: 1 });

export const ShowSeat =
    mongoose.models.ShowSeat || mongoose.model("ShowSeat", ShowSeatSchema);
