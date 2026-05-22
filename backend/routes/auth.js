const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../db');
const { authenticate } = require('../middleware/auth');

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const cleanEmail = email.toLowerCase().trim();

    const [rows] = await db.query(
      'SELECT * FROM users WHERE email = ?',
      [cleanEmail]
    );

    if (!rows.length) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const user = rows[0];

    const match = await bcrypt.compare(password, user.password_hash);
    if (!match) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    let profile = null;

    if (user.role === 'client') {
      const [cp] = await db.query(
        'SELECT * FROM client_profiles WHERE user_id = ?',
        [user.id]
      );
      profile = cp[0] || null;
    }

    let coachId = null;

    if (user.role === 'client') {
      const [assign] = await db.query(
        'SELECT coach_id FROM coach_client_assignments WHERE client_id = ? LIMIT 1',
        [user.id]
      );

      if (assign.length) {
        coachId = assign[0].coach_id;
      }

      if (!coachId) {
        const [planCoach] = await db.query(
          'SELECT coach_id FROM workout_plans WHERE client_id = ? LIMIT 1',
          [user.id]
        );

        if (planCoach.length) {
          coachId = planCoach[0].coach_id;
        } else {
          const [dietCoach] = await db.query(
            'SELECT coach_id FROM diet_plans WHERE client_id = ? LIMIT 1',
            [user.id]
          );

          if (dietCoach.length) {
            coachId = dietCoach[0].coach_id;
          }
        }
      }

      if (!coachId) {
        const [coaches] = await db.query(
          'SELECT id FROM users WHERE role = "coach" ORDER BY id ASC LIMIT 1'
        );

        if (coaches.length) {
          coachId = coaches[0].id;

          await db.query(
            `INSERT IGNORE INTO coach_client_assignments (coach_id, client_id)
             VALUES (?, ?)`,
            [coachId, user.id]
          );
        }
      }
    }

    res.json({
      token,
      user: {
        id: user.id,
        firstName: user.first_name,
        lastName: user.last_name,
        name: `${user.first_name} ${user.last_name}`,
        email: user.email,
        role: user.role,
        phone: user.phone,
        bio: user.bio,
        subscriptionTier: user.subscription_tier,
        membershipStatus: user.membership_status,
        status: user.status,
        coachId,
        profile,
      },
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/auth/register
router.post('/register', async (req, res) => {
  let conn;

  try {
    const { firstName, lastName, email, password, level } = req.body;

    if (!firstName || !lastName || !email || !password) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters' });
    }

    const allowedLevels = ['beginner', 'intermediate', 'advanced'];
    const fitnessLevel = allowedLevels.includes(level) ? level : 'beginner';

    const cleanEmail = email.toLowerCase().trim();
    const cleanFirstName = firstName.trim();
    const cleanLastName = lastName.trim();

    const [existing] = await db.query(
      'SELECT id FROM users WHERE email = ?',
      [cleanEmail]
    );

    if (existing.length) {
      return res.status(409).json({ error: 'Email already registered' });
    }

    const hash = await bcrypt.hash(password, 10);

    conn = await db.getConnection();
    await conn.beginTransaction();

    const [result] = await conn.query(
      `INSERT INTO users 
       (first_name, last_name, email, password_hash, role) 
       VALUES (?, ?, ?, ?, "client")`,
      [cleanFirstName, cleanLastName, cleanEmail, hash]
    );

    const userId = result.insertId;

    await conn.query(
      'INSERT INTO client_profiles (user_id, level) VALUES (?, ?)',
      [userId, fitnessLevel]
    );

    // Auto-assign every new client to the only coach in the system
    const [coaches] = await conn.query(
      'SELECT id FROM users WHERE role = "coach" ORDER BY id ASC LIMIT 1'
    );

    let coachId = null;

    if (coaches.length > 0) {
      coachId = coaches[0].id;

      await conn.query(
        `INSERT IGNORE INTO coach_client_assignments (coach_id, client_id)
         VALUES (?, ?)`,
        [coachId, userId]
      );
    }

    await conn.commit();

    const token = jwt.sign(
      { id: userId, email: cleanEmail, role: 'client' },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    res.status(201).json({
      token,
      user: {
        id: userId,
        firstName: cleanFirstName,
        lastName: cleanLastName,
        name: `${cleanFirstName} ${cleanLastName}`,
        email: cleanEmail,
        role: 'client',
        coachId,
        isNew: true,
        profile: {
          user_id: userId,
          level: fitnessLevel,
        },
      },
    });
  } catch (err) {
    if (conn) {
      try {
        await conn.rollback();
      } catch (rollbackErr) {
        console.error('Register rollback error:', rollbackErr);
      }
    }

    console.error('Register error:', err);
    res.status(500).json({ error: 'Server error' });
  } finally {
    if (conn) conn.release();
  }
});

// GET /api/auth/me
router.get('/me', authenticate, async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT 
        id,
        first_name,
        last_name,
        email,
        role,
        phone,
        bio,
        subscription_tier,
        membership_status,
        status 
       FROM users 
       WHERE id = ?`,
      [req.user.id]
    );

    if (!rows.length) {
      return res.status(404).json({ error: 'User not found' });
    }

    const u = rows[0];

    let profile = null;

    if (u.role === 'client') {
      const [cp] = await db.query(
        'SELECT * FROM client_profiles WHERE user_id = ?',
        [u.id]
      );
      profile = cp[0] || null;
    }

    let coachId = null;

    if (u.role === 'client') {
      const [assign] = await db.query(
        'SELECT coach_id FROM coach_client_assignments WHERE client_id = ? LIMIT 1',
        [u.id]
      );

      if (assign.length) {
        coachId = assign[0].coach_id;
      }

      if (!coachId) {
        const [planCoach] = await db.query(
          'SELECT coach_id FROM workout_plans WHERE client_id = ? LIMIT 1',
          [u.id]
        );

        if (planCoach.length) {
          coachId = planCoach[0].coach_id;
        } else {
          const [dietCoach] = await db.query(
            'SELECT coach_id FROM diet_plans WHERE client_id = ? LIMIT 1',
            [u.id]
          );

          if (dietCoach.length) {
            coachId = dietCoach[0].coach_id;
          }
        }
      }

      if (!coachId) {
        const [coaches] = await db.query(
          'SELECT id FROM users WHERE role = "coach" ORDER BY id ASC LIMIT 1'
        );

        if (coaches.length) {
          coachId = coaches[0].id;

          await db.query(
            `INSERT IGNORE INTO coach_client_assignments (coach_id, client_id)
             VALUES (?, ?)`,
            [coachId, u.id]
          );
        }
      }
    }

    res.json({
      id: u.id,
      firstName: u.first_name,
      lastName: u.last_name,
      name: `${u.first_name} ${u.last_name}`,
      email: u.email,
      role: u.role,
      phone: u.phone,
      bio: u.bio,
      subscriptionTier: u.subscription_tier,
      membershipStatus: u.membership_status,
      status: u.status,
      coachId,
      profile,
    });
  } catch (err) {
    console.error('Auth me error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// PUT /api/auth/profile — update own profile
router.put('/profile', authenticate, async (req, res) => {
  try {
    const { firstName, lastName, phone, bio } = req.body;

    await db.query(
      'UPDATE users SET first_name=?, last_name=?, phone=?, bio=? WHERE id=?',
      [firstName, lastName, phone || null, bio || null, req.user.id]
    );

    res.json({ success: true });
  } catch (err) {
    console.error('Profile update error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// PUT /api/auth/password — change own password
router.put('/password', authenticate, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword || newPassword.length < 6) {
      return res.status(400).json({ error: 'Invalid input' });
    }

    const [rows] = await db.query(
      'SELECT password_hash FROM users WHERE id=?',
      [req.user.id]
    );

    if (!rows.length) {
      return res.status(404).json({ error: 'User not found' });
    }

    const match = await bcrypt.compare(currentPassword, rows[0].password_hash);

    if (!match) {
      return res.status(401).json({ error: 'Current password is incorrect' });
    }

    const hash = await bcrypt.hash(newPassword, 10);

    await db.query(
      'UPDATE users SET password_hash=?, password_last_changed=CURDATE() WHERE id=?',
      [hash, req.user.id]
    );

    res.json({ success: true });
  } catch (err) {
    console.error('Password update error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/auth/forgot-password — generate & store reset code
router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ error: 'Email is required' });
    }

    const cleanEmail = email.toLowerCase().trim();

    const [rows] = await db.query(
      'SELECT id FROM users WHERE email = ?',
      [cleanEmail]
    );

    // Always respond OK to avoid user enumeration
    if (!rows.length) {
      return res.json({ success: true });
    }

    const userId = rows[0].id;
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000);

    await db.query(
      'DELETE FROM password_reset_codes WHERE user_id = ?',
      [userId]
    );

    await db.query(
      'INSERT INTO password_reset_codes (user_id, code, expires_at) VALUES (?, ?, ?)',
      [userId, code, expiresAt]
    );

    // In production: send email. For dev: log to console.
    console.log(`[DEV] Password reset code for ${cleanEmail}: ${code}`);

    res.json({ success: true });
  } catch (err) {
    console.error('Forgot password error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/auth/verify-reset-code — verify code, return resetToken
router.post('/verify-reset-code', async (req, res) => {
  try {
    const { email, code } = req.body;

    if (!email || !code) {
      return res.status(400).json({ error: 'Email and code are required' });
    }

    const cleanEmail = email.toLowerCase().trim();

    const [rows] = await db.query(
      `SELECT prc.id, prc.user_id, prc.expires_at
       FROM password_reset_codes prc
       JOIN users u ON u.id = prc.user_id
       WHERE u.email = ? AND prc.code = ?`,
      [cleanEmail, code]
    );

    if (!rows.length) {
      return res.status(400).json({ error: 'Invalid reset code' });
    }

    const record = rows[0];

    if (new Date() > new Date(record.expires_at)) {
      return res.status(400).json({ error: 'Reset code has expired. Please request a new one.' });
    }

    const resetToken = jwt.sign(
      { userId: record.user_id, purpose: 'password_reset' },
      process.env.JWT_SECRET,
      { expiresIn: '15m' }
    );

    await db.query(
      'DELETE FROM password_reset_codes WHERE id = ?',
      [record.id]
    );

    res.json({ resetToken });
  } catch (err) {
    console.error('Verify reset code error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/auth/reset-password — set new password using resetToken
router.post('/reset-password', async (req, res) => {
  try {
    const { resetToken, newPassword } = req.body;

    if (!resetToken || !newPassword || newPassword.length < 6) {
      return res.status(400).json({ error: 'Invalid input. Password must be at least 6 characters.' });
    }

    let payload;

    try {
      payload = jwt.verify(resetToken, process.env.JWT_SECRET);
    } catch (e) {
      return res.status(401).json({ error: 'Reset token is invalid or expired.' });
    }

    if (payload.purpose !== 'password_reset') {
      return res.status(401).json({ error: 'Invalid token purpose.' });
    }

    const hash = await bcrypt.hash(newPassword, 10);

    await db.query(
      'UPDATE users SET password_hash = ?, password_last_changed = CURDATE() WHERE id = ?',
      [hash, payload.userId]
    );

    res.json({ success: true });
  } catch (err) {
    console.error('Reset password error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;