/* ============================================================
   server/routes/comments.js
   GET    /comments?postId=X        — list comments for a post
   GET    /posts/:postId/comments   — nested route (same result)
   POST   /comments                 — create comment
   PUT    /comments/:id             — update comment (ownership by email)
   DELETE /comments/:id             — delete comment (ownership by email)
   ============================================================ */

import { Router } from 'express';
import pool from '../db.js';

const router = Router();

// ─── GET /comments ──────────────────────────────────────────
router.get('/comments', async (req, res) => {
  try {
    const { postId } = req.query;
    let query = 'SELECT * FROM comments';
    const params = [];

    if (postId) {
      query += ' WHERE postId = ?';
      params.push(postId);
    }

    query += ' ORDER BY id ASC';
    const [rows] = await pool.query(query, params);
    res.json(rows);
  } catch (err) {
    console.error('GET /comments error:', err);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

// ─── GET /posts/:postId/comments ────────────────────────────
router.get('/posts/:postId/comments', async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT * FROM comments WHERE postId = ? ORDER BY id ASC',
      [req.params.postId]
    );
    res.json(rows);
  } catch (err) {
    console.error('GET /posts/:postId/comments error:', err);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

// ─── POST /comments ─────────────────────────────────────────
router.post('/comments', async (req, res) => {
  try {
    const { postId, name, email, body } = req.body;
    if (!postId || !body) {
      return res.status(400).json({ error: 'postId and body are required.' });
    }

    const [result] = await pool.query(
      'INSERT INTO comments (postId, name, email, body) VALUES (?, ?, ?, ?)',
      [postId, name || '', email || '', body]
    );

    res.status(201).json({
      id: result.insertId,
      postId: Number(postId),
      name: name || '',
      email: email || '',
      body,
    });
  } catch (err) {
    console.error('POST /comments error:', err);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

// ─── PUT /comments/:id ─────────────────────────────────────
router.put('/comments/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { email, body, name } = req.body;

    // Fetch existing comment
    const [existing] = await pool.query('SELECT * FROM comments WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ error: 'Comment not found.' });
    }

    // Ownership check: request email must match comment's email
    if (email && existing[0].email !== email) {
      return res.status(403).json({ error: 'You can only edit your own comments.' });
    }

    const fields = [];
    const values = [];
    if (body !== undefined) { fields.push('body = ?'); values.push(body); }
    if (name !== undefined) { fields.push('name = ?'); values.push(name); }

    if (fields.length === 0) {
      return res.status(400).json({ error: 'No fields to update.' });
    }

    values.push(id);
    await pool.query(`UPDATE comments SET ${fields.join(', ')} WHERE id = ?`, values);

    const [updated] = await pool.query('SELECT * FROM comments WHERE id = ?', [id]);
    res.json(updated[0]);
  } catch (err) {
    console.error('PUT /comments/:id error:', err);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

// ─── DELETE /comments/:id ───────────────────────────────────
router.delete('/comments/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { email } = req.body;

    const [existing] = await pool.query('SELECT * FROM comments WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ error: 'Comment not found.' });
    }

    // Ownership check
    if (email && existing[0].email !== email) {
      return res.status(403).json({ error: 'You can only delete your own comments.' });
    }

    await pool.query('DELETE FROM comments WHERE id = ?', [id]);
    res.json({ message: 'Comment deleted.' });
  } catch (err) {
    console.error('DELETE /comments/:id error:', err);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

export default router;
