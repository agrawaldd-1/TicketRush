import multer from "multer";

const storage = multer.memoryStorage();

export const uploadMovieMedia = multer({
    storage,
    limits: {
        fileSize: 100 * 1024 * 1024,
    },
    fileFilter: (_req, file, cb) => {
        if (file.mimetype.startsWith("image/") || file.mimetype.startsWith("video/")) {
            cb(null, true);
        } else {
            cb(new Error("Only image and video files are allowed"), false);
        }
    },
}).fields([
    { name: "poster", maxCount: 1 },
    { name: "trailer", maxCount: 1 },
    { name: "castImages", maxCount: 20 },
]);

export const uploadEventPoster = multer({
    storage,
    limits: {
        fileSize: 15 * 1024 * 1024,
    },
    fileFilter: (_req, file, cb) => {
        if (file.mimetype.startsWith("image/")) {
            cb(null, true);
        } else {
            cb(new Error("Only image files are allowed"), false);
        }
    },
}).single("poster");
