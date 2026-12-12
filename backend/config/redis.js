import dotenv from "dotenv";
import Redis from "ioredis";

dotenv.config({
  path: "./.env",
});

const redisUrl = process.env.REDIS_URL || "redis://127.0.0.1:6379";

const redisOptions = {
  maxRetriesPerRequest: null,
  enableReadyCheck: false,
  enableOfflineQueue: false,
  retryStrategy(times) {
    if (times > 2) {
      console.warn(
        "⚠️  Redis not running — continuing with MongoDB atomic seat locks"
      );
      return null; // Stop retrying infinitely when Redis isn't running locally
    }
    return Math.min(times * 300, 1000);
  },
};

export const createRedisClient = () => {
  const client = new Redis(redisUrl, redisOptions);

  client.on("connect", () => {
    console.log("✅ Redis Connected");
  });

  client.on("error", (error) => {
    if (error.code !== "ECONNREFUSED") {
      console.error("❌ Redis Error:", error.message);
    }
  });

  return client;
};

export const redis = createRedisClient();

export default redis;
