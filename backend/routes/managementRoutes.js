import { Router } from "express";
import {
    getRegisteredTheatersForManagement,
    createBookMovie,
    getBookMovies,
    deleteBookMovie,
    createManagementEvent,
    getManagementEvents,
    deleteManagementEvent,
    createMovie,
    getMovies,
    toggleMovieStatus,
    deleteMovie,
} from "../controllers/managementController.js";
import { protect, authorize } from "../middleware/authMiddleware.js";
import { uploadMovieMedia, uploadEventPoster } from "../middleware/uploadMiddleware.js";

const router = Router();

router.use(protect, authorize("MANAGEMENT"));

router.get("/theaters", getRegisteredTheatersForManagement);

router.post("/book-movies", createBookMovie);
router.get("/book-movies", getBookMovies);
router.delete("/book-movies/:id", deleteBookMovie);

router.post("/events", uploadEventPoster, createManagementEvent);
router.get("/events", getManagementEvents);
router.delete("/events/:id", deleteManagementEvent);

router.post("/movies", uploadMovieMedia, createMovie);
router.get("/movies", getMovies);
router.patch("/movies/:id/status", toggleMovieStatus);
router.delete("/movies/:id", deleteMovie);

export default router;
