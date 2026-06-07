/* ============================================================
   server/routes/auth.js
   POST /login  — verify username + password (from passwords table)
   POST /register — create user + password entry
   Passwords are NEVER returned to the client.
   ============================================================ */

import { Router } from 'express';
import pool from '../db.js';

const router = Router();

/** Helper: build nested user object from flat DB row (never includes password) */
function formatUser(row) {
  return {
    id:       row.id,
    name:     row.name,
    username: row.username,
    email:    row.email,
    phone:    row.phone,
    website:  row.website,
    address: {
      street:  row.address_street,
      suite:   row.address_suite,
      city:    row.address_city,
      zipcode: row.address_zipcode,
      geo: {
        lat: row.address_geo_lat,
        lng: row.address_geo_lng,
      },
    },
    company: {
      name:        row.company_name,
      catchPhrase: row.company_catchPhrase,
      bs:          row.company_bs,
    },
  };
}

// ─── POST /login ────────────────────────────────────────────
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ error: 'Username and password are required.' });
    }

    // 1. Find user by username
    const [users] = await pool.query('SELECT * FROM users WHERE username = ?', [username]);
    if (users.length === 0) {
      return res.status(401).json({ error: 'Username not found.' });
    }

    const user = users[0];

    // 2. Verify password against the passwords table
    const [passwords] = await pool.query(
      'SELECT password FROM passwords WHERE user_id = ?',
      [user.id]
    );
    if (passwords.length === 0 || passwords[0].password !== password) {
      return res.status(401).json({ error: 'Incorrect password.' });
    }

    // 3. Return user object (never include password)
    res.json(formatUser(user));
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

// ─── POST /register ─────────────────────────────────────────
router.post('/register', async (req, res) => {
  const conn = await pool.getConnection();
  try {
    const { username, password, name, email, phone, website, address, company } = req.body;

    if (!username || !password || !name || !email) {
      return res.status(400).json({ error: 'Username, password, name, and email are required.' });
    }

    // Check if username is already taken
    const [existing] = await conn.query('SELECT id FROM users WHERE username = ?', [username]);
    if (existing.length > 0) {
      return res.status(409).json({ error: 'Username already taken.' });
    }

    await conn.beginTransaction();

    // Insert user
    const [userResult] = await conn.query(
      `INSERT INTO users (name, username, email, phone, website,
        address_street, address_suite, address_city, address_zipcode,
        address_geo_lat, address_geo_lng,
        company_name, company_catchPhrase, company_bs)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        name, username, email,
        phone || '', website || '',
        address?.street || '', address?.suite || '',
        address?.city || '', address?.zipcode || '',
        address?.geo?.lat || '', address?.geo?.lng || '',
        company?.name || '', company?.catchPhrase || '', company?.bs || '',
      ]
    );

    const userId = userResult.insertId;

    // Insert password (separate table)
    await conn.query(
      'INSERT INTO passwords (user_id, password) VALUES (?, ?)',
      [userId, password]
    );

    await conn.commit();

    // Fetch the complete user row and return it (never include password)
    const [newUser] = await conn.query('SELECT * FROM users WHERE id = ?', [userId]);
    res.status(201).json(formatUser(newUser[0]));
  } catch (err) {
    await conn.rollback();
    console.error('Register error:', err);
    res.status(500).json({ error: 'Internal server error.' });
  } finally {
    conn.release();
  }
});

export default router;
