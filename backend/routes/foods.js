const express = require('express');
const router = express.Router();
const db = require('../db');
const { authenticate, requireCoach } = require('../middleware/auth');

const FOOD_CATEGORIES = ['Protein', 'Carbs', 'Fats', 'Vegetables', 'Fruits', 'Dairy', 'Other'];

const toNumberOrNull = (value) => {
  if (value === undefined || value === null || value === '') return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
};

const cleanText = (value) => {
  if (value === undefined || value === null) return null;
  const text = String(value).trim();
  return text || null;
};

const mapFood = (row) => ({
  id: row.id,
  coachId: row.coach_id,
  name: row.name,
  category: row.category,
  servingSize: row.serving_size,
  serving_size: row.serving_size,
  calories: row.calories,
  proteinG: row.protein_g,
  protein_g: row.protein_g,
  carbsG: row.carbs_g,
  carbs_g: row.carbs_g,
  fatG: row.fat_g,
  fat_g: row.fat_g,
  notes: row.notes,
  createdAt: row.created_at,
});

function validateFoodPayload(req, res, next) {
  const name = cleanText(req.body.name);
  const category = cleanText(req.body.category) || 'Other';

  if (!name) return res.status(400).json({ error: 'Food name is required.' });
  if (!FOOD_CATEGORIES.includes(category)) {
    return res.status(400).json({ error: 'Invalid food category.' });
  }

  req.foodPayload = {
    name,
    category,
    servingSize: cleanText(req.body.servingSize ?? req.body.serving_size),
    calories: toNumberOrNull(req.body.calories),
    proteinG: toNumberOrNull(req.body.proteinG ?? req.body.protein_g),
    carbsG: toNumberOrNull(req.body.carbsG ?? req.body.carbs_g),
    fatG: toNumberOrNull(req.body.fatG ?? req.body.fat_g),
    notes: cleanText(req.body.notes),
  };

  next();
}

// GET /api/foods?category=Protein&q=chicken
router.get('/', authenticate, requireCoach, async (req, res) => {
  try {
    const { category, q } = req.query;
    let sql = 'SELECT * FROM foods WHERE coach_id = ?';
    const params = [req.user.id];

    if (category && category !== 'All') {
      if (!FOOD_CATEGORIES.includes(category)) return res.status(400).json({ error: 'Invalid food category.' });
      sql += ' AND category = ?';
      params.push(category);
    }

    if (q && q.trim()) {
      sql += ' AND name LIKE ?';
      params.push(`%${q.trim()}%`);
    }

    sql += ' ORDER BY category ASC, name ASC';

    const [rows] = await db.query(sql, params);
    res.json(rows.map(mapFood));
  } catch (err) {
    console.error('GET /foods error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/foods
router.post('/', authenticate, requireCoach, validateFoodPayload, async (req, res) => {
  try {
    const f = req.foodPayload;
    const [result] = await db.query(
      `INSERT INTO foods (coach_id, name, category, serving_size, calories, protein_g, carbs_g, fat_g, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [req.user.id, f.name, f.category, f.servingSize, f.calories, f.proteinG, f.carbsG, f.fatG, f.notes]
    );

    const [rows] = await db.query('SELECT * FROM foods WHERE id = ? AND coach_id = ?', [result.insertId, req.user.id]);
    res.status(201).json(mapFood(rows[0]));
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({ error: 'You already have a food with this name.' });
    console.error('POST /foods error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// PUT /api/foods/:id
router.put('/:id', authenticate, requireCoach, validateFoodPayload, async (req, res) => {
  try {
    const f = req.foodPayload;
    const [result] = await db.query(
      `UPDATE foods
       SET name = ?, category = ?, serving_size = ?, calories = ?, protein_g = ?, carbs_g = ?, fat_g = ?, notes = ?
       WHERE id = ? AND coach_id = ?`,
      [f.name, f.category, f.servingSize, f.calories, f.proteinG, f.carbsG, f.fatG, f.notes, req.params.id, req.user.id]
    );

    if (result.affectedRows === 0) return res.status(404).json({ error: 'Food not found.' });

    const [rows] = await db.query('SELECT * FROM foods WHERE id = ? AND coach_id = ?', [req.params.id, req.user.id]);
    res.json(mapFood(rows[0]));
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({ error: 'You already have a food with this name.' });
    console.error('PUT /foods error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// DELETE /api/foods/:id
router.delete('/:id', authenticate, requireCoach, async (req, res) => {
  try {
    const [result] = await db.query('DELETE FROM foods WHERE id = ? AND coach_id = ?', [req.params.id, req.user.id]);
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Food not found.' });
    res.json({ success: true });
  } catch (err) {
    console.error('DELETE /foods error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
