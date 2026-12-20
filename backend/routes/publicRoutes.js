import { Router } from "express";
import {
    getPublicMoviesAndEvents,
    getPublicMovieDetails,
} from "../controllers/userController.js";

const router = Router();

router.get("/movies", getPublicMoviesAndEvents);
router.get("/movies/:movieId", getPublicMovieDetails);

export default router;
