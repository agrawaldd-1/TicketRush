import mongoose from "mongoose";

const TicketSchema = new mongoose.Schema(
    {
        ticketCode: {
            type: String,
            required: true,
            unique: true,
            trim: true,
            index: true,
        },
        bookingId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Booking",
            required: true,
            unique: true,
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
        qrCodeData: { type: String, required: true, trim: true },
        qrCodeUrl: { type: String, trim: true, default: "" },
        pdfUrl: { type: String, trim: true, default: "" },
        status: {
            type: String,
            enum: ["ACTIVE", "USED", "CANCELLED"],
            default: "ACTIVE",
            index: true,
        },
        checkedInAt: { type: Date, default: null },
    },
    { timestamps: true }
);

export const Ticket =
    mongoose.models.Ticket || mongoose.model("Ticket", TicketSchema);
