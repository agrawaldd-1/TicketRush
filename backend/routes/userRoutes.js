import { Router } from "express";
import { protect } from "../middleware/authMiddleware.js";
import {
    createMovieBookingOrder,
    verifyMovieBookingPayment,
    createEventBookingOrder,
    verifyEventBookingPayment,
    getMyBookings,
} from "../controllers/userBookingController.js";

const router = Router();

router.use(protect);

router.post("/movie-booking/create-order", createMovieBookingOrder);
router.post("/movie-booking/verify", verifyMovieBookingPayment);
router.post("/event-booking/create-order", createEventBookingOrder);
router.post("/event-booking/verify", verifyEventBookingPayment);
router.get("/bookings", getMyBookings);

export default router;
