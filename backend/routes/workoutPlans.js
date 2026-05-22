const express = require('express');
const router = express.Router();
const db = require('../db');
const { authenticate, requireCoach, requireClient } = require('../middleware/auth');

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

const cleanText = (value) => {
  if (value === undefined || value === null) return null;
  const text = String(value).trim();
  return text || null;
};

const toNumberOrNull = (value) => {
  if (value === undefined || value === null || value === '') return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
};

function validateDates(startDate, endDate) {
  if (!startDate || !endDate) return 'Start date and end date are required.';

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const start = new Date(startDate);
  const end = new Date(endDate);
  start.setHours(0, 0, 0, 0);
  end.setHours(0, 0, 0, 0);

  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return 'Invalid date.';
  if (start < today) return 'Start date cannot be in the past.';

  const diffDays = Math.round((end - start) / (1000 * 60 * 60 * 24));
  if (diffDays !== 30) return 'Plan duration must be exactly 30 days.';

  return null;
}

async function coachOwnsClient(coachId, clientId) {
  const [rows] = await db.query(
    'SELECT id FROM coach_client_assignments WHERE coach_id = ? AND client_id = ? LIMIT 1',
    [coachId, clientId]
  );
  return rows.length > 0;
}

async function buildWorkoutPlans(plans) {
  for (const plan of plans) {
    const [days] = await db.query('SELECT * FROM workout_days WHERE workout_plan_id = ? ORDER BY sort_order ASC', [plan.id]);

    for (const day of days) {
      const [exercises] = await db.query(
        `SELECT wde.*, e.muscle_group, e.equipment, e.level
         FROM workout_day_exercises wde
         LEFT JOIN exercises e ON e.id = wde.exercise_id
         WHERE wde.workout_day_id = ?
         ORDER BY wde.sort_order ASC`,
        [day.id]
      );
      day.exercises = exercises;
    }

    plan.days = days;
  }

  return plans;
}

