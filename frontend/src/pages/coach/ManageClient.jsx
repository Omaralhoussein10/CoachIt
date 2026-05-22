import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Plus,
  X,
  Dumbbell,
  Salad,
  Save,
  CalendarDays,
  NotebookText,
} from "lucide-react";

import { DashLayout } from "../../components/Navbar";
import { useAuth } from "../../context/AuthContext";

const DAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

const MEAL_LABELS = [
  "Breakfast",
  "Morning Snack",
  "Lunch",
  "Pre-workout",
  "Post-workout",
  "Dinner",
  "Evening Snack",
  "Other",
];

const todayISO = () => new Date().toISOString().split("T")[0];

const plus30ISO = dateStr => {
  const d = new Date(dateStr || todayISO());
  d.setDate(d.getDate() + 30);
  return d.toISOString().split("T")[0];
};

const emptyWorkoutDay = () => ({
  day: "Monday",
  label: "",
  exercises: [],
});

const emptyWorkoutExercise = () => ({
  exerciseId: "",
  name: "",
  sets: 3,
  reps: "10",
  rest: "60s",
  youtube: "",
  notes: "",
});

const emptyMeal = () => ({
  label: "Breakfast",
  time: "08:00",
  items: [],
});

const emptyFoodItem = () => ({
  foodId: "",
  name: "",
  amount: "",
  calories: "",
  protein: "",
  carbs: "",
  fat: "",
});

