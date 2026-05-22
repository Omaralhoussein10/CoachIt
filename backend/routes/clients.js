const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const db = require('../db');
const { authenticate, requireCoach } = require('../middleware/auth');

// All routes require coach auth
router.use(authenticate, requireCoach);

// GET /api/clients — list all active clients
router.get('/', async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT u.id, u.first_name, u.last_name, u.email, u.phone, u.status,
             u.membership_status, u.subscription_tier, u.created_at,
             cp.age, cp.weight_kg, cp.height_cm, cp.gender, cp.level, cp.goal, cp.bio, cp.progress
      FROM users u
      LEFT JOIN client_profiles cp ON cp.user_id = u.id
      WHERE u.role = 'client' AND u.status = 'active'
      ORDER BY u.created_at DESC
    `);
    res.json(rows.map(r => ({
      id: r.id,
      name: `${r.first_name} ${r.last_name}`,
      firstName: r.first_name,
      lastName: r.last_name,
      email: r.email,
      phone: r.phone,
      status: r.status,
      membershipStatus: r.membership_status,
      subscriptionTier: r.subscription_tier,
      joinDate: r.created_at,
      age: r.age,
      weight: r.weight_kg,
      height: r.height_cm,
      gender: r.gender,
      level: r.level,
      goal: r.goal,
      bio: r.bio,
      progress: r.progress || 0,
    })));
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/clients/disabled — list disabled accounts
router.get('/disabled', async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT u.id, u.first_name, u.last_name, u.email, u.phone,
             u.disabled_at, u.disabled_reason,
             cp.age, cp.level
      FROM users u
      LEFT JOIN client_profiles cp ON cp.user_id = u.id
      WHERE u.role = 'client' AND u.status = 'disabled'
      ORDER BY u.disabled_at DESC
    `);
    res.json(rows.map(r => ({
      id: r.id,
      name: `${r.first_name} ${r.last_name}`,
      email: r.email,
      phone: r.phone,
      age: r.age,
      level: r.level,
      disabledAt: r.disabled_at,
      reason: r.disabled_reason,
    })));
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/clients/:id — single client with full profile + plan summary
router.get('/:id', async (req, res) => {
  try {
    const [users] = await db.query(`
      SELECT u.*, cp.age, cp.weight_kg, cp.height_cm, cp.gender, cp.level, cp.goal, cp.bio, cp.progress
      FROM users u
      LEFT JOIN client_profiles cp ON cp.user_id = u.id
      WHERE u.id = ? AND u.role = 'client'
    `, [req.params.id]);
    if (!users.length) return res.status(404).json({ error: 'Client not found' });

    const u = users[0];
    const [wplans] = await db.query('SELECT id, name, start_date, end_date FROM workout_plans WHERE client_id=?', [u.id]);
    const [dplans] = await db.query('SELECT id, name, start_date, end_date FROM diet_plans WHERE client_id=?', [u.id]);

    res.json({
      id: u.id,
      name: `${u.first_name} ${u.last_name}`,
      firstName: u.first_name,
      lastName: u.last_name,
      email: u.email,
      phone: u.phone,
      status: u.status,
      membershipStatus: u.membership_status,
      subscriptionTier: u.subscription_tier,
      age: u.age,
      weight: u.weight_kg,
      height: u.height_cm,
      gender: u.gender,
      level: u.level,
      goal: u.goal,
      bio: u.bio,
      progress: u.progress || 0,
      workoutPlans: wplans,
      dietPlans: dplans,
    });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// PUT /api/clients/:id/disable
router.put('/:id/disable', async (req, res) => {
  try {
    const { reason } = req.body;
    await db.query(
      'UPDATE users SET status="disabled", disabled_at=NOW(), disabled_reason=? WHERE id=? AND role="client"',
      [reason || 'Disabled by coach', req.params.id]
    );
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// PUT /api/clients/:id/restore
router.put('/:id/restore', async (req, res) => {
  try {
    await db.query(
      'UPDATE users SET status="active", disabled_at=NULL, disabled_reason=NULL WHERE id=? AND role="client"',
      [req.params.id]
    );
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// PUT /api/clients/:id/pause-membership — coach pauses client membership
router.put('/:id/pause-membership', async (req, res) => {
  try {
    await db.query(
      'UPDATE users SET membership_status="paused", membership_paused_at=NOW(), status="disabled", disabled_at=NOW(), disabled_reason="Membership paused by coach" WHERE id=? AND role="client"',
      [req.params.id]
    );
    await db.query(
      'INSERT INTO membership_pauses (client_id, reason) VALUES (?,?)',
      [req.params.id, 'Paused by coach']
    );
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/clients/check-expired — auto-disable clients with expired plans
router.post('/check-expired', async (req, res) => {
  try {
    // Disable clients whose most recent workout OR diet plan end_date has passed
    await db.query(`
      UPDATE users u
      SET u.status = 'disabled', u.disabled_at = NOW(), u.disabled_reason = 'Plan expired'
      WHERE u.role = 'client'
        AND u.status = 'active'
        AND (
          EXISTS (
            SELECT 1 FROM workout_plans wp
            WHERE wp.client_id = u.id AND wp.end_date < CURDATE()
            AND NOT EXISTS (SELECT 1 FROM workout_plans wp2 WHERE wp2.client_id = u.id AND (wp2.end_date IS NULL OR wp2.end_date >= CURDATE()))
          )
          OR EXISTS (
            SELECT 1 FROM diet_plans dp
            WHERE dp.client_id = u.id AND dp.end_date < CURDATE()
            AND NOT EXISTS (SELECT 1 FROM diet_plans dp2 WHERE dp2.client_id = u.id AND (dp2.end_date IS NULL OR dp2.end_date >= CURDATE()))
          )
        )
    `);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// DELETE /api/clients/:id — permanent delete
router.delete('/:id', async (req, res) => {
  try {
    await db.query('DELETE FROM users WHERE id=? AND role="client"', [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// PUT /api/clients/:id/password — reset client password (coach)
router.put('/:id/password', async (req, res) => {
  try {
    const { newPassword } = req.body;
    if (!newPassword || newPassword.length < 6)
      return res.status(400).json({ error: 'Password must be at least 6 characters' });

    const hash = await bcrypt.hash(newPassword, 10);
    await db.query(
      'UPDATE users SET password_hash=?, password_last_changed=CURDATE() WHERE id=? AND role="client"',
      [hash, req.params.id]
    );
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// PUT /api/clients/:id/progress — update client progress %
router.put('/:id/progress', async (req, res) => {
  try {
    const { progress } = req.body;
    await db.query('UPDATE client_profiles SET progress=? WHERE user_id=?', [progress, req.params.id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
