const express = require('express');
const router = express.Router();
const db = require('../db');
const { authenticate, requireCoach } = require('../middleware/auth');

// GET /api/messages/unread/count — MUST be before /:otherUserId
router.get('/unread/count', authenticate, async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT COUNT(*) as count FROM messages WHERE receiver_id=? AND is_read=0',
      [req.user.id]
    );
    res.json({ count: rows[0].count });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/messages/conversations — coach gets all clients with optional conversation info
router.get('/conversations', authenticate, requireCoach, async (req, res) => {
  try {
    // Get all active clients (even without messages) + last message info
    const [rows] = await db.query(`
      SELECT
        u.id AS clientId,
        CONCAT(u.first_name, ' ', u.last_name) AS clientName,
        LEFT(u.first_name, 1) AS clientAvatar,
        u.status AS clientStatus,
        (
          SELECT m2.message_text FROM messages m2
          WHERE (m2.sender_id = u.id AND m2.receiver_id = ?)
             OR (m2.sender_id = ? AND m2.receiver_id = u.id)
          ORDER BY m2.sent_at DESC LIMIT 1
        ) AS lastMessage,
        (
          SELECT m3.sent_at FROM messages m3
          WHERE (m3.sender_id = u.id AND m3.receiver_id = ?)
             OR (m3.sender_id = ? AND m3.receiver_id = u.id)
          ORDER BY m3.sent_at DESC LIMIT 1
        ) AS lastAt,
        (
          SELECT COUNT(*) FROM messages
          WHERE sender_id = u.id AND receiver_id = ? AND is_read = 0
        ) AS unreadCount
      FROM users u
      WHERE u.role = 'client'
      ORDER BY lastAt DESC, u.created_at DESC
    `, [req.user.id, req.user.id, req.user.id, req.user.id, req.user.id]);

    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/messages/:otherUserId — full conversation thread
router.get('/:otherUserId', authenticate, async (req, res) => {
  try {
    const myId = req.user.id;
    const otherId = parseInt(req.params.otherUserId);

    if (isNaN(otherId)) return res.status(400).json({ error: 'Invalid user id' });

    const [rows] = await db.query(`
      SELECT id, sender_id, receiver_id, message_text, is_read, sent_at
      FROM messages
      WHERE (sender_id=? AND receiver_id=?) OR (sender_id=? AND receiver_id=?)
      ORDER BY sent_at ASC
    `, [myId, otherId, otherId, myId]);

    // Mark messages from other user as read
    await db.query(
      'UPDATE messages SET is_read=1 WHERE sender_id=? AND receiver_id=? AND is_read=0',
      [otherId, myId]
    );

    res.json(rows.map(m => ({
      id: m.id,
      from: m.sender_id === myId ? 'me' : 'other',
      senderId: m.sender_id,
      text: m.message_text,
      isRead: m.is_read,
      sentAt: m.sent_at,
    })));
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/messages/:receiverId — send a message
router.post('/:receiverId', authenticate, async (req, res) => {
  try {
    const { text } = req.body;
    if (!text || !text.trim()) return res.status(400).json({ error: 'Message cannot be empty' });

    const [result] = await db.query(
      'INSERT INTO messages (sender_id, receiver_id, message_text) VALUES (?,?,?)',
      [req.user.id, req.params.receiverId, text.trim()]
    );

    const [rows] = await db.query('SELECT * FROM messages WHERE id=?', [result.insertId]);
    const m = rows[0];

    res.status(201).json({
      id: m.id,
      from: 'me',
      senderId: m.sender_id,
      text: m.message_text,
      isRead: m.is_read,
      sentAt: m.sent_at,
    });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
