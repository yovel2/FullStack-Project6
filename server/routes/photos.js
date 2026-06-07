/* ============================================================
   server/routes/photos.js
   GET    /photos?albumId=X&page=1&limit=12  — paginated photos
   POST   /photos           — create photo
   PUT    /photos/:id       — update photo
   DELETE /photos/:id       — delete photo
   ============================================================ */

import { Router } from 'express';
import pool from '../db.js';

const router = Router();

// ─── GET /photos ────────────────────────────────────────────
router.get('/', async (req, res) => {
  try {
    const { albumId, page = 1, limit = 12 } = req.query;
    const pageNum  = Math.max(1, Number(page));
    const limitNum = Math.max(1, Math.min(100, Number(limit)));
    const offset   = (pageNum - 1) * limitNum;

    let query = 'SELECT * FROM photos';
    const params = [];

    if (albumId) {
      query += ' WHERE albumId = ?';
      params.push(albumId);
    }

    query += ' ORDER BY id ASC LIMIT ? OFFSET ?';
    params.push(limitNum, offset);

    const [rows] = await pool.query(query, params);
    res.json(rows);
  } catch (err) {
    console.error('GET /photos error:', err);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

// ─── POST /photos ───────────────────────────────────────────
router.post('/', async (req, res) => {
  try {
    const { albumId, title, url, thumbnailUrl } = req.body;
    if (!albumId || !title) {
      return res.status(400).json({ error: 'albumId and title are required.' });
    }

    const [result] = await pool.query(
      'INSERT INTO photos (albumId, title, url, thumbnailUrl) VALUES (?, ?, ?, ?)',
      [albumId, title, url || '', thumbnailUrl || '']
    );

    res.status(201).json({
      id: result.insertId,
      albumId: Number(albumId),
      title,
      url: url || '',
      thumbnailUrl: thumbnailUrl || '',
    });
  } catch (err) {
    console.error('POST /photos error:', err);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

// ─── PUT /photos/:id ────────────────────────────────────────
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { title, url, thumbnailUrl } = req.body;

    const fields = [];
    const values = [];
    if (title !== undefined)        { fields.push('title = ?');        values.push(title); }
    if (url !== undefined)          { fields.push('url = ?');          values.push(url); }
    if (thumbnailUrl !== undefined) { fields.push('thumbnailUrl = ?'); values.push(thumbnailUrl); }

    if (fields.length === 0) {
      return res.status(400).json({ error: 'No fields to update.' });
    }

    values.push(id);
    await pool.query(`UPDATE photos SET ${fields.join(', ')} WHERE id = ?`, values);

    const [rows] = await pool.query('SELECT * FROM photos WHERE id = ?', [id]);
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Photo not found.' });
    }
    res.json(rows[0]);
  } catch (err) {
    console.error('PUT /photos/:id error:', err);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

// ─── DELETE /photos/:id ─────────────────────────────────────
router.delete('/:id', async (req, res) => {
  try {
    const [result] = await pool.query('DELETE FROM photos WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Photo not found.' });
    }
    res.json({ message: 'Photo deleted.' });
  } catch (err) {
    console.error('DELETE /photos/:id error:', err);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

export default router;
