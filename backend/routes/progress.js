const express = require('express');
const router = express.Router();
const db = require('../db');
const { authenticate, requireCoach, requireClient } = require('../middleware/auth');

// GET /api/progress/mine — client gets own logs
router.get('/mine', authenticate, requireClient, async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT * FROM progress_logs WHERE client_id=? ORDER BY logged_at DESC',
      [req.user.id]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/progress/client/:clientId — coach views client logs
router.get('/client/:clientId', authenticate, requireCoach, async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT * FROM progress_logs WHERE client_id=? ORDER BY logged_at DESC',
      [req.params.clientId]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/progress — client logs progress
router.post('/', authenticate, requireClient, async (req, res) => {
  try {
    const { weightKg, bodyFatPct, notes } = req.body;
    const [result] = await db.query(
      'INSERT INTO progress_logs (client_id, weight_kg, body_fat_pct, notes) VALUES (?,?,?,?)',
      [req.user.id, weightKg || null, bodyFatPct || null, notes || null]
    );
    res.status(201).json({ id: result.insertId, success: true });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// DELETE /api/progress/:id — client deletes own log
router.delete('/:id', authenticate, requireClient, async (req, res) => {
  try {
    await db.query('DELETE FROM progress_logs WHERE id=? AND client_id=?', [req.params.id, req.user.id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
