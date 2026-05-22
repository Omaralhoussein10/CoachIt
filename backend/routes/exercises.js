const express = require('express');
const router = express.Router();
const db = require('../db');
const { authenticate, requireCoach } = require('../middleware/auth');

const LEVELS = ['beginner', 'intermediate', 'advanced'];

const cleanText = (value) => {
  if (value === undefined || value === null) return null;
  const text = String(value).trim();
  return text || null;
};

const mapExercise = (row) => ({
  id: row.id,
  coachId: row.coach_id,
  name: row.name,
  muscleGroup: row.muscle_group,
  muscle_group: row.muscle_group,
  equipment: row.equipment,
  level: row.level,
  youtubeUrl: row.youtube_url,
  youtube_url: row.youtube_url,
  notes: row.notes,
  createdAt: row.created_at,
});

function validateExercisePayload(req, res, next) {
  const name = cleanText(req.body.name);
  const level = cleanText(req.body.level);

  if (!name) return res.status(400).json({ error: 'Exercise name is required.' });
  if (level && !LEVELS.includes(level)) return res.status(400).json({ error: 'Invalid exercise level.' });

  req.exercisePayload = {
    name,
    muscleGroup: cleanText(req.body.muscleGroup ?? req.body.muscle_group),
    equipment: cleanText(req.body.equipment),
    level,
    youtubeUrl: cleanText(req.body.youtubeUrl ?? req.body.youtube_url),
    notes: cleanText(req.body.notes),
  };

  next();
}

// GET /api/exercises?muscle=Chest&level=beginner&q=press
router.get('/', authenticate, requireCoach, async (req, res) => {
  try {
    const { muscle, level, q } = req.query;
    let sql = 'SELECT * FROM exercises WHERE coach_id = ?';
    const params = [req.user.id];

    if (muscle && muscle !== 'All') {
      sql += ' AND muscle_group = ?';
      params.push(muscle);
    }

    if (level && level !== 'All') {
      if (!LEVELS.includes(level)) return res.status(400).json({ error: 'Invalid exercise level.' });
      sql += ' AND level = ?';
      params.push(level);
    }

    if (q && q.trim()) {
      sql += ' AND name LIKE ?';
      params.push(`%${q.trim()}%`);
    }

    sql += ' ORDER BY muscle_group ASC, name ASC';

    const [rows] = await db.query(sql, params);
    res.json(rows.map(mapExercise));
  } catch (err) {
    console.error('GET /exercises error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/exercises
router.post('/', authenticate, requireCoach, validateExercisePayload, async (req, res) => {
  try {
    const ex = req.exercisePayload;
    const [result] = await db.query(
      `INSERT INTO exercises (coach_id, name, muscle_group, equipment, level, youtube_url, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [req.user.id, ex.name, ex.muscleGroup, ex.equipment, ex.level, ex.youtubeUrl, ex.notes]
    );

    const [rows] = await db.query('SELECT * FROM exercises WHERE id = ? AND coach_id = ?', [result.insertId, req.user.id]);
    res.status(201).json(mapExercise(rows[0]));
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({ error: 'You already have an exercise with this name.' });
    console.error('POST /exercises error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// PUT /api/exercises/:id
router.put('/:id', authenticate, requireCoach, validateExercisePayload, async (req, res) => {
  try {
    const ex = req.exercisePayload;
    const [result] = await db.query(
      `UPDATE exercises
       SET name = ?, muscle_group = ?, equipment = ?, level = ?, youtube_url = ?, notes = ?
       WHERE id = ? AND coach_id = ?`,
      [ex.name, ex.muscleGroup, ex.equipment, ex.level, ex.youtubeUrl, ex.notes, req.params.id, req.user.id]
    );

    if (result.affectedRows === 0) return res.status(404).json({ error: 'Exercise not found.' });

    const [rows] = await db.query('SELECT * FROM exercises WHERE id = ? AND coach_id = ?', [req.params.id, req.user.id]);
    res.json(mapExercise(rows[0]));
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({ error: 'You already have an exercise with this name.' });
    console.error('PUT /exercises error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// DELETE /api/exercises/:id
router.delete('/:id', authenticate, requireCoach, async (req, res) => {
  try {
    const [result] = await db.query('DELETE FROM exercises WHERE id = ? AND coach_id = ?', [req.params.id, req.user.id]);
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Exercise not found.' });
    res.json({ success: true });
  } catch (err) {
    console.error('DELETE /exercises error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
