import { Router } from "express";
import {
  createUserRating,
  deleteUserRating,
  getUserRating,
  getUserRatings,
  updateUserRating,
} from "../controllers/userRatingController.js";
import { authenticate, requireAdmin } from "../middleware/auth.js";

const router = Router();
router.get("/", getUserRatings);
router.get("/:id", getUserRating);
router.post("/", authenticate, requireAdmin, createUserRating);
router.put("/:id", authenticate, requireAdmin, updateUserRating);
router.delete("/:id", authenticate, requireAdmin, deleteUserRating);

export default router;
