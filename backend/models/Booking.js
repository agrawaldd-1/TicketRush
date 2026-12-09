import mongoose from "mongoose";

const BookedSeatSchema = new mongoose.Schema(
    {
        seatId: { type: mongoose.Schema.Types.ObjectId, ref: "Seat", default: null },
        showSeatId: { type: mongoose.Schema.Types.ObjectId, ref: "ShowSeat", default: null },
        seatNumber: { type: String, trim: true },
        tierName: { type: String, required: true, trim: true },
        price: { type: Number, required: true, min: 0 },
    },
    { _id: false }
);

const BookingSchema = new mongoose.Schema(
    {
        bookingCode: {
            type: String,
            required: true,
            unique: true,
            trim: true,
            index: true,
        },
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true,
        },
        showId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Show",
            required: true,
            index: true,
        },
        seats: {
            type: [BookedSeatSchema],
            validate: [(val) => val.length > 0, "At least one seat or ticket is required"],
        },
        totalAmount: { type: Number, required: true, min: 0 },
        paymentDetails: {
            razorpayOrderId: {
                type: String,
                required: true,
                unique: true,
                trim: true,
                index: true,
            },
            razorpayPaymentId: {
                type: String,
                trim: true,
                sparse: true,
                index: true,
            },
            razorpaySignature: { type: String, trim: true },
        },
        paymentId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Payment",
            default: null,
        },
        status: {
            type: String,
            enum: ["PENDING", "CONFIRMED", "FAILED", "CANCELLED"],
            default: "PENDING",
            index: true,
        },
        qrCodeUrl: { type: String, trim: true, default: "" },
        expiresAt: { type: Date, default: null, index: true },
        cancelledAt: { type: Date, default: null },
        cancellationReason: { type: String, trim: true, default: "" },
    },
    { timestamps: true }
);

BookingSchema.index({ userId: 1, createdAt: -1 });

export const Booking =
    mongoose.models.Booking || mongoose.model("Booking", BookingSchema);
