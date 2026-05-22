const express = require("express");
const router = express.Router();
const db = require("../db");
const {
  authenticate,
  requireClient,
  requireCoach,
} = require("../middleware/auth");

function todayString() {
  return new Date().toISOString().slice(0, 10);
}

function cleanDate(value) {
  if (!value) return todayString();
  return String(value).slice(0, 10);
}

function addDays(dateString, days) {
  const d = new Date(`${dateString}T00:00:00.000Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

function diffDaysInclusive(startDate, endDate) {
  const start = new Date(`${startDate}T00:00:00.000Z`);
  const end = new Date(`${endDate}T00:00:00.000Z`);
  const diff = Math.floor((end - start) / (1000 * 60 * 60 * 24));
  return Math.max(1, diff + 1);
}

function maxDate(a, b) {
  return a > b ? a : b;
}

function minDate(a, b) {
  return a < b ? a : b;
}

function levelRule(currentLevel) {
  if (currentLevel === "beginner") {
    return {
      currentLevel: "beginner",
      nextLevel: "intermediate",
      requiredProgress: 70,
      minimumDoneItems: 2,
    };
  }

  if (currentLevel === "intermediate") {
    return {
      currentLevel: "intermediate",
      nextLevel: "advanced",
      requiredProgress: 85,
      minimumDoneItems: 7,
    };
  }

  return {
    currentLevel: "advanced",
    nextLevel: null,
    requiredProgress: null,
    minimumDoneItems: null,
  };
}

async function ensureCoachCanAccessClient(coachId, clientId) {
  const [rows] = await db.query(
    `SELECT id
     FROM coach_client_assignments
     WHERE coach_id=? AND client_id=?
     LIMIT 1`,
    [coachId, clientId],
  );

  return rows.length > 0;
}

async function getLatestPlansForClient(clientId, coachId) {
  const [workoutPlans] = await db.query(
    `SELECT id, created_at
     FROM workout_plans
     WHERE client_id=? AND coach_id=?
     ORDER BY created_at DESC
     LIMIT 1`,
    [clientId, coachId],
  );

  const [dietPlans] = await db.query(
    `SELECT id, created_at
     FROM diet_plans
     WHERE client_id=? AND coach_id=?
     ORDER BY created_at DESC
     LIMIT 1`,
    [clientId, coachId],
  );

  return {
    workoutPlan: workoutPlans[0] || null,
    dietPlan: dietPlans[0] || null,
  };
}

async function calculateLevelProgress(clientId, coachId) {
  const [[profileRow]] = await db.query(
    `SELECT 
       u.id AS client_id,
       u.first_name,
       u.last_name,
       cp.level
     FROM users u
     JOIN client_profiles cp ON cp.user_id = u.id
     WHERE u.id=? AND u.role='client'
     LIMIT 1`,
    [clientId],
  );

  if (!profileRow) {
    return null;
  }

  const currentLevel = profileRow.level || "beginner";
  const rule = levelRule(currentLevel);

  const { workoutPlan, dietPlan } = await getLatestPlansForClient(
    clientId,
    coachId,
  );

  let workoutTotalPerDay = 0;
  let dietTotalPerDay = 0;
  let workoutDone = 0;
  let dietDone = 0;

  const today = todayString();
  const thirtyDaysAgo = addDays(today, -29);

  let firstPlanDate = today;

  if (workoutPlan?.created_at) {
    firstPlanDate = minDate(
      firstPlanDate,
      String(workoutPlan.created_at).slice(0, 10),
    );
  }

  if (dietPlan?.created_at) {
    firstPlanDate = minDate(
      firstPlanDate,
      String(dietPlan.created_at).slice(0, 10),
    );
  }

  const startDate = maxDate(thirtyDaysAgo, firstPlanDate);
  const endDate = today;
  const daysCount = diffDaysInclusive(startDate, endDate);

  if (workoutPlan?.id) {
    const [[totalRow]] = await db.query(
      `SELECT COUNT(*) AS total
       FROM workout_day_exercises wde
       JOIN workout_days wd ON wd.id = wde.workout_day_id
       WHERE wd.workout_plan_id=?`,
      [workoutPlan.id],
    );

    const [[doneRow]] = await db.query(
      `SELECT COUNT(*) AS done
       FROM client_workout_exercise_completions
       WHERE client_id=?
         AND workout_plan_id=?
         AND completed_on BETWEEN ? AND ?`,
      [clientId, workoutPlan.id, startDate, endDate],
    );

    workoutTotalPerDay = Number(totalRow.total || 0);
    workoutDone = Number(doneRow.done || 0);
  }

  if (dietPlan?.id) {
    const [[totalRow]] = await db.query(
      `SELECT COUNT(*) AS total
       FROM meal_food_items mfi
       JOIN meals m ON m.id = mfi.meal_id
       WHERE m.diet_plan_id=?`,
      [dietPlan.id],
    );

    const [[doneRow]] = await db.query(
      `SELECT COUNT(*) AS done
       FROM client_meal_item_completions
       WHERE client_id=?
         AND diet_plan_id=?
         AND completed_on BETWEEN ? AND ?`,
      [clientId, dietPlan.id, startDate, endDate],
    );

    dietTotalPerDay = Number(totalRow.total || 0);
    dietDone = Number(doneRow.done || 0);
  }

  const totalPerDay = workoutTotalPerDay + dietTotalPerDay;
  const totalPossibleItems = totalPerDay * daysCount;
  const doneItems = workoutDone + dietDone;

  const progress30Days = totalPossibleItems
    ? Math.round((doneItems / totalPossibleItems) * 100)
    : 0;

  const readyToUpgrade = Boolean(
    rule.nextLevel &&
    progress30Days >= rule.requiredProgress &&
    doneItems >= rule.minimumDoneItems,
  );

  return {
    clientId: Number(clientId),
    clientName: `${profileRow.first_name} ${profileRow.last_name}`,
    currentLevel,
    nextLevel: rule.nextLevel,
    requiredProgress: rule.requiredProgress,
    minimumDoneItems: rule.minimumDoneItems,
    readyToUpgrade,
    progress30Days,
    startDate,
    endDate,
    daysCount,
    workoutPlanId: workoutPlan?.id || null,
    dietPlanId: dietPlan?.id || null,
    workoutDone,
    workoutTotalPerDay,
    dietDone,
    dietTotalPerDay,
    doneItems,
    totalPossibleItems,
  };
}

// GET /api/plan-completions/mine?date=YYYY-MM-DD
// Returns all workout exercises and meal items the logged-in client finished today.
router.get("/mine", authenticate, requireClient, async (req, res) => {
  try {
    const date = cleanDate(req.query.date);

    const [workoutRows] = await db.query(
      `SELECT workout_day_exercise_id
       FROM client_workout_exercise_completions
       WHERE client_id=? AND completed_on=?`,
      [req.user.id, date],
    );

    const [mealRows] = await db.query(
      `SELECT meal_food_item_id
       FROM client_meal_item_completions
       WHERE client_id=? AND completed_on=?`,
      [req.user.id, date],
    );

    res.json({
      date,
      workoutCompletedIds: workoutRows.map((row) =>
        Number(row.workout_day_exercise_id),
      ),
      mealCompletedIds: mealRows.map((row) => Number(row.meal_food_item_id)),
    });
  } catch (err) {
    console.error("Failed to load plan completions:", err);
    res.status(500).json({ error: "Server error" });
  }
});

// POST /api/plan-completions/workout/toggle
router.post(
  "/workout/toggle",
  authenticate,
  requireClient,
  async (req, res) => {
    try {
      const { workoutPlanId, workoutDayId, workoutDayExerciseId, done, date } =
        req.body;
      const completedOn = cleanDate(date);

      if (!workoutPlanId || !workoutDayId || !workoutDayExerciseId) {
        return res
          .status(400)
          .json({ error: "Missing workout completion data." });
      }

      const [rows] = await db.query(
        `SELECT wde.id
       FROM workout_day_exercises wde
       JOIN workout_days wd ON wd.id = wde.workout_day_id
       JOIN workout_plans wp ON wp.id = wd.workout_plan_id
       WHERE wde.id=? AND wd.id=? AND wp.id=? AND wp.client_id=?`,
        [workoutDayExerciseId, workoutDayId, workoutPlanId, req.user.id],
      );

      if (!rows.length) {
        return res
          .status(404)
          .json({ error: "Exercise not found for this client." });
      }

      if (done) {
        await db.query(
          `INSERT INTO client_workout_exercise_completions
         (client_id, workout_plan_id, workout_day_id, workout_day_exercise_id, completed_on)
         VALUES (?,?,?,?,?)
         ON DUPLICATE KEY UPDATE completed_at=CURRENT_TIMESTAMP`,
          [
            req.user.id,
            workoutPlanId,
            workoutDayId,
            workoutDayExerciseId,
            completedOn,
          ],
        );
      } else {
        await db.query(
          `DELETE FROM client_workout_exercise_completions
         WHERE client_id=? AND workout_day_exercise_id=? AND completed_on=?`,
          [req.user.id, workoutDayExerciseId, completedOn],
        );
      }

      res.json({ success: true, done: !!done, date: completedOn });
    } catch (err) {
      console.error("Failed to update workout completion:", err);
      res.status(500).json({ error: "Server error" });
    }
  },
);

// POST /api/plan-completions/meal/toggle
router.post("/meal/toggle", authenticate, requireClient, async (req, res) => {
  try {
    const { dietPlanId, mealId, mealFoodItemId, done, date } = req.body;
    const completedOn = cleanDate(date);

    if (!dietPlanId || !mealId || !mealFoodItemId) {
      return res.status(400).json({ error: "Missing meal completion data." });
    }

    const [rows] = await db.query(
      `SELECT mfi.id
       FROM meal_food_items mfi
       JOIN meals m ON m.id = mfi.meal_id
       JOIN diet_plans dp ON dp.id = m.diet_plan_id
       WHERE mfi.id=? AND m.id=? AND dp.id=? AND dp.client_id=?`,
      [mealFoodItemId, mealId, dietPlanId, req.user.id],
    );

    if (!rows.length) {
      return res
        .status(404)
        .json({ error: "Meal item not found for this client." });
    }

    if (done) {
      await db.query(
        `INSERT INTO client_meal_item_completions
         (client_id, diet_plan_id, meal_id, meal_food_item_id, completed_on)
         VALUES (?,?,?,?,?)
         ON DUPLICATE KEY UPDATE completed_at=CURRENT_TIMESTAMP`,
        [req.user.id, dietPlanId, mealId, mealFoodItemId, completedOn],
      );
    } else {
      await db.query(
        `DELETE FROM client_meal_item_completions
         WHERE client_id=? AND meal_food_item_id=? AND completed_on=?`,
        [req.user.id, mealFoodItemId, completedOn],
      );
    }

    res.json({ success: true, done: !!done, date: completedOn });
  } catch (err) {
    console.error("Failed to update meal completion:", err);
    res.status(500).json({ error: "Server error" });
  }
});

// GET /api/plan-completions/coach-summary?date=YYYY-MM-DD
// Coach dashboard: returns today's real progress for every active client.
// Also includes simple level-up readiness info.
router.get("/coach-summary", authenticate, requireCoach, async (req, res) => {
  try {
    const date = cleanDate(req.query.date);

    const [clients] = await db.query(
      `SELECT DISTINCT u.id
       FROM users u
       JOIN coach_client_assignments cca ON cca.client_id = u.id
       WHERE u.role='client'
         AND u.status='active'
         AND cca.coach_id=?
       ORDER BY u.created_at DESC`,
      [req.user.id],
    );

    const summaries = [];

    for (const client of clients) {
      const clientId = client.id;

      const [workoutPlans] = await db.query(
        `SELECT id
         FROM workout_plans
         WHERE client_id=? AND coach_id=?
         ORDER BY created_at DESC
         LIMIT 1`,
        [clientId, req.user.id],
      );

      const [dietPlans] = await db.query(
        `SELECT id
         FROM diet_plans
         WHERE client_id=? AND coach_id=?
         ORDER BY created_at DESC
         LIMIT 1`,
        [clientId, req.user.id],
      );

      let workoutPlanId = workoutPlans[0]?.id || null;
      let dietPlanId = dietPlans[0]?.id || null;
      let workoutTotal = 0;
      let workoutDone = 0;
      let dietTotal = 0;
      let dietDone = 0;

      if (workoutPlanId) {
        const [[totalRow]] = await db.query(
          `SELECT COUNT(*) AS total
           FROM workout_day_exercises wde
           JOIN workout_days wd ON wd.id = wde.workout_day_id
           WHERE wd.workout_plan_id=?`,
          [workoutPlanId],
        );

        const [[doneRow]] = await db.query(
          `SELECT COUNT(DISTINCT c.workout_day_exercise_id) AS done
           FROM client_workout_exercise_completions c
           JOIN workout_day_exercises wde ON wde.id = c.workout_day_exercise_id
           JOIN workout_days wd ON wd.id = wde.workout_day_id
           WHERE c.client_id=?
             AND c.workout_plan_id=?
             AND wd.workout_plan_id=?
             AND c.completed_on=?`,
          [clientId, workoutPlanId, workoutPlanId, date],
        );

        workoutTotal = Number(totalRow.total || 0);
        workoutDone = Number(doneRow.done || 0);
      }

      if (dietPlanId) {
        const [[totalRow]] = await db.query(
          `SELECT COUNT(*) AS total
           FROM meal_food_items mfi
           JOIN meals m ON m.id = mfi.meal_id
           WHERE m.diet_plan_id=?`,
          [dietPlanId],
        );

        const [[doneRow]] = await db.query(
          `SELECT COUNT(DISTINCT c.meal_food_item_id) AS done
           FROM client_meal_item_completions c
           JOIN meal_food_items mfi ON mfi.id = c.meal_food_item_id
           JOIN meals m ON m.id = mfi.meal_id
           WHERE c.client_id=?
             AND c.diet_plan_id=?
             AND m.diet_plan_id=?
             AND c.completed_on=?`,
          [clientId, dietPlanId, dietPlanId, date],
        );

        dietTotal = Number(totalRow.total || 0);
        dietDone = Number(doneRow.done || 0);
      }

      const totalItems = workoutTotal + dietTotal;
      const doneItems = workoutDone + dietDone;
      const workoutProgress = workoutTotal
        ? Math.round((workoutDone / workoutTotal) * 100)
        : 0;
      const dietProgress = dietTotal
        ? Math.round((dietDone / dietTotal) * 100)
        : 0;
      const progress = totalItems
        ? Math.round((doneItems / totalItems) * 100)
        : 0;

      const levelSummary = await calculateLevelProgress(clientId, req.user.id);

      summaries.push({
        clientId,
        date,
        workoutPlanId,
        dietPlanId,
        workoutDone,
        workoutTotal,
        dietDone,
        dietTotal,
        doneItems,
        totalItems,
        workoutProgress,
        dietProgress,
        progress,

        currentLevel: levelSummary?.currentLevel || "beginner",
        nextLevel: levelSummary?.nextLevel || null,
        progress30Days: levelSummary?.progress30Days || 0,
        readyToUpgrade: levelSummary?.readyToUpgrade || false,
        requiredProgress: levelSummary?.requiredProgress || null,
        minimumDoneItems: levelSummary?.minimumDoneItems || null,
      });
    }

    res.json(summaries);
  } catch (err) {
    console.error("Failed to load coach completion summary:", err);
    res.status(500).json({ error: "Server error" });
  }
});

// GET /api/plan-completions/level-summary/:clientId
// Coach checks if a client is ready to move to the next level.
router.get(
  "/level-summary/:clientId",
  authenticate,
  requireCoach,
  async (req, res) => {
    try {
      const clientId = Number(req.params.clientId);

      if (!clientId) {
        return res.status(400).json({ error: "Invalid client id." });
      }

      const allowed = await ensureCoachCanAccessClient(req.user.id, clientId);

      if (!allowed) {
        return res
          .status(403)
          .json({ error: "This client is not assigned to you." });
      }

      const summary = await calculateLevelProgress(clientId, req.user.id);

      if (!summary) {
        return res.status(404).json({ error: "Client profile not found." });
      }

      res.json(summary);
    } catch (err) {
      console.error("Failed to load level summary:", err);
      res.status(500).json({ error: "Server error" });
    }
  },
);

// PUT /api/plan-completions/level-summary/:clientId/upgrade
// Coach upgrades client level if the client is ready.
router.put(
  "/level-summary/:clientId/upgrade",
  authenticate,
  requireCoach,
  async (req, res) => {
    try {
      const clientId = Number(req.params.clientId);

      if (!clientId) {
        return res.status(400).json({ error: "Invalid client id." });
      }

      const allowed = await ensureCoachCanAccessClient(req.user.id, clientId);

      if (!allowed) {
        return res
          .status(403)
          .json({ error: "This client is not assigned to you." });
      }

      const summary = await calculateLevelProgress(clientId, req.user.id);

      if (!summary) {
        return res.status(404).json({ error: "Client profile not found." });
      }

      if (!summary.nextLevel) {
        return res.status(400).json({ error: "Client is already advanced." });
      }

      if (!summary.readyToUpgrade) {
        return res.status(400).json({
          error: `Client is not ready yet. Required ${summary.requiredProgress}% progress and at least ${summary.minimumDoneItems} completed items.`,
          summary,
        });
      }

      await db.query(
        `UPDATE client_profiles
       SET level=?
       WHERE user_id=?`,
        [summary.nextLevel, clientId],
      );

      res.json({
        success: true,
        clientId,
        oldLevel: summary.currentLevel,
        newLevel: summary.nextLevel,
        summary: {
          ...summary,
          currentLevel: summary.nextLevel,
          nextLevel: levelRule(summary.nextLevel).nextLevel,
        },
      });
    } catch (err) {
      console.error("Failed to upgrade client level:", err);
      res.status(500).json({ error: "Server error" });
    }
  },
);

module.exports = router;
