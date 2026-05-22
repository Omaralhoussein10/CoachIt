import React, { useState, useEffect } from "react";
import {
  Ban,
  CalendarDays,
  Check,
  Clock3,
  Dumbbell,
  Flame,
  Inbox,
  MessageCircle,
  Package,
  Play,
  RotateCcw,
  Salad,
  Sparkles,
  Timer,
  Wheat,
  Beef,
  Droplet,
  LoaderCircle,
} from "lucide-react";

import { DashLayout } from "../../components/Navbar";
import { useAuth } from "../../context/AuthContext";

function todayString() {
  return new Date().toISOString().slice(0, 10);
}

function daysLeft(endDate) {
  if (!endDate) return 0;
  const diff = new Date(endDate) - new Date();
  return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
}

function pct(done, total) {
  if (!total) return 0;
  return Math.round((done / total) * 100);
}

function ProgressBar({ pct: value, color }) {
  return (
    <div
      style={{
        height: "8px",
        background: "rgba(255,255,255,0.08)",
        borderRadius: "999px",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          height: "100%",
          width: `${Math.min(100, value || 0)}%`,
          background: color,
          borderRadius: "999px",
          transition: "width 0.35s ease",
        }}
      />
    </div>
  );
}

function StatCard({ icon, label, value, accent }) {
  return (
    <div
      style={{
        flex: "1 1 150px",
        background: "rgba(255,255,255,0.03)",
        border: "1px solid var(--border-subtle)",
        borderRadius: "14px",
        padding: "14px 16px",
      }}
    >
      <div
        style={{
          color: accent,
          marginBottom: "6px",
          display: "flex",
          alignItems: "center",
        }}
      >
        {icon}
      </div>

      <div
        style={{
          fontFamily: "var(--font-display)",
          fontWeight: 900,
          fontSize: "1.45rem",
          lineHeight: 1,
        }}
      >
        {value}
      </div>

      <div
        style={{
          color: "var(--text-muted)",
          fontSize: "0.72rem",
          textTransform: "uppercase",
          letterSpacing: "1px",
          marginTop: "6px",
        }}
      >
        {label}
      </div>
    </div>
  );
}

function DoneButton({ done, onClick, disabled }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      style={{
        border: done
          ? "1px solid rgba(57,255,20,0.45)"
          : "1px solid rgba(255,255,255,0.14)",
        background: done ? "rgba(57,255,20,0.16)" : "rgba(255,255,255,0.04)",
        color: done ? "var(--neon)" : "var(--text-dim)",
        borderRadius: "999px",
        padding: "9px 14px",
        fontSize: "0.78rem",
        fontWeight: 900,
        cursor: disabled ? "not-allowed" : "pointer",
        minWidth: "92px",
        transition: "var(--transition)",
        boxShadow: done ? "0 0 16px rgba(57,255,20,0.12)" : "none",
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        gap: "6px",
      }}
    >
      {done && <Check size={15} />}
      {done ? "Done" : "Done"}
    </button>
  );
}

function SmallIconText({ icon, children, color, fontWeight = 700 }) {
  return (
    <span
      style={{
        color,
        fontSize: "0.78rem",
        fontWeight,
        display: "inline-flex",
        alignItems: "center",
        gap: "5px",
      }}
    >
      {icon}
      {children}
    </span>
  );
}

