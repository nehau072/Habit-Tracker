import {
  createHabit,
  getUserHabits,
  deleteHabit,
  updateHabit,
  completeHabit,
} from "../services/habitService.js";

// Create Habit
export const createHabitController = async (req, res, next) => {
  try {
    const { name, description } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Habit name is required",
      });
    }

    const habit = await createHabit({
      userId: req.userId,
      name: name.trim(),
      description: description?.trim() || null,
    });

    res.status(201).json({
      success: true,
      message: "Habit created successfully",
      data: habit,
    });
  } catch (error) {
    next(error);
  }
};

// Get Habits
export const getHabitsController = async (req, res, next) => {
  try {
    const habits = await getUserHabits(req.userId);

    res.status(200).json({
      success: true,
      data: habits,
    });
  } catch (error) {
    next(error);
  }
};

// Delete Habit
export const deleteHabitController = async (req, res, next) => {
  try {
    const { id } = req.params;

    await deleteHabit(id, req.userId);

    res.status(200).json({
      success: true,
      message: "Habit deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

// Update Habit
export const updateHabitController = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, description } = req.body;

    console.log("UPDATE REQUEST");
    console.log("Habit ID:", id);
    console.log("User ID:", req.userId);

    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Habit name is required",
      });
    }

    const updatedHabit = await updateHabit({
      habitId: id,
      userId: req.userId,
      name: name.trim(),
      description: description?.trim() || null,
    });

    res.status(200).json({
      success: true,
      message: "Habit updated successfully",
      data: updatedHabit,
    });
  } catch (error) {
    next(error);
  }
};
// Complete Habit
export const completeHabitController = async (
  req,
  res,
  next
) => {
  try {
    const { id } = req.params;

    const checkIn = await completeHabit(
      id,
      req.userId
    );

    res.status(201).json({
      success: true,
      message: "Habit completed successfully",
      data: checkIn,
    });
  } catch (error) {
    next(error);
  }
};