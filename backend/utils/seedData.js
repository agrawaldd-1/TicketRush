import dotenv from "dotenv";
import mongoose from "mongoose";
import { connectDB } from "../config/db.js";
import { User } from "../models/User.js";
import { Venue } from "../models/Venue.js";
import { Screen } from "../models/Screen.js";
import { Event } from "../models/Event.js";
import { Show } from "../models/Show.js";
import { Booking } from "../models/Booking.js";
import { Payment } from "../models/Payment.js";

dotenv.config({ path: "./.env" });

const SEEDED_ACCOUNTS = [
  {
    name: "Darshan Admin",
    email: process.env.SEED_ADMIN_EMAIL || "admin@ticketrush.in",
    password: process.env.SEED_ADMIN_PASSWORD || "Admin@12345",
    role: "ADMIN",
    isVerified: true,
  },
  {
    name: "Cinepolis Nagpur Organizer",
    email: process.env.SEED_ORGANIZER_EMAIL || "organizer@ticketrush.in",
    password: process.env.SEED_ORGANIZER_PASSWORD || "Organizer@12345",
    role: "ORGANIZER",
    isVerified: true,
  },
  {
    name: "Sunburn Live Events Organizer",
    email: "live.organizer@ticketrush.in",
    password: process.env.SEED_ORGANIZER_PASSWORD || "Organizer@12345",
    role: "ORGANIZER",
    isVerified: false,
  },
  {
    name: "Showtime Management",
    email: process.env.SEED_MANAGEMENT_EMAIL || "management@ticketrush.in",
    password: process.env.SEED_MANAGEMENT_PASSWORD || "Management@12345",
    role: "MANAGEMENT",
    isVerified: true,
  },
  {
    name: "Aarav Customer",
    email: "user@ticketrush.in",
    password: "User@12345",
    role: "USER",
    isVerified: true,
  },
];

const ensureUserAccount = async (account) => {
  const existing = await User.findOne({ email: account.email });
  if (existing) {
    existing.name = account.name;
    existing.role = account.role;
    existing.isVerified = account.isVerified;
    await existing.save();
    return existing;
  }
  return User.create(account);
};

