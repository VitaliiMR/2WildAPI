import { Router } from "express";
import {
  createPoster,
  deletePoster,
  getPoster,
  getPosters,
  updatePoster,
} from "../controllers/posterController.js";
import { authenticate, requireAdmin } from "../middleware/auth.js";

const router = Router();
router.get("/", getPosters);
router.get("/:id", getPoster);
router.post("/", authenticate, requireAdmin, createPoster);
router.put("/:id", authenticate, requireAdmin, updatePoster);
router.delete("/:id", authenticate, requireAdmin, deletePoster);

export default router;
