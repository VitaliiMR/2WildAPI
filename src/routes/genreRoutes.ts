import { Router } from "express";
import {
  createGenre,
  deleteGenre,
  getGenre,
  getGenres,
  updateGenre,
} from "../controllers/genreController.js";
import { authenticate, requireAdmin } from "../middleware/auth.js";

const router = Router();
router.get("/", getGenres);
router.get("/:id", getGenre);
router.post("/", authenticate, requireAdmin, createGenre);
router.put("/:id", authenticate, requireAdmin, updateGenre);
router.delete("/:id", authenticate, requireAdmin, deleteGenre);

export default router;
