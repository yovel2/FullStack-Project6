/* ============================================================
   server/routes/albums.js
   GET    /albums?userId=X  — list albums for a user
   GET    /albums/:id       — single album
   POST   /albums           — create album
   ============================================================ */

import { Router } from 'express';
import pool from '../db.js';

const router = Router();

// ─── GET /albums ────────────────────────────────────────────
router.get('/', async (req, res) => {
  try {
    const { userId } = req.query;
    let query = 'SELECT * FROM albums';
    const params = [];

    if (userId) {
      query += ' WHERE userId = ?';
      params.push(userId);
    }

    query += ' ORDER BY id ASC';
    const [rows] = await pool.query(query, params);
    res.json(rows);
  } catch (err) {
    console.error('GET /albums error:', err);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

// ─── GET /albums/:id ────────────────────────────────────────
router.get('/:id', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM albums WHERE id = ?', [req.params.id]);
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Album not found.' });
    }
    res.json(rows[0]);
  } catch (err) {
    console.error('GET /albums/:id error:', err);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

// ─── POST /albums ───────────────────────────────────────────
router.post('/', async (req, res) => {
  try {
    const { userId, title } = req.body;
    if (!userId || !title) {
      return res.status(400).json({ error: 'userId and title are required.' });
    }

    const [result] = await pool.query(
      'INSERT INTO albums (userId, title) VALUES (?, ?)',
      [userId, title]
    );

    res.status(201).json({
      id: result.insertId,
      userId: Number(userId),
      title,
    });
  } catch (err) {
    console.error('POST /albums error:', err);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

export default router;
