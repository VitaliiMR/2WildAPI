import { Router } from "express";
import {
  createGenrePosterRel,
  deleteGenrePosterRel,
  getGenrePosterRel,
  getGenrePosterRels,
  updateGenrePosterRel,
} from "../controllers/genrePosterRelController.js";
import { authenticate, requireAdmin } from "../middleware/auth.js";

const router = Router();
router.get("/", getGenrePosterRels);
router.get("/:genreId/:posterId", getGenrePosterRel);
router.post("/", authenticate, requireAdmin, createGenrePosterRel);
router.put("/:genreId/:posterId", authenticate, requireAdmin, updateGenrePosterRel);
router.delete("/:genreId/:posterId", authenticate, requireAdmin, deleteGenrePosterRel);

export default router;
