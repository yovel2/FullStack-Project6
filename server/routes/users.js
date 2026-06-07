/* ============================================================
   server/routes/users.js
   GET /users          — all users (with optional ?username= filter)
   GET /users/:id      — single user by ID
   Passwords are NEVER included in any response.
   ============================================================ */

import { Router } from 'express';
import pool from '../db.js';

const router = Router();

/** Build nested user object from flat DB row */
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

// ─── GET /users ─────────────────────────────────────────────
router.get('/', async (req, res) => {
  try {
    const { username } = req.query;

    let query = 'SELECT * FROM users';
    const params = [];

    if (username) {
      query += ' WHERE username = ?';
      params.push(username);
    }

    const [rows] = await pool.query(query, params);
    res.json(rows.map(formatUser));
  } catch (err) {
    console.error('GET /users error:', err);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

// ─── GET /users/:id ─────────────────────────────────────────
router.get('/:id', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM users WHERE id = ?', [req.params.id]);
    if (rows.length === 0) {
      return res.status(404).json({ error: 'User not found.' });
    }
    res.json(formatUser(rows[0]));
  } catch (err) {
    console.error('GET /users/:id error:', err);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

export default router;
