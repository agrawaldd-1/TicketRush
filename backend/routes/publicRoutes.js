import { Router } from "express";
import {
    getPublicMoviesAndEvents,
    getPublicMovieDetails,
    getMovieSeatLayout,
    getPublicEventDetails,
} from "../controllers/userController.js";

const router = Router();

router.get("/movies", getPublicMoviesAndEvents);
router.get("/movies/:movieId", getPublicMovieDetails);
router.get("/seat-layout", getMovieSeatLayout);
router.get("/events/:eventId", getPublicEventDetails);

export default router;
