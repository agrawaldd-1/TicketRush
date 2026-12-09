import dotenv from "dotenv";
import Redis from "ioredis";

dotenv.config({
    path: "./.env",
});

const redisUrl = process.env.REDIS_URL || "redis://127.0.0.1:6379";

const redisOptions = {
    // BullMQ requires maxRetriesPerRequest to be null when sharing/reusing ioredis options
    maxRetriesPerRequest: null,
    enableReadyCheck: false,
    retryStrategy(times) {
        return Math.min(times * 200, 3000);
    },
};

export const createRedisClient = () => {
    const client = new Redis(redisUrl, redisOptions);

    client.on("connect", () => {
        console.log("✅ Redis Connected");
    });

    client.on("error", (error) => {
        console.error("❌ Redis Error:", error.message);
    });

    return client;
};

export const redis = createRedisClient();

export default redis;