const seedPlatformData = async () => {
  const shouldReset = process.argv.includes("--reset");

  await connectDB();

  if (shouldReset) {
    console.log("Resetting existing collections (--reset)...");
    await Promise.all([
      Payment.deleteMany({}),
      Booking.deleteMany({}),
      Show.deleteMany({}),
      Event.deleteMany({}),
      Screen.deleteMany({}),
      Venue.deleteMany({}),
      User.deleteMany({}),
    ]);
  }

  // 1. Seed Admin, Organizers, Management, and Sample User
  const seededUsers = [];
  for (const acc of SEEDED_ACCOUNTS) {
    const userDoc = await ensureUserAccount(acc);
    seededUsers.push(userDoc);
  }

  const [adminUser, primaryOrganizer, pendingOrganizer, managementUser, customerUser] =
    seededUsers;

  console.log("✅ Seeded Admin, Organizers, Management, and User accounts.");

  // Skip sample business records if already populated and --reset was not specified
  const existingVenueCount = await Venue.countDocuments();
  if (existingVenueCount > 0 && !shouldReset) {
    console.log(
      `ℹ️  Found ${existingVenueCount} existing venues; skipped sample venues/events/bookings. Run with --reset to re-seed demo records.`
    );
    printCredentialsSummary();
    await mongoose.disconnect();
    return;
  }

  // 2. Seed Venues across cities
  const venues = await Venue.insertMany([
    {
      name: "Cinepolis VR Mall",
      city: "nagpur",
      address: "VR Mall, Medical Square, Rambagh Road, Nagpur",
      organizerId: primaryOrganizer._id,
      pricingMultiplier: 1.25,
      marketTier: "PREMIUM",
      isListed: true,
    },
    {
      name: "INOX Jaswant Tuli Mall",
      city: "nagpur",
      address: "Jaswant Tuli Mall, Indora Square, Kamptee Road, Nagpur",
      organizerId: primaryOrganizer._id,
      pricingMultiplier: 1.0,
      marketTier: "STANDARD",
      isListed: true,
    },
    {
      name: "Chitnavis Centre Amphitheatre",
      city: "nagpur",
      address: "Civil Lines, Temple Road, Nagpur",
      organizerId: pendingOrganizer._id,
      pricingMultiplier: 1.15,
      marketTier: "STANDARD",
      isListed: false,
    },
    {
      name: "PVR ICON Phoenix Palladium",
      city: "mumbai",
      address: "High Street Phoenix, Lower Parel, Mumbai",
      organizerId: primaryOrganizer._id,
      pricingMultiplier: 1.6,
      marketTier: "LUXURY",
      isListed: true,
    },
  ]);

  const [cinepolisNagpur, inoxNagpur, , pvrMumbai] = venues;

  // 3. Seed Screens (using Screen.create so pre-validate hook calculates totalSeats)
  const screen1 = await Screen.create({
    venueId: cinepolisNagpur._id,
    name: "Audi 1 - IMAX",
    layoutType: "SEATED",
    seatTiers: [
      { tierName: "Silver", basePrice: 220, rows: ["A", "B", "C"], seatsPerRow: 12 },
      { tierName: "Gold", basePrice: 350, rows: ["D", "E", "F"], seatsPerRow: 12 },
      { tierName: "Recliner", basePrice: 550, rows: ["G"], seatsPerRow: 8 },
    ],
  });

  const screen2 = await Screen.create({
    venueId: inoxNagpur._id,
    name: "Screen 2 - Dolby",
    layoutType: "SEATED",
    seatTiers: [
      { tierName: "Classic", basePrice: 180, rows: ["A", "B", "C", "D"], seatsPerRow: 10 },
      { tierName: "Executive", basePrice: 290, rows: ["E", "F"], seatsPerRow: 10 },
    ],
  });

  const arenaMumbai = await Screen.create({
    venueId: pvrMumbai._id,
    name: "Grand Showcase Arena",
    layoutType: "STANDING",
    seatTiers: [
      { tierName: "General Access", basePrice: 999, capacity: 400 },
      { tierName: "VIP Fan Pit", basePrice: 2499, capacity: 120 },
    ],
  });

  // 4. Seed Events (APPROVED, PENDING, REJECTED)
  const now = new Date();
  const nextWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

  const [movieDune, concertNight, comedyPending, cancelledPlay] =
    await Event.insertMany([
      {
        title: "Chhaava: Epic Saga",
        description: "Historical action drama screened in IMAX and Dolby formats.",
        category: "MOVIE",
        language: ["Hindi", "Marathi"],
        genre: ["Action", "Drama"],
        durationMinutes: 155,
        releaseDate: new Date(now.getFullYear(), now.getMonth(), 1),
        posterUrl: "https://placehold.co/400x600/3B271D/EFE0BB?text=Chhaava",
        createdBy: managementUser._id,
        isActive: true,
        approvalStatus: "APPROVED",
      },
      {
        title: "Arijit Singh Live Arena Tour",
        description: "Live symphony concert with curated standing VIP & fan zones.",
        category: "CONCERT",
        language: ["Hindi"],
        genre: ["Live Music", "Concert"],
        durationMinutes: 180,
        releaseDate: nextWeek,
        posterUrl: "https://placehold.co/400x600/AF734A/FFFAF1?text=Live+Concert",
        createdBy: primaryOrganizer._id,
        isActive: true,
        approvalStatus: "APPROVED",
      },
      {
        title: "Nagpur Stand-Up Collective",
        description: "Weekend comedy special awaiting Admin verification.",
        category: "COMEDY",
        language: ["Hindi", "English"],
        genre: ["Comedy"],
        durationMinutes: 95,
        releaseDate: nextWeek,
        posterUrl: "https://placehold.co/400x600/7A5A44/FFFAF1?text=Standup",
        createdBy: pendingOrganizer._id,
        isActive: true,
        approvalStatus: "PENDING",
      },
      {
        title: "Midnight Experimental Theatre",
        description: "Rejected submission with incomplete venue permissions.",
        category: "THEATRE",
        language: ["English"],
        genre: ["Drama"],
        durationMinutes: 110,
        releaseDate: nextWeek,
        posterUrl: "https://placehold.co/400x600/C7934E/3B271D?text=Theatre",
        createdBy: pendingOrganizer._id,
        isActive: false,
        approvalStatus: "REJECTED",
      },
    ]);

  // 5. Seed Shows inside current month for Analytics & Revenue aggregation
  const showStart1 = new Date(now.getFullYear(), now.getMonth(), Math.min(now.getDate(), 25), 18, 30);
  const showEnd1 = new Date(showStart1.getTime() + 160 * 60 * 1000);

  const showStart2 = new Date(now.getFullYear(), now.getMonth(), Math.min(now.getDate(), 25), 11, 0);
  const showEnd2 = new Date(showStart2.getTime() + 160 * 60 * 1000);

  const showStart3 = new Date(now.getFullYear(), now.getMonth(), Math.min(now.getDate(), 26), 20, 0);
  const showEnd3 = new Date(showStart3.getTime() + 180 * 60 * 1000);

  const [showCinepolisEvening, showInoxMorning, showMumbaiConcert] =
    await Show.insertMany([
      {
        eventId: movieDune._id,
        venueId: cinepolisNagpur._id,
        screenId: screen1._id,
        startTime: showStart1,
        endTime: showEnd1,
        pricingConfig: { timeSlotMultiplier: 1.2, holidayMultiplier: 1.0 },
        tierPrices: [
          { tierName: "Silver", finalPrice: 330, totalCapacity: 36, bookedCount: 2 },
          { tierName: "Gold", finalPrice: 525, totalCapacity: 36, bookedCount: 3 },
        ],
        bookedSeats: ["D4", "D5", "D6", "A1", "A2"],
        status: "SCHEDULED",
      },
      {
        eventId: movieDune._id,
        venueId: inoxNagpur._id,
        screenId: screen2._id,
        startTime: showStart2,
        endTime: showEnd2,
        pricingConfig: { timeSlotMultiplier: 0.9, holidayMultiplier: 1.0 },
        tierPrices: [
          { tierName: "Classic", finalPrice: 162, totalCapacity: 40, bookedCount: 4 },
          { tierName: "Executive", finalPrice: 261, totalCapacity: 20, bookedCount: 0 },
        ],
        bookedSeats: ["B1", "B2", "B3", "B4"],
        status: "SCHEDULED",
      },
      {
        eventId: concertNight._id,
        venueId: pvrMumbai._id,
        screenId: arenaMumbai._id,
        startTime: showStart3,
        endTime: showEnd3,
        pricingConfig: { timeSlotMultiplier: 1.0, holidayMultiplier: 1.1 },
        tierPrices: [
          { tierName: "General Access", finalPrice: 1599, totalCapacity: 400, bookedCount: 2 },
          { tierName: "VIP Fan Pit", finalPrice: 3999, totalCapacity: 120, bookedCount: 1 },
        ],
        bookedSeats: [],
        status: "SCHEDULED",
      },
    ]);

  // 6. Seed Bookings & Payments (CONFIRMED, PENDING, FAILED, CANCELLED)
  const booking1 = await Booking.create({
    bookingCode: "TR-SEED-1001",
    userId: customerUser._id,
    showId: showCinepolisEvening._id,
    seats: [
      { seatNumber: "D4", tierName: "Gold", price: 525 },
      { seatNumber: "D5", tierName: "Gold", price: 525 },
      { seatNumber: "D6", tierName: "Gold", price: 525 },
    ],
    totalAmount: 1575,
    paymentDetails: {
      razorpayOrderId: "order_seed_1001",
      razorpayPaymentId: "pay_seed_1001",
      razorpaySignature: "sig_seed_verified_1001",
    },
    status: "CONFIRMED",
  });

  const payment1 = await Payment.create({
    bookingId: booking1._id,
    userId: customerUser._id,
    razorpayOrderId: "order_seed_1001",
    razorpayPaymentId: "pay_seed_1001",
    razorpaySignature: "sig_seed_verified_1001",
    amount: 1575,
    status: "CAPTURED",
    webhookEventIds: ["evt_seed_cap_1001"],
    paidAt: now,
  });
  booking1.paymentId = payment1._id;
  await booking1.save();

  const booking2 = await Booking.create({
    bookingCode: "TR-SEED-1002",
    userId: customerUser._id,
    showId: showMumbaiConcert._id,
    seats: [
      { seatNumber: "VIP-01", tierName: "VIP Fan Pit", price: 3999 },
      { seatNumber: "GA-01", tierName: "General Access", price: 1599 },
    ],
    totalAmount: 5598,
    paymentDetails: {
      razorpayOrderId: "order_seed_1002",
      razorpayPaymentId: "pay_seed_1002",
      razorpaySignature: "sig_seed_verified_1002",
    },
    status: "CONFIRMED",
  });

  const payment2 = await Payment.create({
    bookingId: booking2._id,
    userId: customerUser._id,
    razorpayOrderId: "order_seed_1002",
    razorpayPaymentId: "pay_seed_1002",
    razorpaySignature: "sig_seed_verified_1002",
    amount: 5598,
    status: "CAPTURED",
    webhookEventIds: ["evt_seed_cap_1002"],
    paidAt: now,
  });
  booking2.paymentId = payment2._id;
  await booking2.save();

  const booking3 = await Booking.create({
    bookingCode: "TR-SEED-1003",
    userId: adminUser._id,
    showId: showInoxMorning._id,
    seats: [
      { seatNumber: "B1", tierName: "Classic", price: 162 },
      { seatNumber: "B2", tierName: "Classic", price: 162 },
    ],
    totalAmount: 324,
    paymentDetails: {
      razorpayOrderId: "order_seed_1003",
    },
    status: "FAILED",
  });

  const payment3 = await Payment.create({
    bookingId: booking3._id,
    userId: adminUser._id,
    razorpayOrderId: "order_seed_1003",
    amount: 324,
    status: "FAILED",
    failureReason: "UPI authorization timed out",
  });
  booking3.paymentId = payment3._id;
  await booking3.save();

  const booking4 = await Booking.create({
    bookingCode: "TR-SEED-1004",
    userId: customerUser._id,
    showId: showInoxMorning._id,
    seats: [{ seatNumber: "B3", tierName: "Classic", price: 162 }],
    totalAmount: 162,
    paymentDetails: {
      razorpayOrderId: "order_seed_1004",
      razorpayPaymentId: "pay_seed_1004",
    },
    status: "CANCELLED",
    cancelledAt: now,
    cancellationReason: "User cancelled 4 hours before showtime",
  });

  const payment4 = await Payment.create({
    bookingId: booking4._id,
    userId: customerUser._id,
    razorpayOrderId: "order_seed_1004",
    razorpayPaymentId: "pay_seed_1004",
    amount: 162,
    status: "REFUNDED",
    webhookEventIds: ["evt_seed_cap_1004", "evt_seed_ref_1004"],
    paidAt: now,
    refundedAt: now,
  });
  booking4.paymentId = payment4._id;
  await booking4.save();

  console.log("✅ Seeded Venues, Screens, Events, Shows, Bookings, and Payments.");
  console.log(`   - Events: ${movieDune.title}, ${concertNight.title}, ${comedyPending.title}, ${cancelledPlay.title}`);
  printCredentialsSummary();
  await mongoose.disconnect();
};

function printCredentialsSummary() {
  console.log("\n=== Seeded Login Credentials ===");
  for (const acc of SEEDED_ACCOUNTS) {
    console.log(`  [${acc.role}] ${acc.email} / ${acc.password}`);
  }
  console.log("================================\n");
}

seedPlatformData().catch(async (err) => {
  console.error("❌ Seed failed:", err);
  try {
    await mongoose.disconnect();
  } catch {
    // ignore disconnect errors
  }
  process.exit(1);
});
