import prisma from "../src/config/database.js";

// ==========================================
// Create Habit
// ==========================================

export const createHabit = async ({
  userId,
  name,
  description,
}) => {
  const habit = await prisma.habit.create({
    data: {
      userId,
      name,
      description: description || null,
    },
  });

  return habit;
};

// ==========================================
// Get all habits for logged-in user
// ==========================================

export const getUserHabits = async (userId) => {
  // Get user's timezone
  const user = await prisma.user.findUnique({
    where: {
      id: userId,
    },
    select: {
      timezone: true,
    },
  });

  if (!user) {
    const error = new Error("User not found");
    error.statusCode = 404;
    throw error;
  }

  const habits = await prisma.habit.findMany({
    where: {
      userId,
    },
    orderBy: {
      createdAt: "desc",
    },
    include: {
      checkIns: true,
    },
  });

  // Get today's date in the user's timezone
  const now = new Date();

  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: user.timezone || "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });

  const todayString = formatter.format(now);

  const habitsWithCompletion = habits.map((habit) => {
    const completedToday = habit.checkIns.some((checkIn) => {
      const checkInString = formatter.format(
        new Date(checkIn.localDate)
      );

      return checkInString === todayString;
    });

    // Don't send checkIns to frontend
    const { checkIns, ...habitData } = habit;

    return {
      ...habitData,
      completedToday,
    };
  });

  return habitsWithCompletion;
};

// ==========================================
// Delete Habit
// ==========================================

export const deleteHabit = async (
  habitId,
  userId
) => {
  const habit = await prisma.habit.findFirst({
    where: {
      id: habitId,
      userId,
    },
  });

  if (!habit) {
    const error = new Error("Habit not found");
    error.statusCode = 404;
    throw error;
  }

  await prisma.habit.delete({
    where: {
      id: habitId,
    },
  });

  return habit;
};

// ==========================================
// Update Habit
// ==========================================

export const updateHabit = async ({
  habitId,
  userId,
  name,
  description,
}) => {
  const existingHabit = await prisma.habit.findUnique({
    where: {
      id: habitId,
    },
  });

  if (!existingHabit) {
    const error = new Error("Habit not found");
    error.statusCode = 404;
    throw error;
  }

  // Check ownership
  if (existingHabit.userId !== userId) {
    const error = new Error(
      "You are not allowed to update this habit"
    );

    error.statusCode = 403;

    throw error;
  }

  const updatedHabit = await prisma.habit.update({
    where: {
      id: habitId,
    },

    data: {
      name: name.trim(),
      description:
        description?.trim() || null,
    },
  });

  return updatedHabit;
};

// ==========================================
// Complete Habit for today
// ==========================================

export const completeHabit = async (
  habitId,
  userId
) => {
  // Find habit
  const habit = await prisma.habit.findUnique({
    where: {
      id: habitId,
    },
  });

  if (!habit) {
    const error = new Error(
      "Habit does not exist"
    );

    error.statusCode = 404;

    throw error;
  }

  // Check ownership
  if (habit.userId !== userId) {
    const error = new Error(
      "You are not allowed to complete this habit"
    );

    error.statusCode = 403;

    throw error;
  }

  // Get user's timezone
  const user = await prisma.user.findUnique({
    where: {
      id: userId,
    },
    select: {
      timezone: true,
    },
  });

  const timezone =
    user?.timezone || "Asia/Kolkata";

  // Get today's date in user's timezone
  const now = new Date();

  const formatter = new Intl.DateTimeFormat(
    "en-CA",
    {
      timeZone: timezone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }
  );

  const todayString = formatter.format(now);

  // Create a Date representing midnight UTC
  // for the user's local calendar date.
  const [year, month, day] =
    todayString.split("-").map(Number);

  const today = new Date(
    Date.UTC(year, month - 1, day)
  );

  // Check whether already completed today
  const existingCheckIn =
    await prisma.habitCheckIn.findUnique({
      where: {
        habitId_localDate: {
          habitId,
          localDate: today,
        },
      },
    });

  // Already completed today
  if (existingCheckIn) {
    return existingCheckIn;
  }

  // Create today's check-in
  const checkIn =
    await prisma.habitCheckIn.create({
      data: {
        habitId,
        localDate: today,
      },
    });

  return checkIn;
};