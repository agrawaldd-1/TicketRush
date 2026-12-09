import crypto from "crypto";
import dotenv from "dotenv";
import Razorpay from "razorpay";

dotenv.config({
    path: "./.env",
});

const { RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET, RAZORPAY_WEBHOOK_SECRET } = process.env;

if (!RAZORPAY_KEY_ID || !RAZORPAY_KEY_SECRET) {
    throw new Error("Missing RAZORPAY_KEY_ID or RAZORPAY_KEY_SECRET in environment variables");
}

export const razorpay = new Razorpay({
    key_id: RAZORPAY_KEY_ID,
    key_secret: RAZORPAY_KEY_SECRET,
});

const safeTimingCompare = (expectedHex, receivedHex) => {
    if (!expectedHex || !receivedHex) return false;
    const expectedBuffer = Buffer.from(expectedHex, "utf8");
    const receivedBuffer = Buffer.from(receivedHex, "utf8");
    if (expectedBuffer.length !== receivedBuffer.length) return false;
    return crypto.timingSafeEqual(expectedBuffer, receivedBuffer);
};

export const verifyPaymentSignature = ({ orderId, paymentId, signature }) => {
    if (!orderId || !paymentId || !signature) return false;
    const expectedSignature = crypto
        .createHmac("sha256", RAZORPAY_KEY_SECRET)
        .update(`${orderId}|${paymentId}`)
        .digest("hex");

    return safeTimingCompare(expectedSignature, signature);
};

export const verifyWebhookSignature = (rawBody, signature) => {
    if (!RAZORPAY_WEBHOOK_SECRET || !rawBody || !signature) return false;
    const expectedSignature = crypto
        .createHmac("sha256", RAZORPAY_WEBHOOK_SECRET)
        .update(rawBody)
        .digest("hex");

    return safeTimingCompare(expectedSignature, signature);
};

export default razorpay;