export default function ManageClient() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { authFetch } = useAuth();

  const [client, setClient] = useState(null);
  const [exercises, setExercises] = useState([]);
  const [foods, setFoods] = useState([]);
  const [tab, setTab] = useState("workout");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [wPlan, setWPlan] = useState({
    name: "",
    startDate: todayISO(),
    endDate: plus30ISO(todayISO()),
    coachNote: "",
    days: [emptyWorkoutDay()],
  });

  const [activeDay, setActiveDay] = useState(0);

  const [dPlan, setDPlan] = useState({
    name: "",
    startDate: todayISO(),
    endDate: plus30ISO(todayISO()),
    calories: "",
    proteinG: "",
    carbsG: "",
    fatG: "",
    coachNote: "",
    meals: [emptyMeal()],
  });

  const [activeMeal, setActiveMeal] = useState(0);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError("");

      try {
        const [clientData, exerciseData, foodData] = await Promise.all([
          authFetch(`/clients/${id}`),
          authFetch("/exercises"),
          authFetch("/foods"),
        ]);

        setClient(clientData);
        setExercises(exerciseData);
        setFoods(foodData);
      } catch (err) {
        setError(err.message || "Failed to load data");
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [id]);

  const clientName = client?.name || client?.full_name || `Client #${id}`;

  const exerciseById = useMemo(
    () => new Map(exercises.map(exercise => [String(exercise.id), exercise])),
    [exercises]
  );

  const foodById = useMemo(
    () => new Map(foods.map(food => [String(food.id), food])),
    [foods]
  );

  const inputS = {
    width: "100%",
    padding: "11px 14px",
    borderRadius: 10,
    background: "rgba(255,255,255,0.05)",
    border: "1px solid rgba(0,212,255,0.14)",
    color: "var(--text)",
    boxSizing: "border-box",
  };

  const btn = {
    border: "none",
    borderRadius: 10,
    padding: "10px 14px",
    fontWeight: 800,
    cursor: "pointer",
  };

  const card = {
    background: "var(--surface)",
    border: "1px solid var(--border-subtle)",
    borderRadius: 16,
    padding: 20,
  };

  const label = text => (
    <label
      style={{
        display: "block",
        color: "var(--text-muted)",
        fontSize: ".7rem",
        fontWeight: 800,
        textTransform: "uppercase",
        letterSpacing: 1,
        marginBottom: 6,
      }}
    >
      {text}
    </label>
  );

  const iconButtonStyle = {
    ...btn,
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
  };

  const setWField = (key, value) =>
    setWPlan(prev => ({
      ...prev,
      [key]: value,
      ...(key === "startDate" ? { endDate: plus30ISO(value) } : {}),
    }));

  const setDField = (key, value) =>
    setDPlan(prev => ({
      ...prev,
      [key]: value,
      ...(key === "startDate" ? { endDate: plus30ISO(value) } : {}),
    }));

  const addWorkoutDay = () => {
    setWPlan(prev => ({
      ...prev,
      days: [...prev.days, emptyWorkoutDay()],
    }));

    setActiveDay(wPlan.days.length);
  };

  const updateWorkoutDay = (index, key, value) =>
    setWPlan(prev => {
      const days = [...prev.days];
      days[index] = {
        ...days[index],
        [key]: value,
      };
      return {
        ...prev,
        days,
      };
    });

  const removeWorkoutDay = index => {
    setWPlan(prev => ({
      ...prev,
      days: prev.days.filter((_, i) => i !== index),
    }));

    setActiveDay(0);
  };

  const addWorkoutExercise = dayIndex =>
    setWPlan(prev => {
      const days = [...prev.days];

      days[dayIndex] = {
        ...days[dayIndex],
        exercises: [...days[dayIndex].exercises, emptyWorkoutExercise()],
      };

      return {
        ...prev,
        days,
      };
    });

  const updateWorkoutExercise = (dayIndex, exerciseIndex, key, value) =>
    setWPlan(prev => {
      const days = [...prev.days];
      const list = [...days[dayIndex].exercises];

      list[exerciseIndex] = {
        ...list[exerciseIndex],
        [key]: value,
      };

      days[dayIndex] = {
        ...days[dayIndex],
        exercises: list,
      };

      return {
        ...prev,
        days,
      };
    });

  const chooseExercise = (dayIndex, exerciseIndex, exerciseId) => {
    const ex = exerciseById.get(String(exerciseId));

    setWPlan(prev => {
      const days = [...prev.days];
      const list = [...days[dayIndex].exercises];

      list[exerciseIndex] = {
        ...list[exerciseIndex],
        exerciseId,
        name: ex?.name || "",
        youtube: ex?.youtubeUrl || ex?.youtube_url || "",
        notes: ex?.notes || "",
      };

      days[dayIndex] = {
        ...days[dayIndex],
        exercises: list,
      };

      return {
        ...prev,
        days,
      };
    });
  };

  const removeWorkoutExercise = (dayIndex, exerciseIndex) =>
    setWPlan(prev => {
      const days = [...prev.days];

      days[dayIndex] = {
        ...days[dayIndex],
        exercises: days[dayIndex].exercises.filter(
          (_, i) => i !== exerciseIndex
        ),
      };

      return {
        ...prev,
        days,
      };
    });

  const addMeal = () => {
    setDPlan(prev => ({
      ...prev,
      meals: [...prev.meals, emptyMeal()],
    }));

    setActiveMeal(dPlan.meals.length);
  };

  const updateMeal = (index, key, value) =>
    setDPlan(prev => {
      const meals = [...prev.meals];

      meals[index] = {
        ...meals[index],
        [key]: value,
      };

      return {
        ...prev,
        meals,
      };
    });

  const removeMeal = index => {
    setDPlan(prev => ({
      ...prev,
      meals: prev.meals.filter((_, i) => i !== index),
    }));

    setActiveMeal(0);
  };

  const addFoodItem = mealIndex =>
    setDPlan(prev => {
      const meals = [...prev.meals];

      meals[mealIndex] = {
        ...meals[mealIndex],
        items: [...meals[mealIndex].items, emptyFoodItem()],
      };

      return {
        ...prev,
        meals,
      };
    });

  const updateFoodItem = (mealIndex, foodIndex, key, value) =>
    setDPlan(prev => {
      const meals = [...prev.meals];
      const items = [...meals[mealIndex].items];

      items[foodIndex] = {
        ...items[foodIndex],
        [key]: value,
      };

      meals[mealIndex] = {
        ...meals[mealIndex],
        items,
      };

      return {
        ...prev,
        meals,
      };
    });

  const chooseFood = (mealIndex, foodIndex, foodId) => {
    const food = foodById.get(String(foodId));

    setDPlan(prev => {
      const meals = [...prev.meals];
      const items = [...meals[mealIndex].items];

      items[foodIndex] = {
        ...items[foodIndex],
        foodId,
        name: food?.name || "",
        amount: food?.servingSize || food?.serving_size || "",
        calories: food?.calories ?? "",
        protein: food?.proteinG ?? food?.protein_g ?? "",
        carbs: food?.carbsG ?? food?.carbs_g ?? "",
        fat: food?.fatG ?? food?.fat_g ?? "",
      };

      meals[mealIndex] = {
        ...meals[mealIndex],
        items,
      };

      return {
        ...prev,
        meals,
      };
    });
  };

  const removeFoodItem = (mealIndex, foodIndex) =>
    setDPlan(prev => {
      const meals = [...prev.meals];

      meals[mealIndex] = {
        ...meals[mealIndex],
        items: meals[mealIndex].items.filter((_, i) => i !== foodIndex),
      };

      return {
        ...prev,
        meals,
      };
    });

  const saveWorkout = async () => {
    setSaving(true);
    setError("");
    setMessage("");

    try {
      await authFetch("/workout-plans", {
        method: "POST",
        body: JSON.stringify({
          clientId: Number(id),
          name: wPlan.name,
          startDate: wPlan.startDate,
          endDate: wPlan.endDate,
          coachNote: wPlan.coachNote,
          days: wPlan.days.map(day => ({
            day: day.day,
            label: day.label,
            exercises: day.exercises.map(ex => ({
              exerciseId: ex.exerciseId ? Number(ex.exerciseId) : null,
              name: ex.name,
              sets: Number(ex.sets) || 3,
              reps: ex.reps,
              rest: ex.rest,
              youtube: ex.youtube,
              notes: ex.notes,
            })),
          })),
        }),
      });

      setMessage("Workout plan exercises assigned");

      setWPlan({
        name: "",
        startDate: todayISO(),
        endDate: plus30ISO(todayISO()),
        coachNote: "",
        days: [emptyWorkoutDay()],
      });

      setActiveDay(0);
    } catch (err) {
      setError(err.message || "Failed to save workout plan");
    } finally {
      setSaving(false);
    }
  };

  const saveDiet = async () => {
    setSaving(true);
    setError("");
    setMessage("");

    try {
      await authFetch("/diet-plans", {
        method: "POST",
        body: JSON.stringify({
          clientId: Number(id),
          name: dPlan.name,
          startDate: dPlan.startDate,
          endDate: dPlan.endDate,
          calories: dPlan.calories || null,
          proteinG: dPlan.proteinG || null,
          carbsG: dPlan.carbsG || null,
          fatG: dPlan.fatG || null,
          coachNote: dPlan.coachNote,
          meals: dPlan.meals.map(meal => ({
            label: meal.label,
            time: meal.time,
            items: meal.items.map(item => ({
              foodId: item.foodId ? Number(item.foodId) : null,
              name: item.name,
              amount: item.amount,
              calories: item.calories || null,
              protein: item.protein || null,
              carbs: item.carbs || null,
              fat: item.fat || null,
            })),
          })),
        }),
      });

      setMessage("Diet plan assigned");

      setDPlan({
        name: "",
        startDate: todayISO(),
        endDate: plus30ISO(todayISO()),
        calories: "",
        proteinG: "",
        carbsG: "",
        fatG: "",
        coachNote: "",
        meals: [emptyMeal()],
      });

      setActiveMeal(0);
    } catch (err) {
      setError(err.message || "Failed to save diet plan");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <DashLayout>
        <div style={{ padding: 36, color: "var(--text-dim)" }}>
          Loading client, foods and exercises ...
        </div>
      </DashLayout>
    );
  }

  return (
    <DashLayout>
      <div style={{ padding: "36px 32px", maxWidth: 1100 }}>
        <button
          onClick={() => navigate("/coach/clients")}
          style={{
            background: "none",
            border: "none",
            color: "var(--text-muted)",
            cursor: "pointer",
            marginBottom: 12,
            display: "inline-flex",
            alignItems: "center",
            gap: 7,
          }}
        >
          <ArrowLeft size={17} />
          Back to clients
        </button>

        <h1
          style={{
            fontFamily: "var(--font-display)",
            fontSize: "2.4rem",
            marginBottom: 6,
          }}
        >
          MANAGE <span style={{ color: "var(--electric)" }}>{clientName}</span>
        </h1>

        <p style={{ color: "var(--text-dim)", marginBottom: 18 }}>
          Assign real plans using foods and exercises saved.
        </p>

        {error && (
          <div
            style={{
              padding: 12,
              borderRadius: 10,
              background: "rgba(255,71,87,.12)",
              color: "var(--danger)",
              marginBottom: 14,
            }}
          >
            {error}
          </div>
        )}

        {message && (
          <div
            style={{
              padding: 12,
              borderRadius: 10,
              background: "rgba(57,255,20,.10)",
              color: "var(--neon)",
              marginBottom: 14,
            }}
          >
            {message}
          </div>
        )}

        <div style={{ display: "flex", gap: 10, marginBottom: 18 }}>
          <button
            onClick={() => setTab("workout")}
            style={{
              ...iconButtonStyle,
              background:
                tab === "workout" ? "var(--electric)" : "var(--surface)",
              color: tab === "workout" ? "var(--void)" : "var(--text)",
            }}
          >
            <Dumbbell size={17} />
            Workout Plan
          </button>

          <button
            onClick={() => setTab("diet")}
            style={{
              ...iconButtonStyle,
              background: tab === "diet" ? "var(--neon)" : "var(--surface)",
              color: tab === "diet" ? "var(--void)" : "var(--text)",
            }}
          >
            <Salad size={17} />
            Diet Plan
          </button>
        </div>

        {tab === "workout" && (
          <>
            <div style={card}>
              <h2 style={{ marginBottom: 14 }}>Workout Details</h2>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "2fr 1fr 1fr",
                  gap: 12,
                }}
              >
                <div>
                  {label("Plan name")}
                  <input
                    style={inputS}
                    value={wPlan.name}
                    onChange={e => setWField("name", e.target.value)}
                    placeholder="e.g. 30-Day Strength Plan"
                  />
                </div>

                <div>
                  {label("Start date")}
                  <input
                    style={inputS}
                    type="date"
                    min={todayISO()}
                    value={wPlan.startDate}
                    onChange={e => setWField("startDate", e.target.value)}
                  />
                </div>

                <div>
                  {label("End date")}
                  <input
                    style={{
                      ...inputS,
                      opacity: 0.75,
                    }}
                    type="date"
                    value={wPlan.endDate}
                    readOnly
                  />
                </div>
              </div>

              <div style={{ marginTop: 12 }}>
                {label("Coach note")}
                <textarea
                  style={{
                    ...inputS,
                    minHeight: 70,
                  }}
                  value={wPlan.coachNote}
                  onChange={e => setWField("coachNote", e.target.value)}
                  placeholder="Notes for client..."
                />
              </div>
            </div>

            <div style={{ display: "flex", gap: 14, marginTop: 14 }}>
              <div
                style={{
                  width: 190,
                  display: "flex",
                  flexDirection: "column",
                  gap: 8,
                }}
              >
                {wPlan.days.map((day, index) => (
                  <button
                    key={index}
                    onClick={() => setActiveDay(index)}
                    style={{
                      ...btn,
                      textAlign: "left",
                      background:
                        activeDay === index ? "var(--electric)" : "var(--surface)",
                      color: activeDay === index ? "var(--void)" : "var(--text)",
                    }}
                  >
                    {day.day}
                    <br />
                    <small>{day.exercises.length} exercises</small>
                  </button>
                ))}

                <button
                  onClick={addWorkoutDay}
                  style={{
                    ...iconButtonStyle,
                    background: "transparent",
                    color: "var(--electric)",
                    border: "1px dashed rgba(0,212,255,.35)",
                  }}
                >
                  <Plus size={16} />
                  Day
                </button>
              </div>

              <div style={{ ...card, flex: 1 }}>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr auto",
                    gap: 10,
                    alignItems: "end",
                    marginBottom: 14,
                  }}
                >
                  <div>
                    {label("Day")}
                    <select
                      style={inputS}
                      value={wPlan.days[activeDay]?.day || "Monday"}
                      onChange={e =>
                        updateWorkoutDay(activeDay, "day", e.target.value)
                      }
                    >
                      {DAYS.map(day => (
                        <option key={day}>{day}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    {label("Label")}
                    <input
                      style={inputS}
                      value={wPlan.days[activeDay]?.label || ""}
                      onChange={e =>
                        updateWorkoutDay(activeDay, "label", e.target.value)
                      }
                      placeholder="Push / Pull / Legs"
                    />
                  </div>

                  {wPlan.days.length > 1 && (
                    <button
                      onClick={() => removeWorkoutDay(activeDay)}
                      style={{
                        ...btn,
                        color: "var(--danger)",
                        background: "transparent",
                        border: "1px solid rgba(255,71,87,.25)",
                      }}
                    >
                      Remove
                    </button>
                  )}
                </div>

                {exercises.length === 0 && (
                  <div style={{ color: "var(--warning)", marginBottom: 12 }}>
                    No exercises. Add them from Exercise Library first.
                  </div>
                )}

                {(wPlan.days[activeDay]?.exercises || []).map((exercise, index) => (
                  <div
                    key={index}
                    style={{
                      display: "grid",
                      gridTemplateColumns: "2fr .7fr .8fr .8fr auto",
                      gap: 8,
                      alignItems: "center",
                      marginBottom: 8,
                    }}
                  >
                    <select
                      style={inputS}
                      value={exercise.exerciseId}
                      onChange={e =>
                        chooseExercise(activeDay, index, e.target.value)
                      }
                    >
                      <option value="">Choose exercise</option>
                      {exercises.map(item => (
                        <option key={item.id} value={item.id}>
                          {item.name}{" "}
                          {item.muscleGroup || item.muscle_group
                            ? `- ${item.muscleGroup || item.muscle_group}`
                            : ""}
                        </option>
                      ))}
                    </select>

                    <input
                      style={inputS}
                      type="number"
                      value={exercise.sets}
                      onChange={e =>
                        updateWorkoutExercise(
                          activeDay,
                          index,
                          "sets",
                          e.target.value
                        )
                      }
                      placeholder="Sets"
                    />

                    <input
                      style={inputS}
                      value={exercise.reps}
                      onChange={e =>
                        updateWorkoutExercise(
                          activeDay,
                          index,
                          "reps",
                          e.target.value
                        )
                      }
                      placeholder="Reps"
                    />

                    <input
                      style={inputS}
                      value={exercise.rest}
                      onChange={e =>
                        updateWorkoutExercise(
                          activeDay,
                          index,
                          "rest",
                          e.target.value
                        )
                      }
                      placeholder="Rest"
                    />

                    <button
                      onClick={() => removeWorkoutExercise(activeDay, index)}
                      style={{
                        ...btn,
                        color: "var(--danger)",
                        background: "transparent",
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <X size={17} />
                    </button>

                    {exercise.exerciseId && (
                      <div
                        style={{
                          gridColumn: "1 / -1",
                          color: "var(--text-muted)",
                          fontSize: ".8rem",
                          display: "flex",
                          alignItems: "center",
                          gap: 6,
                        }}
                      >
                        <NotebookText size={14} />
                        {exercise.youtube ? "Video saved · " : ""}
                        {exercise.notes || "No coaching notes"}
                      </div>
                    )}
                  </div>
                ))}

                <button
                  onClick={() => addWorkoutExercise(activeDay)}
                  style={{
                    ...iconButtonStyle,
                    width: "100%",
                    background: "transparent",
                    color: "var(--electric)",
                    border: "1px dashed rgba(0,212,255,.35)",
                  }}
                >
                  <Plus size={16} />
                  Add Exercise
                </button>
              </div>
            </div>

            <button
              onClick={saveWorkout}
              disabled={saving}
              style={{
                ...iconButtonStyle,
                width: "100%",
                marginTop: 16,
                background: "var(--electric)",
                color: "var(--void)",
                padding: 15,
                opacity: saving ? 0.7 : 1,
                cursor: saving ? "not-allowed" : "pointer",
              }}
            >
              <Save size={18} />
              {saving ? "Saving..." : "Assign Workout Plan"}
            </button>
          </>
        )}

        {tab === "diet" && (
          <>
            <div style={card}>
              <h2 style={{ marginBottom: 14 }}>Diet Details</h2>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "2fr 1fr 1fr",
                  gap: 12,
                }}
              >
                <div>
                  {label("Plan name")}
                  <input
                    style={inputS}
                    value={dPlan.name}
                    onChange={e => setDField("name", e.target.value)}
                    placeholder="e.g. Fat Loss Meal Plan"
                  />
                </div>

                <div>
                  {label("Start date")}
                  <input
                    style={inputS}
                    type="date"
                    min={todayISO()}
                    value={dPlan.startDate}
                    onChange={e => setDField("startDate", e.target.value)}
                  />
                </div>

                <div>
                  {label("End date")}
                  <input
                    style={{
                      ...inputS,
                      opacity: 0.75,
                    }}
                    type="date"
                    value={dPlan.endDate}
                    readOnly
                  />
                </div>
              </div>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(4, 1fr)",
                  gap: 10,
                  marginTop: 12,
                }}
              >
                <input
                  style={inputS}
                  type="number"
                  placeholder="Calories"
                  value={dPlan.calories}
                  onChange={e => setDField("calories", e.target.value)}
                />

                <input
                  style={inputS}
                  type="number"
                  placeholder="Protein g"
                  value={dPlan.proteinG}
                  onChange={e => setDField("proteinG", e.target.value)}
                />

                <input
                  style={inputS}
                  type="number"
                  placeholder="Carbs g"
                  value={dPlan.carbsG}
                  onChange={e => setDField("carbsG", e.target.value)}
                />

                <input
                  style={inputS}
                  type="number"
                  placeholder="Fat g"
                  value={dPlan.fatG}
                  onChange={e => setDField("fatG", e.target.value)}
                />
              </div>

              <div style={{ marginTop: 12 }}>
                {label("Coach note")}
                <textarea
                  style={{
                    ...inputS,
                    minHeight: 70,
                  }}
                  value={dPlan.coachNote}
                  onChange={e => setDField("coachNote", e.target.value)}
                  placeholder="Nutrition notes..."
                />
              </div>
            </div>

            <div style={{ display: "flex", gap: 14, marginTop: 14 }}>
              <div
                style={{
                  width: 190,
                  display: "flex",
                  flexDirection: "column",
                  gap: 8,
                }}
              >
                {dPlan.meals.map((meal, index) => (
                  <button
                    key={index}
                    onClick={() => setActiveMeal(index)}
                    style={{
                      ...btn,
                      textAlign: "left",
                      background:
                        activeMeal === index ? "var(--neon)" : "var(--surface)",
                      color: activeMeal === index ? "var(--void)" : "var(--text)",
                    }}
                  >
                    {meal.label}
                    <br />
                    <small>{meal.items.length} foods</small>
                  </button>
                ))}

                <button
                  onClick={addMeal}
                  style={{
                    ...iconButtonStyle,
                    background: "transparent",
                    color: "var(--neon)",
                    border: "1px dashed rgba(57,255,20,.35)",
                  }}
                >
                  <Plus size={16} />
                  Meal
                </button>
              </div>

              <div style={{ ...card, flex: 1 }}>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr auto",
                    gap: 10,
                    alignItems: "end",
                    marginBottom: 14,
                  }}
                >
                  <div>
                    {label("Meal category")}
                    <select
                      style={inputS}
                      value={dPlan.meals[activeMeal]?.label || "Breakfast"}
                      onChange={e =>
                        updateMeal(activeMeal, "label", e.target.value)
                      }
                    >
                      {MEAL_LABELS.map(meal => (
                        <option key={meal}>{meal}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    {label("Time")}
                    <input
                      style={inputS}
                      type="time"
                      value={dPlan.meals[activeMeal]?.time || "08:00"}
                      onChange={e =>
                        updateMeal(activeMeal, "time", e.target.value)
                      }
                    />
                  </div>

                  {dPlan.meals.length > 1 && (
                    <button
                      onClick={() => removeMeal(activeMeal)}
                      style={{
                        ...btn,
                        color: "var(--danger)",
                        background: "transparent",
                        border: "1px solid rgba(255,71,87,.25)",
                      }}
                    >
                      Remove
                    </button>
                  )}
                </div>

                {foods.length === 0 && (
                  <div style={{ color: "var(--warning)", marginBottom: 12 }}>
                    No foods. Add them from Food Library first.
                  </div>
                )}

                {(dPlan.meals[activeMeal]?.items || []).map((item, index) => (
                  <div
                    key={index}
                    style={{
                      display: "grid",
                      gridTemplateColumns: "2fr 1fr .7fr .7fr .7fr .7fr auto",
                      gap: 8,
                      alignItems: "center",
                      marginBottom: 8,
                    }}
                  >
                    <select
                      style={inputS}
                      value={item.foodId}
                      onChange={e => chooseFood(activeMeal, index, e.target.value)}
                    >
                      <option value="">Choose food</option>
                      {foods.map(food => (
                        <option key={food.id} value={food.id}>
                          {food.name} - {food.category}
                        </option>
                      ))}
                    </select>

                    <input
                      style={inputS}
                      value={item.amount}
                      onChange={e =>
                        updateFoodItem(activeMeal, index, "amount", e.target.value)
                      }
                      placeholder="Amount"
                    />

                    <input
                      style={inputS}
                      type="number"
                      value={item.calories}
                      onChange={e =>
                        updateFoodItem(
                          activeMeal,
                          index,
                          "calories",
                          e.target.value
                        )
                      }
                      placeholder="Kcal"
                    />

                    <input
                      style={inputS}
                      type="number"
                      value={item.protein}
                      onChange={e =>
                        updateFoodItem(
                          activeMeal,
                          index,
                          "protein",
                          e.target.value
                        )
                      }
                      placeholder="P"
                    />

                    <input
                      style={inputS}
                      type="number"
                      value={item.carbs}
                      onChange={e =>
                        updateFoodItem(activeMeal, index, "carbs", e.target.value)
                      }
                      placeholder="C"
                    />

                    <input
                      style={inputS}
                      type="number"
                      value={item.fat}
                      onChange={e =>
                        updateFoodItem(activeMeal, index, "fat", e.target.value)
                      }
                      placeholder="F"
                    />

                    <button
                      onClick={() => removeFoodItem(activeMeal, index)}
                      style={{
                        ...btn,
                        color: "var(--danger)",
                        background: "transparent",
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <X size={17} />
                    </button>
                  </div>
                ))}

                <button
                  onClick={() => addFoodItem(activeMeal)}
                  style={{
                    ...iconButtonStyle,
                    width: "100%",
                    background: "transparent",
                    color: "var(--neon)",
                    border: "1px dashed rgba(57,255,20,.35)",
                  }}
                >
                  <Plus size={16} />
                  Add Food
                </button>
              </div>
            </div>

            <button
              onClick={saveDiet}
              disabled={saving}
              style={{
                ...iconButtonStyle,
                width: "100%",
                marginTop: 16,
                background: "var(--neon)",
                color: "var(--void)",
                padding: 15,
                opacity: saving ? 0.7 : 1,
                cursor: saving ? "not-allowed" : "pointer",
              }}
            >
              <Save size={18} />
              {saving ? "Saving..." : "Assign Diet Plan"}
            </button>
          </>
        )}
      </div>

      <style>{`
        select option {
          background: #111827;
          color: white;
        }
      `}</style>
    </DashLayout>
  );
}