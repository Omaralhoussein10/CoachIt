const express = require('express');
const router = express.Router();
const db = require('../db');
const { authenticate, requireCoach, requireClient } = require('../middleware/auth');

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

async function buildDietPlans(plans) {
  for (const plan of plans) {
    const [meals] = await db.query('SELECT * FROM meals WHERE diet_plan_id = ? ORDER BY sort_order ASC', [plan.id]);

    for (const meal of meals) {
      const [items] = await db.query(
        `SELECT mfi.*, f.category, f.serving_size AS library_serving_size
         FROM meal_food_items mfi
         LEFT JOIN foods f ON f.id = mfi.food_id
         WHERE mfi.meal_id = ?
         ORDER BY mfi.sort_order ASC`,
        [meal.id]
      );
      meal.items = items;
    }

    plan.meals = meals;
  }

  return plans;
}

// GET /api/diet-plans/client/:clientId
router.get('/client/:clientId', authenticate, requireCoach, async (req, res) => {
  try {
    const clientId = Number(req.params.clientId);
    if (!(await coachOwnsClient(req.user.id, clientId))) return res.status(403).json({ error: 'This client is not assigned to you.' });

    const [plans] = await db.query(
      'SELECT * FROM diet_plans WHERE client_id = ? AND coach_id = ? ORDER BY created_at DESC',
      [clientId, req.user.id]
    );

    res.json(await buildDietPlans(plans));
  } catch (err) {
    console.error('GET /diet-plans/client error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/diet-plans/mine
router.get('/mine', authenticate, requireClient, async (req, res) => {
  try {
    const [plans] = await db.query(
      'SELECT * FROM diet_plans WHERE client_id = ? ORDER BY created_at DESC',
      [req.user.id]
    );
    res.json(await buildDietPlans(plans));
  } catch (err) {
    console.error('GET /diet-plans/mine error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/diet-plans
router.post('/', authenticate, requireCoach, async (req, res) => {
  const conn = await db.getConnection();

  try {
    const { clientId, name, startDate, endDate, calories, proteinG, carbsG, fatG, coachNote, meals = [] } = req.body;
    const numericClientId = Number(clientId);

    if (!numericClientId) return res.status(400).json({ error: 'Client is required.' });
    if (!(await coachOwnsClient(req.user.id, numericClientId))) return res.status(403).json({ error: 'This client is not assigned to you.' });

    const dateError = validateDates(startDate, endDate);
    if (dateError) return res.status(400).json({ error: dateError });

    if (!cleanText(name)) return res.status(400).json({ error: 'Plan name is required.' });
    if (!Array.isArray(meals) || meals.length === 0) return res.status(400).json({ error: 'At least one meal is required.' });

    await conn.beginTransaction();

    const [result] = await conn.query(
      `INSERT INTO diet_plans (client_id, coach_id, name, start_date, end_date, calories, protein_g, carbs_g, fat_g, coach_note)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [numericClientId, req.user.id, cleanText(name), startDate, endDate, toNumberOrNull(calories), toNumberOrNull(proteinG), toNumberOrNull(carbsG), toNumberOrNull(fatG), cleanText(coachNote)]
    );

    const planId = result.insertId;

    for (let i = 0; i < meals.length; i++) {
      const meal = meals[i] || {};
      const label = cleanText(meal.label) || `Meal ${i + 1}`;

      const [mealResult] = await conn.query(
        'INSERT INTO meals (diet_plan_id, label, meal_time, sort_order) VALUES (?, ?, ?, ?)',
        [planId, label, cleanText(meal.time), i + 1]
      );

      const mealId = mealResult.insertId;
      const items = Array.isArray(meal.items) ? meal.items : [];

      for (let j = 0; j < items.length; j++) {
        const item = items[j] || {};
        const foodId = toNumberOrNull(item.foodId ?? item.food_id);
        let foodName = cleanText(item.name ?? item.foodName ?? item.food_name);
        let amount = cleanText(item.amount);
        let itemCalories = toNumberOrNull(item.calories);
        let protein = toNumberOrNull(item.protein ?? item.proteinG ?? item.protein_g);
        let carbs = toNumberOrNull(item.carbs ?? item.carbsG ?? item.carbs_g);
        let fat = toNumberOrNull(item.fat ?? item.fatG ?? item.fat_g);

        if (foodId) {
          const [foodRows] = await conn.query('SELECT * FROM foods WHERE id = ? AND coach_id = ? LIMIT 1', [foodId, req.user.id]);
          if (foodRows.length === 0) throw new Error('INVALID_FOOD_ID');
          const food = foodRows[0];
          foodName = food.name;
          amount = amount || food.serving_size;
          itemCalories = itemCalories ?? food.calories;
          protein = protein ?? food.protein_g;
          carbs = carbs ?? food.carbs_g;
          fat = fat ?? food.fat_g;
        }

        if (!foodName) throw new Error('FOOD_NAME_REQUIRED');

        await conn.query(
          `INSERT INTO meal_food_items (meal_id, food_id, food_name, amount, calories, protein_g, carbs_g, fat_g, sort_order)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [mealId, foodId, foodName, amount, itemCalories, protein, carbs, fat, j + 1]
        );
      }
    }

    await conn.commit();
    res.status(201).json({ id: planId, success: true });
  } catch (err) {
    await conn.rollback();
    if (err.message === 'INVALID_FOOD_ID') return res.status(400).json({ error: 'Selected food does not belong to this coach.' });
    if (err.message === 'FOOD_NAME_REQUIRED') return res.status(400).json({ error: 'Food name is required.' });
    console.error('POST /diet-plans error:', err);
    res.status(500).json({ error: 'Server error' });
  } finally {
    conn.release();
  }
});


// PUT /api/diet-plans/:id
router.put('/:id', authenticate, requireCoach, async (req, res) => {
  const conn = await db.getConnection();

  try {
    const planId = Number(req.params.id);
    const { name, startDate, endDate, calories, proteinG, carbsG, fatG, coachNote, meals } = req.body;

    const [existing] = await conn.query('SELECT * FROM diet_plans WHERE id = ? AND coach_id = ? LIMIT 1', [planId, req.user.id]);
    if (existing.length === 0) return res.status(404).json({ error: 'Diet plan not found.' });

    const dateError = validateDates(startDate, endDate);
    if (dateError) return res.status(400).json({ error: dateError });
    if (!cleanText(name)) return res.status(400).json({ error: 'Plan name is required.' });

    await conn.beginTransaction();

    await conn.query(
      `UPDATE diet_plans
       SET name = ?, start_date = ?, end_date = ?, calories = ?, protein_g = ?, carbs_g = ?, fat_g = ?, coach_note = ?
       WHERE id = ? AND coach_id = ?`,
      [cleanText(name), startDate, endDate, toNumberOrNull(calories), toNumberOrNull(proteinG), toNumberOrNull(carbsG), toNumberOrNull(fatG), cleanText(coachNote), planId, req.user.id]
    );

    if (Array.isArray(meals)) {
      await conn.query('DELETE FROM meals WHERE diet_plan_id = ?', [planId]);

      for (let i = 0; i < meals.length; i++) {
        const meal = meals[i] || {};
        const label = cleanText(meal.label) || `Meal ${i + 1}`;

        const [mealResult] = await conn.query(
          'INSERT INTO meals (diet_plan_id, label, meal_time, sort_order) VALUES (?, ?, ?, ?)',
          [planId, label, cleanText(meal.time), i + 1]
        );

        const mealId = mealResult.insertId;
        const items = Array.isArray(meal.items) ? meal.items : [];

        for (let j = 0; j < items.length; j++) {
          const item = items[j] || {};
          const foodId = toNumberOrNull(item.foodId ?? item.food_id);
          let foodName = cleanText(item.name ?? item.foodName ?? item.food_name);
          let amount = cleanText(item.amount);
          let itemCalories = toNumberOrNull(item.calories);
          let protein = toNumberOrNull(item.protein ?? item.proteinG ?? item.protein_g);
          let carbs = toNumberOrNull(item.carbs ?? item.carbsG ?? item.carbs_g);
          let fat = toNumberOrNull(item.fat ?? item.fatG ?? item.fat_g);

          if (foodId) {
            const [foodRows] = await conn.query('SELECT * FROM foods WHERE id = ? AND coach_id = ? LIMIT 1', [foodId, req.user.id]);
            if (foodRows.length === 0) throw new Error('INVALID_FOOD_ID');
            const food = foodRows[0];
            foodName = food.name;
            amount = amount || food.serving_size;
            itemCalories = itemCalories ?? food.calories;
            protein = protein ?? food.protein_g;
            carbs = carbs ?? food.carbs_g;
            fat = fat ?? food.fat_g;
          }

          if (!foodName) throw new Error('FOOD_NAME_REQUIRED');

          await conn.query(
            `INSERT INTO meal_food_items (meal_id, food_id, food_name, amount, calories, protein_g, carbs_g, fat_g, sort_order)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [mealId, foodId, foodName, amount, itemCalories, protein, carbs, fat, j + 1]
          );
        }
      }
    }

    await conn.commit();
    res.json({ success: true });
  } catch (err) {
    await conn.rollback();
    if (err.message === 'INVALID_FOOD_ID') return res.status(400).json({ error: 'Selected food does not belong to this coach.' });
    if (err.message === 'FOOD_NAME_REQUIRED') return res.status(400).json({ error: 'Food name is required.' });
    console.error('PUT /diet-plans error:', err);
    res.status(500).json({ error: 'Server error' });
  } finally {
    conn.release();
  }
});

// DELETE /api/diet-plans/:id
router.delete('/:id', authenticate, requireCoach, async (req, res) => {
  try {
    const [result] = await db.query('DELETE FROM diet_plans WHERE id = ? AND coach_id = ?', [req.params.id, req.user.id]);
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Diet plan not found.' });
    res.json({ success: true });
  } catch (err) {
    console.error('DELETE /diet-plans error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
