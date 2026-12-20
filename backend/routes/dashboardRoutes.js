import { Router } from "express";
import { protect, authorize } from "../middleware/authMiddleware.js";
import { Movie } from "../models/Movie.js";
import { BookMovie } from "../models/BookMovie.js";
import { ManagementEvent } from "../models/ManagementEvent.js";

const router = Router();

router.get("/running", protect, authorize("ADMIN", "MANAGEMENT"), async (_req, res) => {
    try {
        const [movies, bookMovies, events] = await Promise.all([
            Movie.find({ isRunning: true }).sort({ createdAt: -1 }),
            BookMovie.find({}).sort({ bookDate: -1, createdAt: -1 }).limit(50),
            ManagementEvent.find({}).sort({ eventDate: -1, createdAt: -1 }),
        ]);

        return res.status(200).json({
            success: true,
            summary: {
                runningMoviesCount: movies.length,
                scheduledReleasesCount: bookMovies.length,
                eventsCount: events.length,
            },
            movies,
            bookMovies,
            events,
        });
    } catch (error) {
        console.error("Dashboard Running Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
});

export default router;
