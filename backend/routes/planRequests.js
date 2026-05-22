const express = require('express');
const router = express.Router();
const db = require('../db');
const { authenticate, requireCoach, requireClient } = require('../middleware/auth');

// POST /api/plan-requests — client submits a request
router.post('/', authenticate, requireClient, async (req, res) => {
  try {
    const {
      wantsWorkout, wantsDiet, fullName, age, weightKg, heightCm,
      gender, level, phone, notes
    } = req.body;

    if (!wantsWorkout && !wantsDiet)
      return res.status(400).json({ error: 'Select at least one plan type' });

    const [result] = await db.query(
      `INSERT INTO plan_requests
       (client_id, wants_workout, wants_diet, full_name, age, weight_kg, height_cm, gender, level, phone, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        req.user.id,
        wantsWorkout ? 1 : 0,
        wantsDiet ? 1 : 0,
        fullName, age, weightKg, heightCm, gender, level,
        phone || null, notes || null
      ]
    );
    res.status(201).json({ id: result.insertId, success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/plan-requests — coach gets all requests
router.get('/', authenticate, requireCoach, async (req, res) => {
  try {
    const { status } = req.query;
    let query = `
      SELECT pr.*, u.email
      FROM plan_requests pr
      JOIN users u ON u.id = pr.client_id
    `;
    const params = [];
    if (status) {
      query += ' WHERE pr.status = ?';
      params.push(status);
    }
    query += ' ORDER BY pr.submitted_at DESC';

    const [rows] = await db.query(query, params);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/plan-requests/mine — client gets their own requests
router.get('/mine', authenticate, requireClient, async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT * FROM plan_requests WHERE client_id=? ORDER BY submitted_at DESC',
      [req.user.id]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// PUT /api/plan-requests/:id/approve
router.put('/:id/approve', authenticate, requireCoach, async (req, res) => {
  try {
    const { coachMessage } = req.body;
    await db.query(
      'UPDATE plan_requests SET status="approved", coach_message=?, reviewed_at=NOW() WHERE id=?',
      [coachMessage || null, req.params.id]
    );
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// PUT /api/plan-requests/:id/decline
router.put('/:id/decline', authenticate, requireCoach, async (req, res) => {
  try {
    const { coachMessage } = req.body;
    await db.query(
      'UPDATE plan_requests SET status="declined", coach_message=?, reviewed_at=NOW() WHERE id=?',
      [coachMessage || null, req.params.id]
    );
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
