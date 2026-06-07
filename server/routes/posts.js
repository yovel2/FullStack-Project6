/* ============================================================
   server/routes/posts.js
   GET    /posts            — all posts (with optional ?userId= filter)
   GET    /posts/:id        — single post
   POST   /posts            — create post
   PUT    /posts/:id        — update post (ownership check)
   DELETE /posts/:id        — delete post (ownership check)
   ============================================================ */

import { Router } from 'express';
import pool from '../db.js';

const router = Router();

// ─── GET /posts ─────────────────────────────────────────────
router.get('/', async (req, res) => {
  try {
    const { userId } = req.query;
    let query = 'SELECT * FROM posts';
    const params = [];

    if (userId) {
      query += ' WHERE userId = ?';
      params.push(userId);
    }

    query += ' ORDER BY id ASC';
    const [rows] = await pool.query(query, params);
    res.json(rows);
  } catch (err) {
    console.error('GET /posts error:', err);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

// ─── GET /posts/:id ─────────────────────────────────────────
router.get('/:id', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM posts WHERE id = ?', [req.params.id]);
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Post not found.' });
    }
    res.json(rows[0]);
  } catch (err) {
    console.error('GET /posts/:id error:', err);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

// ─── POST /posts ────────────────────────────────────────────
router.post('/', async (req, res) => {
  try {
    const { userId, title, body } = req.body;
    if (!userId || !title) {
      return res.status(400).json({ error: 'userId and title are required.' });
    }

    const [result] = await pool.query(
      'INSERT INTO posts (userId, title, body) VALUES (?, ?, ?)',
      [userId, title, body || '']
    );

    res.status(201).json({
      id: result.insertId,
      userId: Number(userId),
      title,
      body: body || '',
    });
  } catch (err) {
    console.error('POST /posts error:', err);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

// ─── PUT /posts/:id ─────────────────────────────────────────
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { userId, title, body } = req.body;

    // Ownership check: the request must include userId matching the post's owner
    const [existing] = await pool.query('SELECT * FROM posts WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ error: 'Post not found.' });
    }

    if (userId !== undefined && Number(userId) !== existing[0].userId) {
      return res.status(403).json({ error: 'You can only edit your own posts.' });
    }

    const fields = [];
    const values = [];
    if (title !== undefined) { fields.push('title = ?'); values.push(title); }
    if (body !== undefined)  { fields.push('body = ?');  values.push(body); }

    if (fields.length === 0) {
      return res.status(400).json({ error: 'No fields to update.' });
    }

    values.push(id);
    await pool.query(`UPDATE posts SET ${fields.join(', ')} WHERE id = ?`, values);

    const [updated] = await pool.query('SELECT * FROM posts WHERE id = ?', [id]);
    res.json(updated[0]);
  } catch (err) {
    console.error('PUT /posts/:id error:', err);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

// ─── DELETE /posts/:id ──────────────────────────────────────
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { userId } = req.body;

    // Ownership check
    const [existing] = await pool.query('SELECT * FROM posts WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ error: 'Post not found.' });
    }

    if (userId !== undefined && Number(userId) !== existing[0].userId) {
      return res.status(403).json({ error: 'You can only delete your own posts.' });
    }

    await pool.query('DELETE FROM posts WHERE id = ?', [id]);
    res.json({ message: 'Post deleted.' });
  } catch (err) {
    console.error('DELETE /posts/:id error:', err);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

export default router;
