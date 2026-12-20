import { Router } from "express";
import {
    registerUser,
    loginUser,
    getProfile,
    updateProfile,
} from "../controllers/authController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = Router();

router.post("/register", registerUser);
router.post("/login", loginUser);
router.get("/profile", protect, getProfile);
router.get("/me", protect, getProfile);
router.patch("/profile", protect, updateProfile);

export default router;
