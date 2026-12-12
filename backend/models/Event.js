import mongoose from "mongoose";

const EventSchema = new mongoose.Schema(
    {
        title: { type: String, required: true, trim: true, index: true },
        description: { type: String, required: true, trim: true },
        category: {
            type: String,
            enum: ["MOVIE", "CONCERT", "COMEDY", "SPORTS", "THEATRE"],
            required: true,
            index: true,
        },
        language: { type: [String], default: [] },
        genre: { type: [String], default: [] },
        durationMinutes: { type: Number, required: true, min: 15 },
        releaseDate: { type: Date, required: true },
        posterUrl: { type: String, required: true, trim: true },
        bannerUrl: { type: String, trim: true, default: "" },
        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        isActive: { type: Boolean, default: true },
        approvalStatus: {
            type: String,
            enum: ["PENDING", "APPROVED", "REJECTED"],
            default: "APPROVED",
            index: true,
        },
    },
    { timestamps: true }
);

export const Event =
    mongoose.models.Event || mongoose.model("Event", EventSchema);
