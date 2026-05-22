const express = require('express');
const router = express.Router();
const db = require('../db');
const { authenticate } = require('../middleware/auth');

// POST /api/account/delete-request — user requests account deletion
router.post('/delete-request', authenticate, async (req, res) => {
  try {
    // Cancel any existing pending request first
    await db.query(
      'UPDATE account_deletion_requests SET status="cancelled" WHERE user_id=? AND status="pending"',
      [req.user.id]
    );
    const [result] = await db.query(
      'INSERT INTO account_deletion_requests (user_id) VALUES (?)',
      [req.user.id]
    );
    res.status(201).json({ id: result.insertId, success: true });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/account/delete-request — check if user has pending deletion request
router.get('/delete-request', authenticate, async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT * FROM account_deletion_requests WHERE user_id=? ORDER BY requested_at DESC LIMIT 1',
      [req.user.id]
    );
    res.json(rows[0] || null);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/account/pause — client pauses membership (disables account)
router.post('/pause', authenticate, async (req, res) => {
  try {
    const { reason } = req.body;
    await db.query(
      'UPDATE users SET membership_status="paused", membership_paused_at=NOW(), status="disabled", disabled_at=NOW(), disabled_reason=? WHERE id=?',
      [reason || 'Membership paused by client', req.user.id]
    );
    await db.query(
      'INSERT INTO membership_pauses (client_id, reason) VALUES (?,?)',
      [req.user.id, reason || null]
    );
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/account/resume — client resumes membership (re-enables account)
router.post('/resume', authenticate, async (req, res) => {
  try {
    await db.query(
      'UPDATE users SET membership_status="active", membership_paused_at=NULL, status="active", disabled_at=NULL, disabled_reason=NULL WHERE id=?',
      [req.user.id]
    );
    await db.query(
      'UPDATE membership_pauses SET resumed_at=NOW() WHERE client_id=? AND resumed_at IS NULL',
      [req.user.id]
    );
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/account/export — user requests data export
router.post('/export', authenticate, async (req, res) => {
  try {
    const [result] = await db.query(
      'INSERT INTO data_export_requests (requested_by) VALUES (?)',
      [req.user.id]
    );
    // In a real app, this would trigger a background job
    res.status(201).json({ id: result.insertId, success: true, message: 'Export request received. You will be notified when ready.' });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
