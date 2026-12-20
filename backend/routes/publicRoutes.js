import { Router } from "express";
import {
    getPublicMoviesAndEvents,
    getPublicMovieDetails,
    getMovieSeatLayout,
} from "../controllers/userController.js";

const router = Router();

router.get("/movies", getPublicMoviesAndEvents);
router.get("/movies/:movieId", getPublicMovieDetails);
router.get("/seat-layout", getMovieSeatLayout);

export default router;
