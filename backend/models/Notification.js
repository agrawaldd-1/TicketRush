import mongoose from "mongoose";

const NotificationSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true,
        },
        bookingId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Booking",
            default: null,
            index: true,
        },
        type: {
            type: String,
            enum: ["BOOKING_CONFIRMED", "BOOKING_CANCELLED", "PAYMENT_FAILED", "SHOW_REMINDER"],
            required: true,
        },
        channel: {
            type: String,
            enum: ["EMAIL", "IN_APP"],
            default: "EMAIL",
        },
        status: {
            type: String,
            enum: ["PENDING", "SENT", "FAILED"],
            default: "PENDING",
            index: true,
        },
        idempotencyKey: {
            type: String,
            required: true,
            unique: true,
            trim: true,
        },
        errorMessage: { type: String, trim: true, default: "" },
        sentAt: { type: Date, default: null },
    },
    { timestamps: true }
);

export const Notification =
    mongoose.models.Notification || mongoose.model("Notification", NotificationSchema);
