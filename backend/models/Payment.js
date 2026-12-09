import mongoose from "mongoose";

const PaymentSchema = new mongoose.Schema(
    {
        bookingId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Booking",
            required: true,
            index: true,
        },
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true,
        },
        provider: {
            type: String,
            enum: ["RAZORPAY"],
            default: "RAZORPAY",
        },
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
            unique: true,
            sparse: true,
        },
        razorpaySignature: { type: String, trim: true, default: "" },
        amount: { type: Number, required: true, min: 0 },
        currency: { type: String, default: "INR", uppercase: true, trim: true },
        status: {
            type: String,
            enum: ["CREATED", "AUTHORIZED", "CAPTURED", "FAILED", "REFUNDED"],
            default: "CREATED",
            index: true,
        },
        webhookEventIds: { type: [String], default: [] },
        failureReason: { type: String, trim: true, default: "" },
        paidAt: { type: Date, default: null },
        refundedAt: { type: Date, default: null },
    },
    { timestamps: true }
);

PaymentSchema.index({ status: 1, createdAt: 1 });

export const Payment =
    mongoose.models.Payment || mongoose.model("Payment", PaymentSchema);