// GET /api/workout-plans/client/:clientId
router.get('/client/:clientId', authenticate, requireCoach, async (req, res) => {
  try {
    const clientId = Number(req.params.clientId);
    if (!(await coachOwnsClient(req.user.id, clientId))) return res.status(403).json({ error: 'This client is not assigned to you.' });

    const [plans] = await db.query(
      'SELECT * FROM workout_plans WHERE client_id = ? AND coach_id = ? ORDER BY created_at DESC',
      [clientId, req.user.id]
    );
    res.json(await buildWorkoutPlans(plans));
  } catch (err) {
    console.error('GET /workout-plans/client error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/workout-plans/mine
router.get('/mine', authenticate, requireClient, async (req, res) => {
  try {
    const [plans] = await db.query(
      'SELECT * FROM workout_plans WHERE client_id = ? ORDER BY created_at DESC',
      [req.user.id]
    );
    res.json(await buildWorkoutPlans(plans));
  } catch (err) {
    console.error('GET /workout-plans/mine error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/workout-plans
router.post('/', authenticate, requireCoach, async (req, res) => {
  const conn = await db.getConnection();

  try {
    const { clientId, name, startDate, endDate, coachNote, days = [] } = req.body;
    const numericClientId = Number(clientId);

    if (!numericClientId) return res.status(400).json({ error: 'Client is required.' });
    if (!(await coachOwnsClient(req.user.id, numericClientId))) return res.status(403).json({ error: 'This client is not assigned to you.' });

    const dateError = validateDates(startDate, endDate);
    if (dateError) return res.status(400).json({ error: dateError });

    if (!cleanText(name)) return res.status(400).json({ error: 'Plan name is required.' });
    if (!Array.isArray(days) || days.length === 0) return res.status(400).json({ error: 'At least one workout day is required.' });

    await conn.beginTransaction();

    const [result] = await conn.query(
      'INSERT INTO workout_plans (client_id, coach_id, name, start_date, end_date, coach_note) VALUES (?, ?, ?, ?, ?, ?)',
      [numericClientId, req.user.id, cleanText(name), startDate, endDate, cleanText(coachNote)]
    );

    const planId = result.insertId;

    for (let i = 0; i < days.length; i++) {
      const day = days[i] || {};
      if (!DAYS.includes(day.day)) throw new Error('INVALID_DAY');

      const [dayResult] = await conn.query(
        'INSERT INTO workout_days (workout_plan_id, day_of_week, label, sort_order) VALUES (?, ?, ?, ?)',
        [planId, day.day, cleanText(day.label), i + 1]
      );

      const dayId = dayResult.insertId;
      const exercises = Array.isArray(day.exercises) ? day.exercises : [];

      for (let j = 0; j < exercises.length; j++) {
        const item = exercises[j] || {};
        const exerciseId = toNumberOrNull(item.exerciseId ?? item.exercise_id);
        let exerciseName = cleanText(item.name ?? item.exerciseName ?? item.exercise_name);
        let youtube = cleanText(item.youtube ?? item.youtubeUrl ?? item.youtube_url);
        let notes = cleanText(item.notes ?? item.coachingNote ?? item.coaching_note);

        if (exerciseId) {
          const [exerciseRows] = await conn.query('SELECT * FROM exercises WHERE id = ? AND coach_id = ? LIMIT 1', [exerciseId, req.user.id]);
          if (exerciseRows.length === 0) throw new Error('INVALID_EXERCISE_ID');
          const exercise = exerciseRows[0];
          exerciseName = exercise.name;
          youtube = youtube || exercise.youtube_url;
          notes = notes || exercise.notes;
        }

        if (!exerciseName) throw new Error('EXERCISE_NAME_REQUIRED');

        await conn.query(
          `INSERT INTO workout_day_exercises
           (workout_day_id, exercise_id, exercise_name, sets, reps, rest, youtube_url, coaching_note, sort_order)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            dayId,
            exerciseId,
            exerciseName,
            toNumberOrNull(item.sets) || 3,
            cleanText(item.reps) || '10',
            cleanText(item.rest) || '60s',
            youtube,
            notes,
            j + 1,
          ]
        );
      }
    }

    await conn.commit();
    res.status(201).json({ id: planId, success: true });
  } catch (err) {
    await conn.rollback();
    if (err.message === 'INVALID_DAY') return res.status(400).json({ error: 'Invalid workout day.' });
    if (err.message === 'INVALID_EXERCISE_ID') return res.status(400).json({ error: 'Selected exercise does not belong to this coach.' });
    if (err.message === 'EXERCISE_NAME_REQUIRED') return res.status(400).json({ error: 'Exercise name is required.' });
    console.error('POST /workout-plans error:', err);
    res.status(500).json({ error: 'Server error' });
  } finally {
    conn.release();
  }
});


// PUT /api/workout-plans/:id
router.put('/:id', authenticate, requireCoach, async (req, res) => {
  const conn = await db.getConnection();

  try {
    const planId = Number(req.params.id);
    const { name, startDate, endDate, coachNote, days } = req.body;

    const [existing] = await conn.query('SELECT * FROM workout_plans WHERE id = ? AND coach_id = ? LIMIT 1', [planId, req.user.id]);
    if (existing.length === 0) return res.status(404).json({ error: 'Workout plan not found.' });

    const dateError = validateDates(startDate, endDate);
    if (dateError) return res.status(400).json({ error: dateError });
    if (!cleanText(name)) return res.status(400).json({ error: 'Plan name is required.' });

    await conn.beginTransaction();

    await conn.query(
      'UPDATE workout_plans SET name = ?, start_date = ?, end_date = ?, coach_note = ? WHERE id = ? AND coach_id = ?',
      [cleanText(name), startDate, endDate, cleanText(coachNote), planId, req.user.id]
    );

    if (Array.isArray(days)) {
      await conn.query('DELETE FROM workout_days WHERE workout_plan_id = ?', [planId]);

      for (let i = 0; i < days.length; i++) {
        const day = days[i] || {};
        if (!DAYS.includes(day.day)) throw new Error('INVALID_DAY');

        const [dayResult] = await conn.query(
          'INSERT INTO workout_days (workout_plan_id, day_of_week, label, sort_order) VALUES (?, ?, ?, ?)',
          [planId, day.day, cleanText(day.label), i + 1]
        );

        const dayId = dayResult.insertId;
        const exercises = Array.isArray(day.exercises) ? day.exercises : [];

        for (let j = 0; j < exercises.length; j++) {
          const item = exercises[j] || {};
          const exerciseId = toNumberOrNull(item.exerciseId ?? item.exercise_id);
          let exerciseName = cleanText(item.name ?? item.exerciseName ?? item.exercise_name);
          let youtube = cleanText(item.youtube ?? item.youtubeUrl ?? item.youtube_url);
          let notes = cleanText(item.notes ?? item.coachingNote ?? item.coaching_note);

          if (exerciseId) {
            const [exerciseRows] = await conn.query('SELECT * FROM exercises WHERE id = ? AND coach_id = ? LIMIT 1', [exerciseId, req.user.id]);
            if (exerciseRows.length === 0) throw new Error('INVALID_EXERCISE_ID');
            const exercise = exerciseRows[0];
            exerciseName = exercise.name;
            youtube = youtube || exercise.youtube_url;
            notes = notes || exercise.notes;
          }

          if (!exerciseName) throw new Error('EXERCISE_NAME_REQUIRED');

          await conn.query(
            `INSERT INTO workout_day_exercises
             (workout_day_id, exercise_id, exercise_name, sets, reps, rest, youtube_url, coaching_note, sort_order)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [dayId, exerciseId, exerciseName, toNumberOrNull(item.sets) || 3, cleanText(item.reps) || '10', cleanText(item.rest) || '60s', youtube, notes, j + 1]
          );
        }
      }
    }

    await conn.commit();
    res.json({ success: true });
  } catch (err) {
    await conn.rollback();
    if (err.message === 'INVALID_DAY') return res.status(400).json({ error: 'Invalid workout day.' });
    if (err.message === 'INVALID_EXERCISE_ID') return res.status(400).json({ error: 'Selected exercise does not belong to this coach.' });
    if (err.message === 'EXERCISE_NAME_REQUIRED') return res.status(400).json({ error: 'Exercise name is required.' });
    console.error('PUT /workout-plans error:', err);
    res.status(500).json({ error: 'Server error' });
  } finally {
    conn.release();
  }
});

// DELETE /api/workout-plans/:id
router.delete('/:id', authenticate, requireCoach, async (req, res) => {
  try {
    const [result] = await db.query('DELETE FROM workout_plans WHERE id = ? AND coach_id = ?', [req.params.id, req.user.id]);
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Workout plan not found.' });
    res.json({ success: true });
  } catch (err) {
    console.error('DELETE /workout-plans error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
