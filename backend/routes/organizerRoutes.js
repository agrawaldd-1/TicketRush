import { Router } from "express";
import {
  getAvailableTheaters,
  createBookTheater,
  getBookTheaters,
  updateBookTheater,
  deleteBookTheater,
} from "../controllers/organizerController.js";
import { protect, authorize } from "../middleware/authMiddleware.js";

const router = Router();

router.use(protect, authorize("ORGANIZER"));

router.get("/theaters", getAvailableTheaters);
router.post("/book-theaters", createBookTheater);
router.get("/book-theaters", getBookTheaters);
router.patch("/book-theaters/:id", updateBookTheater);
router.delete("/book-theaters/:id", deleteBookTheater);

export default router;
