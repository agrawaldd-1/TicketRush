import multer from "multer";

const storage = multer.memoryStorage();

export const uploadMovieMedia = multer({
  storage,
  limits: {
    fileSize: 100 * 1024 * 1024, // 100MB max (supports trailer video uploads)
  },
}).fields([
  { name: "poster", maxCount: 1 },
  { name: "trailer", maxCount: 1 },
  { name: "castImages", maxCount: 20 },
]);

export const uploadEventPoster = multer({
  storage,
  limits: { fileSize: 15 * 1024 * 1024 },
}).single("poster");
