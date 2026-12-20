import mongoose from "mongoose";

const BookedSeatItemSchema = new mongoose.Schema(
    {
        seatLabel: { type: String, required: true, trim: true },
        sectionName: { type: String, required: true, trim: true },
        price: { type: Number, required: true, min: 0 },
    },
    { _id: false }
);

const UserBookingSchema = new mongoose.Schema(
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
        bookingType: {
            type: String,
            enum: ["MOVIE", "EVENT"],
            required: true,
            index: true,
        },
        bookMovieId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "BookMovie",
            default: null,
            index: true,
        },
        movieId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Movie",
            default: null,
        },
        movieTitle: {
            type: String,
            trim: true,
            default: "",
        },
        theaterId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "BookTheater",
            default: null,
            index: true,
        },
        theaterName: {
            type: String,
            trim: true,
            default: "",
        },
        city: {
            type: String,
            trim: true,
            lowercase: true,
            default: "",
        },
        screenNumber: {
            type: String,
            trim: true,
            default: "",
        },
        movieFormat: {
            type: String,
            trim: true,
            default: "2D",
        },
        bookDate: {
            type: Date,
            default: null,
        },
        timeSlot: {
            type: String,
            trim: true,
            default: "",
        },
        seats: {
            type: [BookedSeatItemSchema],
            default: [],
        },
        eventId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "ManagementEvent",
            default: null,
            index: true,
        },
        eventTitle: {
            type: String,
            trim: true,
            default: "",
        },
        ticketCount: {
            type: Number,
            default: 0,
            min: 0,
        },
        totalAmount: {
            type: Number,
            required: true,
            min: 0,
        },
        paymentMode: {
            type: String,
            enum: ["RAZORPAY", "INSTANT_DEMO"],
            default: "INSTANT_DEMO",
        },
        razorpayOrderId: {
            type: String,
            trim: true,
            default: "",
        },
        razorpayPaymentId: {
            type: String,
            trim: true,
            default: "",
        },
        status: {
            type: String,
            enum: ["CONFIRMED", "CANCELLED"],
            default: "CONFIRMED",
            index: true,
        },
    },
    { timestamps: true }
);

export const UserBooking =
    mongoose.models.UserBooking || mongoose.model("UserBooking", UserBookingSchema);
