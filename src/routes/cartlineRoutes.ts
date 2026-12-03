import { Router } from "express";
import {
  createCartline,
  deleteCartline,
  getCartline,
  getCartlines,
  updateCartline,
} from "../controllers/cartlineController.js";
import { authenticate, requireAdmin } from "../middleware/auth.js";

const router = Router();
router.get("/", getCartlines);
router.get("/:id", getCartline);
router.post("/", authenticate, requireAdmin, createCartline);
router.put("/:id", authenticate, requireAdmin, updateCartline);
router.delete("/:id", authenticate, requireAdmin, deleteCartline);

export default router;
