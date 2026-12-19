import { Router } from "express";
import {
  getRegisteredTheatersForManagement,
  createBookMovie,
  getBookMovies,
  deleteBookMovie,
  createManagementEvent,
  getManagementEvents,
  deleteManagementEvent,
} from "../controllers/managementController.js";
import { protect, authorize } from "../middleware/authMiddleware.js";

const router = Router();

router.use(protect, authorize("MANAGEMENT"));

router.get("/theaters", getRegisteredTheatersForManagement);

router.post("/book-movies", createBookMovie);
router.get("/book-movies", getBookMovies);
router.delete("/book-movies/:id", deleteBookMovie);

router.post("/events", createManagementEvent);
router.get("/events", getManagementEvents);
router.delete("/events/:id", deleteManagementEvent);

export default router;
