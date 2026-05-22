const express = require('express');
const router = express.Router();
const db = require('../db');
const { authenticate, requireClient } = require('../middleware/auth');

// GET /api/client-profile — client gets their own profile
router.get('/', authenticate, requireClient, async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM client_profiles WHERE user_id=?', [req.user.id]);
    res.json(rows[0] || null);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// PUT /api/client-profile — client updates their profile
router.put('/', authenticate, requireClient, async (req, res) => {
  try {
    const { age, weightKg, heightCm, gender, level, goal, bio } = req.body;

    // Also update user table first/last name and phone if provided
    if (req.body.firstName || req.body.lastName || req.body.phone) {
      const fields = [];
      const vals = [];
      if (req.body.firstName) { fields.push('first_name=?'); vals.push(req.body.firstName); }
      if (req.body.lastName) { fields.push('last_name=?'); vals.push(req.body.lastName); }
      if (req.body.phone !== undefined) { fields.push('phone=?'); vals.push(req.body.phone || null); }
      if (fields.length) {
        vals.push(req.user.id);
        await db.query(`UPDATE users SET ${fields.join(',')} WHERE id=?`, vals);
      }
    }

    await db.query(
      `UPDATE client_profiles SET age=?, weight_kg=?, height_cm=?, gender=?, level=?, goal=?, bio=? WHERE user_id=?`,
      [age || null, weightKg || null, heightCm || null, gender || null,
       level || null, goal || null, bio || null, req.user.id]
    );
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
