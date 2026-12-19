import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import { connectDB } from "../config/db.js";
import { BookTheater } from "../models/BookTheater.js";
import { User } from "../models/User.js";

dotenv.config({ path: "./.env" });

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const seedTheaters = async () => {
  await connectDB();

  const admin = await User.findOne({ role: "ADMIN" });
  if (!admin) {
    throw new Error("No ADMIN user found. Create an ADMIN user first.");
  }

  const raw = fs.readFileSync(
    path.join(__dirname, "theatersSeed.json"),
    "utf-8"
  );
  const theaters = JSON.parse(raw);

  await BookTheater.deleteMany({});

  const docs = theaters.map((t) => ({
    ...t,
    adminId: admin._id,
    ownerEmail: t.ownerEmail || "agrawaldd.07@gmail.com",
    contactEmail: t.contactEmail || "agrawaldd.07@gmail.com",
  }));

  const inserted = await BookTheater.insertMany(docs);

  const cityCounts = inserted.reduce((acc, item) => {
    const c = item.city || "unknown";
    acc[c] = (acc[c] || 0) + 1;
    return acc;
  }, {});

  console.log(`✅ Seeded ${inserted.length} theaters across 3 cities:`, cityCounts);
  process.exit(0);
};

seedTheaters().catch((err) => {
  console.error("❌ Theater seed error:", err);
  process.exit(1);
});
