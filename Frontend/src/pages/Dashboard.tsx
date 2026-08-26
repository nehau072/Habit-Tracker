import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

interface Habit {
  id: string;
  name: string;
  description: string | null;
  createdAt: string;
  updatedAt: string;
  completedToday?: boolean;
}

function Dashboard() {
  const navigate = useNavigate();

  const [habits, setHabits] = useState<Habit[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showCreateForm, setShowCreateForm] = useState(false);
  const [habitName, setHabitName] = useState("");
  const [habitDescription, setHabitDescription] = useState("");
  const [creating, setCreating] = useState(false);

  const [completingHabitId, setCompletingHabitId] = useState<string | null>(
    null
  );

  const userString = localStorage.getItem("user");
  const user = userString ? JSON.parse(userString) : null;

  // Fetch habits
  const fetchHabits = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/habits");

      setHabits(response.data.data);
    } catch (error: any) {
      console.error("Error fetching habits:", error);

      setError(
        error.response?.data?.message ||
          "Unable to load your habits."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHabits();
  }, []);

  // Create habit
  const handleCreateHabit = async (
    e: React.FormEvent
  ) => {
    e.preventDefault();

    if (!habitName.trim()) {
      setError("Habit name is required.");
      return;
    }

    try {
      setCreating(true);
      setError("");

      const response = await api.post("/habits", {
        name: habitName.trim(),
        description: habitDescription.trim() || null,
      });

      const newHabit = response.data.data;

      setHabits((currentHabits) => [
        newHabit,
        ...currentHabits,
      ]);

      setHabitName("");
      setHabitDescription("");
      setShowCreateForm(false);
    } catch (error: any) {
      console.error("Error creating habit:", error);

      setError(
        error.response?.data?.message ||
          "Unable to create habit."
      );
    } finally {
      setCreating(false);
    }
  };

  // Complete habit
  const handleCompleteHabit = async (habitId: string) => {
    try {
      setCompletingHabitId(habitId);
      setError("");

      await api.post(`/habits/${habitId}/check-in`);

      setHabits((currentHabits) =>
        currentHabits.map((habit) =>
          habit.id === habitId
            ? {
                ...habit,
                completedToday: true,
              }
            : habit
        )
      );
    } catch (error: any) {
      console.error("Error completing habit:", error);

      setError(
        error.response?.data?.message ||
          "Unable to complete habit."
      );
    } finally {
      setCompletingHabitId(null);
    }
  };

  // Logout
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    navigate("/login");
  };

  return (
    <div className="dashboard-container">

      <header className="dashboard-header">
        <div>
          <h1>Habit Tracker 🎯</h1>

          {user && (
            <p>
              Welcome, {user.email}
            </p>
          )}
        </div>

        <button onClick={handleLogout}>
          Logout
        </button>
      </header>

      <main className="dashboard-content">

        <div className="dashboard-title">
          <div>
            <h2>My Habits</h2>

            <p>
              Track your habits and build consistency.
            </p>
          </div>

          <button
            onClick={() =>
              setShowCreateForm(!showCreateForm)
            }
          >
            {showCreateForm
              ? "Cancel"
              : "+ Create Habit"}
          </button>
        </div>

        {showCreateForm && (
          <form
            className="create-habit-form"
            onSubmit={handleCreateHabit}
          >
            <h3>Create a New Habit</h3>

            <div className="form-group">
              <label htmlFor="habitName">
                Habit Name
              </label>

              <input
                id="habitName"
                type="text"
                placeholder="e.g. Exercise"
                value={habitName}
                onChange={(e) =>
                  setHabitName(e.target.value)
                }
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="habitDescription">
                Description
              </label>

              <textarea
                id="habitDescription"
                placeholder="Describe your habit"
                value={habitDescription}
                onChange={(e) =>
                  setHabitDescription(e.target.value)
                }
              />
            </div>

            <button
              type="submit"
              disabled={creating}
            >
              {creating
                ? "Creating..."
                : "Create Habit"}
            </button>
          </form>
        )}

        {error && (
          <p className="error-message">
            {error}
          </p>
        )}

        {loading && (
          <p>Loading habits...</p>
        )}

        {!loading &&
          !error &&
          habits.length === 0 && (
            <div className="empty-state">
              <h3>No habits yet</h3>

              <p>
                Create your first habit to get started.
              </p>
            </div>
          )}

        {!loading && habits.length > 0 && (
          <div className="habits-grid">
            {habits.map((habit) => (
              <div
                className="habit-card"
                key={habit.id}
              >
                <h3>{habit.name}</h3>

                {habit.description && (
                  <p>{habit.description}</p>
                )}

                <div className="habit-actions">

                  <button
                    onClick={() =>
                      handleCompleteHabit(habit.id)
                    }
                    disabled={
                      completingHabitId === habit.id ||
                      habit.completedToday
                    }
                  >
                    {completingHabitId === habit.id
                      ? "Completing..."
                      : habit.completedToday
                      ? "✅ Completed"
                      : "Complete"}
                  </button>

                  <button>
                    Edit
                  </button>

                  <button>
                    Delete
                  </button>

                </div>
              </div>
            ))}
          </div>
        )}

      </main>

    </div>
  );
}

export default Dashboard;