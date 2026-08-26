import express from "express";

import {
  createHabitController,
  getHabitsController,
  deleteHabitController,
  updateHabitController,
  completeHabitController,
} from "../controllers/habitController.js";

import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

// Create habit
router.post(
  "/",
  authMiddleware,
  createHabitController
);

// Get all habits
router.get(
  "/",
  authMiddleware,
  getHabitsController
);

// Update habit
router.put(
  "/:id",
  authMiddleware,
  updateHabitController
);

// Delete habit
router.delete(
  "/:id",
  authMiddleware,
  deleteHabitController
);

// Complete habit
router.post(
  "/:id/check-in",
  authMiddleware,
  completeHabitController
);

export default router;