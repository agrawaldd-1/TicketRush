import { Router } from "express";
import {
  getRevenueStats,
  registerVenue,
  getVenuesByCity,
  toggleVenueListing,
  getCityAndTheaterAnalytics,
  getAllUsers,
  updateUserVerification,
  updateUserRole,
  getAllEventsForAdmin,
  updateEventApproval,
  getAllBookingsForAdmin,
  getAllPaymentsForAdmin,
  createBookTheater,
  getBookTheaters,
  updateBookTheater,
  deleteBookTheater,
} from "../controllers/adminController.js";
import { protect, authorize } from "../middleware/authMiddleware.js";

const router = Router();

router.use(protect, authorize("ADMIN"));

router.get("/stats/revenue", getRevenueStats);
router.post("/venues", registerVenue);
router.get("/venues", getVenuesByCity);
router.patch("/venues/:id/listing", toggleVenueListing);
router.get("/analytics/activity", getCityAndTheaterAnalytics);

router.get("/users", getAllUsers);
router.patch("/users/:id/verify", updateUserVerification);
router.patch("/users/:id/role", updateUserRole);

router.get("/events", getAllEventsForAdmin);
router.patch("/events/:id/approval", updateEventApproval);

router.get("/bookings", getAllBookingsForAdmin);
router.get("/payments", getAllPaymentsForAdmin);

router.post("/book-theaters", createBookTheater);
router.get("/book-theaters", getBookTheaters);
router.patch("/book-theaters/:id", updateBookTheater);
router.delete("/book-theaters/:id", deleteBookTheater);

export default router;
