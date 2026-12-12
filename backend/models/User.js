import bcrypt from "bcryptjs";
import mongoose from "mongoose";

const UserSchema = new mongoose.Schema(
    {
        name: { type: String, required: true, trim: true },
        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true,
            index: true,
        },
        password: { type: String, required: true, select: false },
        role: {
            type: String,
            enum: ["USER", "MANAGEMENT", "ORGANIZER", "ADMIN"],
            default: "USER",
        },
        isVerified: { type: Boolean, default: false },
        refreshToken: { type: String, select: false },
        resetPasswordToken: { type: String, select: false, default: null },
        resetPasswordExpires: { type: Date, select: false, default: null },
    },
    { timestamps: true }
);

UserSchema.pre("save", async function () {
    if (!this.isModified("password")) return;
    this.password = await bcrypt.hash(this.password, 10);
});

UserSchema.methods.comparePassword = async function (candidatePassword) {
    return bcrypt.compare(candidatePassword, this.password);
};

export const User =
    mongoose.models.User || mongoose.model("User", UserSchema);
