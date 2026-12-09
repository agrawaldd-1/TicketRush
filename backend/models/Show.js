import mongoose from "mongoose";

const TierPriceSchema = new mongoose.Schema(
    {
        tierName: { type: String, required: true, trim: true },
        finalPrice: { type: Number, required: true, min: 0 },
        totalCapacity: { type: Number, default: 0, min: 0 },
        bookedCount: { type: Number, default: 0, min: 0 },
    },
    { _id: false }
);

const ShowSchema = new mongoose.Schema(
    {
        eventId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Event",
            required: true,
            index: true,
        },
        venueId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Venue",
            required: true,
            index: true,
        },
        screenId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Screen",
            required: true,
            index: true,
        },
        startTime: { type: Date, required: true, index: true },
        endTime: { type: Date, required: true },
        pricingConfig: {
            timeSlotMultiplier: { type: Number, default: 1.0, min: 0.1 },
            holidayMultiplier: { type: Number, default: 1.0, min: 0.1 },
        },
        tierPrices: { type: [TierPriceSchema], default: [] },
        bookedSeats: { type: [String], default: [] },
        status: {
            type: String,
            enum: ["SCHEDULED", "HOUSEFULL", "CANCELLED"],
            default: "SCHEDULED",
        },
    },
    { timestamps: true }
);

ShowSchema.index({ screenId: 1, startTime: 1, endTime: 1 });
ShowSchema.index({ eventId: 1, venueId: 1, startTime: 1 });

export const Show =
    mongoose.models.Show || mongoose.model("Show", ShowSchema);