export default function MyPlans() {
  const { authFetch, user } = useAuth();

  const [tab, setTab] = useState("workout");
  const [openDay, setOpenDay] = useState(0);
  const [openMeal, setOpenMeal] = useState(0);
  const [workoutPlans, setWorkoutPlans] = useState([]);
  const [dietPlans, setDietPlans] = useState([]);
  const [workoutDoneIds, setWorkoutDoneIds] = useState([]);
  const [mealDoneIds, setMealDoneIds] = useState([]);
  const [savingKey, setSavingKey] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const selectedDate = todayString();

  useEffect(() => {
    async function load() {
      try {
        setError("");

        const [w, d, done] = await Promise.all([
          authFetch("/workout-plans/mine"),
          authFetch("/diet-plans/mine"),
          authFetch(`/plan-completions/mine?date=${selectedDate}`),
        ]);

        setWorkoutPlans(Array.isArray(w) ? w : []);
        setDietPlans(Array.isArray(d) ? d : []);
        setWorkoutDoneIds(done.workoutCompletedIds || []);
        setMealDoneIds(done.mealCompletedIds || []);
      } catch (err) {
        console.error("Failed to load plans:", err);
        setError(err.message || "Failed to load your plans.");
      } finally {
        setLoading(false);
      }
    }

    load();
  }, []);

  const wp = workoutPlans[0];
  const dp = dietPlans[0];

  const workoutExercises = (wp?.days || []).flatMap(
    day => day.exercises || []
  );

  const mealItems = (dp?.meals || []).flatMap(meal => meal.items || []);

  const workoutDoneCount = workoutExercises.filter(ex =>
    workoutDoneIds.includes(Number(ex.id))
  ).length;

  const mealDoneCount = mealItems.filter(item =>
    mealDoneIds.includes(Number(item.id))
  ).length;

  const workoutPct = pct(workoutDoneCount, workoutExercises.length);
  const dietPct = pct(mealDoneCount, mealItems.length);

  const totalDone = workoutDoneCount + mealDoneCount;
  const totalItems = workoutExercises.length + mealItems.length;
  const totalPct = pct(totalDone, totalItems);

  async function toggleWorkoutDone(day, ex) {
    const id = Number(ex.id);
    const alreadyDone = workoutDoneIds.includes(id);
    const key = `workout-${id}`;

    setSavingKey(key);

    setWorkoutDoneIds(prev =>
      alreadyDone ? prev.filter(x => x !== id) : [...prev, id]
    );

    try {
      await authFetch("/plan-completions/workout/toggle", {
        method: "POST",
        body: JSON.stringify({
          workoutPlanId: wp.id,
          workoutDayId: day.id,
          workoutDayExerciseId: id,
          done: !alreadyDone,
          date: selectedDate,
        }),
      });
    } catch (err) {
      setWorkoutDoneIds(prev =>
        alreadyDone ? [...prev, id] : prev.filter(x => x !== id)
      );

      setError(err.message || "Could not update exercise progress.");
    } finally {
      setSavingKey(null);
    }
  }

  async function toggleMealDone(meal, item) {
    const id = Number(item.id);
    const alreadyDone = mealDoneIds.includes(id);
    const key = `meal-${id}`;

    setSavingKey(key);

    setMealDoneIds(prev =>
      alreadyDone ? prev.filter(x => x !== id) : [...prev, id]
    );

    try {
      await authFetch("/plan-completions/meal/toggle", {
        method: "POST",
        body: JSON.stringify({
          dietPlanId: dp.id,
          mealId: meal.id,
          mealFoodItemId: id,
          done: !alreadyDone,
          date: selectedDate,
        }),
      });
    } catch (err) {
      setMealDoneIds(prev =>
        alreadyDone ? [...prev, id] : prev.filter(x => x !== id)
      );

      setError(err.message || "Could not update meal progress.");
    } finally {
      setSavingKey(null);
    }
  }

  if (loading) {
    return (
      <DashLayout>
        <div
          style={{
            padding: "80px",
            textAlign: "center",
            color: "var(--electric)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "10px",
            fontWeight: 700,
          }}
        >
          <LoaderCircle size={22} style={{ animation: "spin 1s linear infinite" }} />
          Loading your plans...

          <style>{`
            @keyframes spin {
              from { transform: rotate(0deg); }
              to { transform: rotate(360deg); }
            }
          `}</style>
        </div>
      </DashLayout>
    );
  }

  if (user?.status === "disabled") {
    return (
      <DashLayout>
        <div style={{ padding: "80px 40px", textAlign: "center" }}>
          <Ban size={64} style={{ color: "var(--danger)", marginBottom: "20px" }} />

          <h2
            style={{
              fontFamily: "var(--font-display)",
              fontSize: "2rem",
              fontWeight: 900,
              color: "var(--danger)",
              marginBottom: "12px",
            }}
          >
            ACCOUNT DISABLED
          </h2>

          <p
            style={{
              color: "var(--text-muted)",
              fontSize: "0.9rem",
              lineHeight: 1.7,
            }}
          >
            Your account has been disabled. Please contact your coach to restore
            access to your plans.
          </p>
        </div>
      </DashLayout>
    );
  }

  return (
    <DashLayout>
      <div style={{ padding: "32px", maxWidth: "1080px" }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            gap: "20px",
            alignItems: "flex-start",
            flexWrap: "wrap",
            marginBottom: "24px",
          }}
        >
          <div>
            <h1
              style={{
                fontFamily: "var(--font-display)",
                fontWeight: 900,
                fontSize: "clamp(2rem,4vw,2.8rem)",
                letterSpacing: "1px",
                marginBottom: "6px",
              }}
            >
              MY <span style={{ color: "var(--electric)" }}>PLANS</span>
            </h1>

            <p style={{ color: "var(--text-dim)", fontSize: "0.88rem" }}>
              Follow your daily plan and press Done when you finish each item.
            </p>
          </div>

          <div
            style={{
              minWidth: "210px",
              background: "var(--surface)",
              border: "1px solid var(--border-subtle)",
              borderRadius: "18px",
              padding: "16px",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "10px",
              }}
            >
              <span
                style={{
                  color: "var(--text-muted)",
                  fontSize: "0.74rem",
                  fontWeight: 800,
                  letterSpacing: "1px",
                  textTransform: "uppercase",
                }}
              >
                Today progress
              </span>

              <span style={{ color: "var(--neon)", fontWeight: 900 }}>
                {totalPct}%
              </span>
            </div>

            <ProgressBar pct={totalPct} color="var(--neon)" />

            <div
              style={{
                color: "var(--text-muted)",
                fontSize: "0.75rem",
                marginTop: "8px",
              }}
            >
              {totalDone}/{totalItems || 0} completed today
            </div>
          </div>
        </div>

        {error && (
          <div
            style={{
              background: "rgba(255,80,80,0.1)",
              border: "1px solid rgba(255,80,80,0.25)",
              color: "var(--danger)",
              borderRadius: "12px",
              padding: "12px 14px",
              marginBottom: "18px",
              fontSize: "0.84rem",
            }}
          >
            {error}
          </div>
        )}

        <div
          style={{
            display: "flex",
            gap: "12px",
            flexWrap: "wrap",
            marginBottom: "22px",
          }}
        >
          <StatCard
            icon={<Dumbbell size={22} />}
            label="Workout done"
            value={`${workoutDoneCount}/${workoutExercises.length || 0}`}
            accent="var(--electric)"
          />

          <StatCard
            icon={<Salad size={22} />}
            label="Diet done"
            value={`${mealDoneCount}/${mealItems.length || 0}`}
            accent="var(--neon)"
          />

          <StatCard
            icon={<Flame size={22} />}
            label="Total progress"
            value={`${totalPct}%`}
            accent="var(--orange)"
          />
        </div>

        <div
          style={{
            display: "inline-flex",
            background: "var(--surface)",
            border: "1px solid var(--border-subtle)",
            borderRadius: "14px",
            padding: "5px",
            marginBottom: "24px",
            gap: "5px",
          }}
        >
          {[
            {
              key: "workout",
              icon: <Dumbbell size={17} />,
              label: "Workout Plan",
              done: workoutPct,
            },
            {
              key: "diet",
              icon: <Salad size={17} />,
              label: "Diet Plan",
              done: dietPct,
            },
          ].map(t => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              style={{
                padding: "11px 20px",
                borderRadius: "11px",
                border: "none",
                cursor: "pointer",
                background: tab === t.key ? "var(--electric)" : "transparent",
                color: tab === t.key ? "var(--void)" : "var(--text-dim)",
                fontWeight: tab === t.key ? 900 : 600,
                fontSize: "0.86rem",
                transition: "var(--transition)",
                display: "flex",
                alignItems: "center",
                gap: "8px",
                boxShadow: tab === t.key ? "var(--glow-sm)" : "none",
              }}
            >
              {t.icon}
              {t.label}
              <span style={{ opacity: 0.75 }}>({t.done}%)</span>
            </button>
          ))}
        </div>

        {tab === "workout" &&
          (!wp ? (
            <div
              style={{
                textAlign: "center",
                padding: "80px 40px",
                background: "var(--surface)",
                border: "1px solid var(--border-subtle)",
                borderRadius: "var(--radius-lg)",
              }}
            >
              <Dumbbell
                size={52}
                style={{
                  color: "var(--electric)",
                  marginBottom: "16px",
                }}
              />

              <h3
                style={{
                  fontFamily: "var(--font-display)",
                  fontSize: "1.6rem",
                  fontWeight: 900,
                  marginBottom: "10px",
                }}
              >
                NO WORKOUT PLAN YET
              </h3>

              <p style={{ color: "var(--text-dim)", fontSize: "0.88rem" }}>
                Your coach has not assigned a workout plan yet.
              </p>
            </div>
          ) : (
            <div>
              <div
                style={{
                  background: "var(--surface)",
                  border: "1px solid var(--border-subtle)",
                  borderRadius: "var(--radius-lg)",
                  padding: "24px 28px",
                  marginBottom: "20px",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "flex-start",
                    justifyContent: "space-between",
                    gap: "16px",
                    flexWrap: "wrap",
                    marginBottom: "18px",
                  }}
                >
                  <div>
                    <div
                      style={{
                        color: "var(--electric)",
                        fontWeight: 800,
                        fontSize: "0.72rem",
                        letterSpacing: "2px",
                        textTransform: "uppercase",
                        marginBottom: "6px",
                      }}
                    >
                      ACTIVE WORKOUT
                    </div>

                    <h2
                      style={{
                        fontFamily: "var(--font-display)",
                        fontWeight: 900,
                        fontSize: "1.65rem",
                        letterSpacing: "1px",
                        marginBottom: "8px",
                      }}
                    >
                      {wp.name}
                    </h2>

                    <div
                      style={{
                        display: "flex",
                        gap: "16px",
                        flexWrap: "wrap",
                      }}
                    >
                      {wp.start_date && (
                        <SmallIconText
                          color="var(--text-muted)"
                          fontWeight={500}
                          icon={<CalendarDays size={15} />}
                        >
                          {wp.start_date} → {wp.end_date}
                        </SmallIconText>
                      )}

                      {wp.end_date && (
                        <SmallIconText
                          color="var(--success)"
                          icon={<Clock3 size={15} />}
                        >
                          {daysLeft(wp.end_date)} days left
                        </SmallIconText>
                      )}
                    </div>
                  </div>

                  <div style={{ minWidth: "180px" }}>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        marginBottom: "8px",
                      }}
                    >
                      <span
                        style={{
                          color: "var(--text-muted)",
                          fontSize: "0.75rem",
                        }}
                      >
                        Workout progress
                      </span>

                      <span
                        style={{
                          color: "var(--electric)",
                          fontWeight: 900,
                        }}
                      >
                        {workoutPct}%
                      </span>
                    </div>

                    <ProgressBar pct={workoutPct} color="var(--electric)" />
                  </div>
                </div>

                {wp.coach_note && (
                  <div
                    style={{
                      background: "rgba(255,255,255,0.025)",
                      border: "1px solid var(--border-subtle)",
                      borderRadius: "12px",
                      padding: "12px 14px",
                    }}
                  >
                    <span
                      style={{
                        fontSize: "0.72rem",
                        color: "var(--text-muted)",
                        fontWeight: 800,
                        letterSpacing: "1px",
                        textTransform: "uppercase",
                      }}
                    >
                      Coach note
                    </span>

                    <p
                      style={{
                        color: "var(--text-dim)",
                        fontSize: "0.85rem",
                        marginTop: "6px",
                        lineHeight: 1.7,
                        display: "flex",
                        gap: "7px",
                        alignItems: "flex-start",
                      }}
                    >
                      <MessageCircle size={15} style={{ marginTop: 3, flexShrink: 0 }} />
                      <span>{wp.coach_note}</span>
                    </p>
                  </div>
                )}
              </div>

              {wp.days && wp.days.length > 0 && (
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "minmax(150px, 210px) 1fr",
                    gap: "16px",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: "8px",
                    }}
                  >
                    {wp.days.map((d, index) => {
                      const doneInDay = (d.exercises || []).filter(ex =>
                        workoutDoneIds.includes(Number(ex.id))
                      ).length;

                      const dayPct = pct(doneInDay, (d.exercises || []).length);

                      return (
                        <button
                          key={d.id || index}
                          onClick={() => setOpenDay(index)}
                          style={{
                            padding: "13px 14px",
                            borderRadius: "13px",
                            border:
                              openDay === index
                                ? "1px solid rgba(0,212,255,0.55)"
                                : "1px solid var(--border-subtle)",
                            cursor: "pointer",
                            background:
                              openDay === index
                                ? "rgba(0,212,255,0.13)"
                                : "var(--surface)",
                            color:
                              openDay === index
                                ? "var(--electric)"
                                : "var(--text-dim)",
                            fontWeight: openDay === index ? 900 : 600,
                            fontSize: "0.82rem",
                            transition: "var(--transition)",
                            textAlign: "left",
                          }}
                        >
                          <div
                            style={{
                              display: "flex",
                              justifyContent: "space-between",
                              alignItems: "center",
                              gap: "8px",
                            }}
                          >
                            <span
                              style={{
                                fontSize: "0.68rem",
                                fontWeight: 900,
                                letterSpacing: "1px",
                                textTransform: "uppercase",
                              }}
                            >
                              {(d.day_of_week || d.day || "").toUpperCase()}
                            </span>

                            <span style={{ fontSize: "0.68rem" }}>
                              {dayPct}%
                            </span>
                          </div>

                          <div
                            style={{
                              marginTop: "4px",
                              color:
                                openDay === index
                                  ? "var(--text)"
                                  : "var(--text-dim)",
                            }}
                          >
                            {d.label || "Workout day"}
                          </div>

                          <div style={{ marginTop: "8px" }}>
                            <ProgressBar pct={dayPct} color="var(--electric)" />
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  <div
                    style={{
                      background: "var(--surface)",
                      border: "1px solid var(--border-subtle)",
                      borderRadius: "var(--radius-lg)",
                      padding: "20px",
                      overflow: "hidden",
                    }}
                  >
                    <div
                      style={{
                        marginBottom: "16px",
                        paddingBottom: "14px",
                        borderBottom: "1px solid var(--border-subtle)",
                      }}
                    >
                      <div
                        style={{
                          fontFamily: "var(--font-display)",
                          fontWeight: 900,
                          fontSize: "1.22rem",
                          letterSpacing: "1px",
                        }}
                      >
                        {wp.days[openDay]?.label ||
                          wp.days[openDay]?.day_of_week}
                      </div>

                      <div
                        style={{
                          color: "var(--text-muted)",
                          fontSize: "0.78rem",
                          marginTop: "2px",
                        }}
                      >
                        {wp.days[openDay]?.exercises?.length || 0} exercises
                      </div>
                    </div>

                    {(wp.days[openDay]?.exercises || []).map((ex, index) => {
                      const done = workoutDoneIds.includes(Number(ex.id));

                      return (
                        <div
                          key={ex.id || index}
                          style={{
                            padding: "16px",
                            borderRadius: "14px",
                            marginBottom: "12px",
                            background: done
                              ? "rgba(57,255,20,0.08)"
                              : "rgba(255,255,255,0.025)",
                            border: done
                              ? "1px solid rgba(57,255,20,0.24)"
                              : "1px solid var(--border-subtle)",
                            transition: "var(--transition)",
                          }}
                        >
                          <div
                            style={{
                              display: "flex",
                              justifyContent: "space-between",
                              alignItems: "flex-start",
                              gap: "14px",
                              flexWrap: "wrap",
                            }}
                          >
                            <div style={{ flex: "1 1 300px" }}>
                              <div
                                style={{
                                  display: "flex",
                                  alignItems: "center",
                                  gap: "8px",
                                  flexWrap: "wrap",
                                }}
                              >
                                <div
                                  style={{
                                    fontWeight: 900,
                                    fontSize: "0.96rem",
                                    color: done ? "var(--neon)" : "var(--text)",
                                    display: "flex",
                                    alignItems: "center",
                                    gap: "6px",
                                  }}
                                >
                                  {done && <Check size={16} />}
                                  {ex.exercise_name || ex.name}
                                </div>
                              </div>

                              <div
                                style={{
                                  display: "flex",
                                  gap: "14px",
                                  flexWrap: "wrap",
                                  marginTop: "7px",
                                }}
                              >
                                <SmallIconText
                                  color="var(--electric)"
                                  icon={<Package size={15} />}
                                >
                                  {ex.sets} sets
                                </SmallIconText>

                                <SmallIconText
                                  color="var(--neon)"
                                  icon={<RotateCcw size={15} />}
                                >
                                  {ex.reps} reps
                                </SmallIconText>

                                <SmallIconText
                                  color="var(--text-muted)"
                                  fontWeight={500}
                                  icon={<Timer size={15} />}
                                >
                                  {ex.rest} rest
                                </SmallIconText>
                              </div>

                              {(ex.coaching_note || ex.notes) && (
                                <div
                                  style={{
                                    color: "var(--text-muted)",
                                    fontSize: "0.76rem",
                                    marginTop: "7px",
                                    display: "flex",
                                    alignItems: "flex-start",
                                    gap: "6px",
                                  }}
                                >
                                  <Sparkles
                                    size={14}
                                    style={{
                                      color: "var(--warning)",
                                      flexShrink: 0,
                                      marginTop: 2,
                                    }}
                                  />
                                  <span>{ex.coaching_note || ex.notes}</span>
                                </div>
                              )}
                            </div>

                            <div
                              style={{
                                display: "flex",
                                gap: "8px",
                                alignItems: "center",
                                flexWrap: "wrap",
                              }}
                            >
                              {(ex.youtube_url || ex.youtube) && (
                                <a
                                  href={ex.youtube_url || ex.youtube}
                                  target="_blank"
                                  rel="noreferrer"
                                  style={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: "6px",
                                    background: "rgba(255,0,0,0.12)",
                                    border: "1px solid rgba(255,0,0,0.2)",
                                    borderRadius: "999px",
                                    padding: "9px 13px",
                                    color: "#ff4444",
                                    fontSize: "0.75rem",
                                    fontWeight: 800,
                                  }}
                                >
                                  <Play size={14} fill="#ff4444" />
                                  Watch
                                </a>
                              )}

                              <DoneButton
                                done={done}
                                disabled={savingKey === `workout-${ex.id}`}
                                onClick={() =>
                                  toggleWorkoutDone(wp.days[openDay], ex)
                                }
                              />
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          ))}

        {tab === "diet" &&
          (!dp ? (
            <div
              style={{
                textAlign: "center",
                padding: "80px 40px",
                background: "var(--surface)",
                border: "1px solid var(--border-subtle)",
                borderRadius: "var(--radius-lg)",
              }}
            >
              <Salad
                size={52}
                style={{
                  color: "var(--neon)",
                  marginBottom: "16px",
                }}
              />

              <h3
                style={{
                  fontFamily: "var(--font-display)",
                  fontSize: "1.6rem",
                  fontWeight: 900,
                  marginBottom: "10px",
                }}
              >
                NO DIET PLAN YET
              </h3>

              <p style={{ color: "var(--text-dim)", fontSize: "0.88rem" }}>
                Your coach has not assigned a diet plan yet.
              </p>
            </div>
          ) : (
            <div>
              <div
                style={{
                  background: "var(--surface)",
                  border: "1px solid var(--border-subtle)",
                  borderRadius: "var(--radius-lg)",
                  padding: "24px 28px",
                  marginBottom: "20px",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "flex-start",
                    gap: "16px",
                    flexWrap: "wrap",
                    marginBottom: "14px",
                  }}
                >
                  <div>
                    <div
                      style={{
                        color: "var(--neon)",
                        fontWeight: 800,
                        fontSize: "0.72rem",
                        letterSpacing: "2px",
                        textTransform: "uppercase",
                        marginBottom: "6px",
                      }}
                    >
                      ACTIVE DIET
                    </div>

                    <h2
                      style={{
                        fontFamily: "var(--font-display)",
                        fontWeight: 900,
                        fontSize: "1.65rem",
                        letterSpacing: "1px",
                        marginBottom: "8px",
                      }}
                    >
                      {dp.name}
                    </h2>
                  </div>

                  <div style={{ minWidth: "180px" }}>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        marginBottom: "8px",
                      }}
                    >
                      <span
                        style={{
                          color: "var(--text-muted)",
                          fontSize: "0.75rem",
                        }}
                      >
                        Diet progress
                      </span>

                      <span style={{ color: "var(--neon)", fontWeight: 900 }}>
                        {dietPct}%
                      </span>
                    </div>

                    <ProgressBar pct={dietPct} color="var(--neon)" />
                  </div>
                </div>

                {(dp.calories || dp.protein_g || dp.carbs_g || dp.fat_g) && (
                  <div
                    style={{
                      display: "flex",
                      gap: "12px",
                      flexWrap: "wrap",
                      marginBottom: "16px",
                    }}
                  >
                    {dp.calories && (
                      <SmallIconText
                        color="var(--orange)"
                        icon={<Flame size={15} />}
                      >
                        {dp.calories} kcal
                      </SmallIconText>
                    )}

                    {dp.protein_g && (
                      <SmallIconText
                        color="var(--electric)"
                        icon={<Beef size={15} />}
                      >
                        {dp.protein_g}g protein
                      </SmallIconText>
                    )}

                    {dp.carbs_g && (
                      <SmallIconText
                        color="var(--neon)"
                        icon={<Wheat size={15} />}
                      >
                        {dp.carbs_g}g carbs
                      </SmallIconText>
                    )}

                    {dp.fat_g && (
                      <SmallIconText
                        color="var(--warning)"
                        icon={<Droplet size={15} />}
                      >
                        {dp.fat_g}g fat
                      </SmallIconText>
                    )}
                  </div>
                )}

                {dp.coach_note && (
                  <div
                    style={{
                      background: "rgba(255,255,255,0.025)",
                      border: "1px solid var(--border-subtle)",
                      borderRadius: "12px",
                      padding: "12px 14px",
                    }}
                  >
                    <p
                      style={{
                        color: "var(--text-dim)",
                        fontSize: "0.85rem",
                        lineHeight: 1.7,
                        display: "flex",
                        gap: "7px",
                        alignItems: "flex-start",
                      }}
                    >
                      <MessageCircle size={15} style={{ marginTop: 3, flexShrink: 0 }} />
                      <span>{dp.coach_note}</span>
                    </p>
                  </div>
                )}
              </div>

              {dp.meals && dp.meals.length > 0 && (
                <div>
                  <div
                    style={{
                      display: "flex",
                      gap: "8px",
                      marginBottom: "16px",
                      flexWrap: "wrap",
                    }}
                  >
                    {dp.meals.map((meal, index) => {
                      const doneInMeal = (meal.items || []).filter(item =>
                        mealDoneIds.includes(Number(item.id))
                      ).length;

                      const mealPct = pct(doneInMeal, (meal.items || []).length);

                      return (
                        <button
                          key={meal.id || index}
                          onClick={() => setOpenMeal(index)}
                          style={{
                            padding: "11px 15px",
                            borderRadius: "13px",
                            border:
                              openMeal === index
                                ? "1px solid rgba(57,255,20,0.5)"
                                : "1px solid var(--border-subtle)",
                            cursor: "pointer",
                            background:
                              openMeal === index
                                ? "rgba(57,255,20,0.12)"
                                : "var(--surface)",
                            color:
                              openMeal === index
                                ? "var(--neon)"
                                : "var(--text-dim)",
                            fontWeight: openMeal === index ? 900 : 600,
                            fontSize: "0.82rem",
                            transition: "var(--transition)",
                          }}
                        >
                          <span>
                            {meal.meal_time || meal.time || "--:--"} —{" "}
                            {meal.label || "Meal"}
                          </span>

                          <span style={{ marginLeft: "8px", opacity: 0.75 }}>
                            {mealPct}%
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <div
                    style={{
                      background: "var(--surface)",
                      border: "1px solid var(--border-subtle)",
                      borderRadius: "var(--radius-lg)",
                      padding: "20px",
                    }}
                  >
                    <div
                      style={{
                        marginBottom: "16px",
                        paddingBottom: "14px",
                        borderBottom: "1px solid var(--border-subtle)",
                      }}
                    >
                      <div
                        style={{
                          fontFamily: "var(--font-display)",
                          fontWeight: 900,
                          fontSize: "1.22rem",
                          letterSpacing: "1px",
                        }}
                      >
                        {dp.meals[openMeal]?.label || "Meal"}
                      </div>

                      <div
                        style={{
                          color: "var(--text-muted)",
                          fontSize: "0.78rem",
                          marginTop: "2px",
                        }}
                      >
                        {dp.meals[openMeal]?.items?.length || 0} food items
                      </div>
                    </div>

                    {(dp.meals[openMeal]?.items || []).map((item, index) => {
                      const done = mealDoneIds.includes(Number(item.id));

                      return (
                        <div
                          key={item.id || index}
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            padding: "14px",
                            marginBottom: "10px",
                            borderRadius: "14px",
                            background: done
                              ? "rgba(57,255,20,0.08)"
                              : "rgba(255,255,255,0.025)",
                            border: done
                              ? "1px solid rgba(57,255,20,0.24)"
                              : "1px solid var(--border-subtle)",
                            gap: "14px",
                            flexWrap: "wrap",
                          }}
                        >
                          <div style={{ flex: "1 1 260px" }}>
                            <div
                              style={{
                                fontWeight: 900,
                                fontSize: "0.94rem",
                                color: done ? "var(--neon)" : "var(--text)",
                                display: "flex",
                                alignItems: "center",
                                gap: "6px",
                              }}
                            >
                              {done && <Check size={16} />}
                              {item.food_name || item.name}
                            </div>

                            {item.amount && (
                              <div
                                style={{
                                  fontSize: "0.76rem",
                                  color: "var(--text-muted)",
                                  marginTop: "3px",
                                }}
                              >
                                {item.amount}
                              </div>
                            )}

                            <div
                              style={{
                                display: "flex",
                                gap: "12px",
                                flexWrap: "wrap",
                                marginTop: "7px",
                              }}
                            >
                              {item.calories != null && (
                                <SmallIconText
                                  color="var(--orange)"
                                  fontWeight={500}
                                  icon={<Flame size={14} />}
                                >
                                  {item.calories} kcal
                                </SmallIconText>
                              )}

                              {item.protein_g != null && (
                                <SmallIconText
                                  color="var(--electric)"
                                  fontWeight={500}
                                  icon={<Beef size={14} />}
                                >
                                  {item.protein_g}g P
                                </SmallIconText>
                              )}

                              {item.carbs_g != null && (
                                <SmallIconText
                                  color="var(--neon)"
                                  fontWeight={500}
                                  icon={<Wheat size={14} />}
                                >
                                  {item.carbs_g}g C
                                </SmallIconText>
                              )}

                              {item.fat_g != null && (
                                <SmallIconText
                                  color="var(--warning)"
                                  fontWeight={500}
                                  icon={<Droplet size={14} />}
                                >
                                  {item.fat_g}g F
                                </SmallIconText>
                              )}
                            </div>
                          </div>

                          <DoneButton
                            done={done}
                            disabled={savingKey === `meal-${item.id}`}
                            onClick={() =>
                              toggleMealDone(dp.meals[openMeal], item)
                            }
                          />
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          ))}
      </div>

      <style>{`
        @keyframes spin {
          from {
            transform: rotate(0deg);
          }

          to {
            transform: rotate(360deg);
          }
        }
      `}</style>
    </DashLayout>
  );
}