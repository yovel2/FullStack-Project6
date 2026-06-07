/* ============================================================
   server/routes/todos.js
   GET    /todos?userId=X  — list todos for a user
   POST   /todos           — create a new todo
   PUT    /todos/:id       — update (toggle completed, edit title)
   DELETE /todos/:id       — delete a todo
   ============================================================ */

import { Router } from 'express';
import pool from '../db.js';

const router = Router();

// ─── GET /todos ─────────────────────────────────────────────
router.get('/', async (req, res) => {
  try {
    const { userId } = req.query;
    let query = 'SELECT * FROM todos';
    const params = [];

    if (userId) {
      query += ' WHERE userId = ?';
      params.push(userId);
    }

    query += ' ORDER BY id ASC';
    const [rows] = await pool.query(query, params);

    // Convert MySQL tinyint(1) → boolean
    const todos = rows.map(t => ({ ...t, completed: !!t.completed }));
    res.json(todos);
  } catch (err) {
    console.error('GET /todos error:', err);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

// ─── POST /todos ────────────────────────────────────────────
router.post('/', async (req, res) => {
  try {
    const { userId, title, completed = false } = req.body;
    if (!userId || !title) {
      return res.status(400).json({ error: 'userId and title are required.' });
    }

    const [result] = await pool.query(
      'INSERT INTO todos (userId, title, completed) VALUES (?, ?, ?)',
      [userId, title, completed]
    );

    res.status(201).json({
      id: result.insertId,
      userId: Number(userId),
      title,
      completed: !!completed,
    });
  } catch (err) {
    console.error('POST /todos error:', err);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

// ─── PUT /todos/:id ─────────────────────────────────────────
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { title, completed } = req.body;

    // Build dynamic SET clause
    const fields = [];
    const values = [];
    if (title !== undefined)     { fields.push('title = ?');     values.push(title); }
    if (completed !== undefined) { fields.push('completed = ?'); values.push(completed); }

    if (fields.length === 0) {
      return res.status(400).json({ error: 'No fields to update.' });
    }

    values.push(id);
    await pool.query(`UPDATE todos SET ${fields.join(', ')} WHERE id = ?`, values);

    const [rows] = await pool.query('SELECT * FROM todos WHERE id = ?', [id]);
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Todo not found.' });
    }

    const todo = rows[0];
    res.json({ ...todo, completed: !!todo.completed });
  } catch (err) {
    console.error('PUT /todos/:id error:', err);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

// ─── DELETE /todos/:id ──────────────────────────────────────
router.delete('/:id', async (req, res) => {
  try {
    const [result] = await pool.query('DELETE FROM todos WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Todo not found.' });
    }
    res.json({ message: 'Todo deleted.' });
  } catch (err) {
    console.error('DELETE /todos/:id error:', err);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

export default router;
