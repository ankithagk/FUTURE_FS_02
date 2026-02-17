const express = require('express');
const jwt = require('jsonwebtoken');
const bcryptjs = require('bcryptjs');
const { body, validationResult } = require('express-validator');
const { v4: uuidv4 } = require('uuid');
const { getDatabase, saveDatabase } = require('../db/sqlite');
const { protect } = require('../middleware/auth');

const router = express.Router();

// Register user
router.post('/register', [
  body('name', 'Name is required').notEmpty(),
  body('email', 'Valid email is required').isEmail(),
  body('password', 'Password must be at least 6 characters').isLength({ min: 6 })
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, errors: errors.array() });
  }

  try {
    const { name, email, password } = req.body;
    const db = getDatabase();

    // Check if user exists
    const existingUser = db.exec(`SELECT * FROM users WHERE email = ?`, [email]);
    if (existingUser.length > 0) {
      return res.status(400).json({ success: false, message: 'User already exists' });
    }

    // Hash password
    const hashedPassword = await bcryptjs.hash(password, 10);
    const userId = uuidv4();

    // Create user
    db.run(
      `INSERT INTO users (id, name, email, password, role) VALUES (?, ?, ?, ?, ?)`,
      [userId, name, email, hashedPassword, 'user']
    );
    saveDatabase();

    const token = jwt.sign({ id: userId }, process.env.JWT_SECRET || 'your_secret_key', {
      expiresIn: process.env.JWT_EXPIRE || '7d'
    });

    res.json({
      success: true,
      token,
      user: {
        id: userId,
        name,
        email,
        role: 'user'
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Login user
router.post('/login', [
  body('email', 'Valid email is required').isEmail(),
  body('password', 'Password is required').notEmpty()
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, errors: errors.array() });
  }

  try {
    const { email, password } = req.body;
    const db = getDatabase();

    const result = db.exec(`SELECT * FROM users WHERE email = ?`, [email]);
    if (result.length === 0 || !result[0].values[0]) {
      return res.status(400).json({ success: false, message: 'Invalid credentials' });
    }

    const userData = result[0].values[0];
    const user = {
      id: userData[0],
      name: userData[1],
      email: userData[2],
      password: userData[3],
      role: userData[4]
    };

    const match = await bcryptjs.compare(password, user.password);
    if (!match) {
      return res.status(400).json({ success: false, message: 'Invalid credentials' });
    }

    const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET || 'your_secret_key', {
      expiresIn: process.env.JWT_EXPIRE || '7d'
    });

    res.json({
      success: true,
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Get current user
router.get('/me', protect, (req, res) => {
  try {
    const db = getDatabase();
    const result = db.exec(`SELECT id, name, email, role FROM users WHERE id = ?`, [req.userId]);

    if (result.length === 0 || !result[0].values[0]) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const userData = result[0].values[0];
    res.json({
      success: true,
      user: {
        id: userData[0],
        name: userData[1],
        email: userData[2],
        role: userData[3]
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
