/* ============================================================
   server/server.js
   Express entry point — mounts all route modules and
   configures CORS for the Vite dev server.
   ============================================================ */

import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

// Route modules
import authRoutes     from './routes/auth.js';
import usersRoutes    from './routes/users.js';
import todosRoutes    from './routes/todos.js';
import postsRoutes    from './routes/posts.js';
import commentsRoutes from './routes/comments.js';
import albumsRoutes   from './routes/albums.js';
import photosRoutes   from './routes/photos.js';

dotenv.config();

const app  = express();
const PORT = process.env.PORT || 5000;

// ─── Middleware ──────────────────────────────────────────────
app.use(cors({
  origin: ['http://localhost:5173', 'http://127.0.0.1:5173'],
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  credentials: true,
}));
app.use(express.json());

// ─── Routes ─────────────────────────────────────────────────
app.use('/',       authRoutes);
app.use('/users',  usersRoutes);
app.use('/todos',  todosRoutes);
app.use('/posts',  postsRoutes);
app.use('/',       commentsRoutes);   // handles /comments AND /posts/:postId/comments
app.use('/albums', albumsRoutes);
app.use('/photos', photosRoutes);

// ─── Health check ───────────────────────────────────────────
app.get('/health', (_req, res) => res.json({ status: 'ok' }));

// ─── 404 catch-all ──────────────────────────────────────────
app.use((_req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// ─── Start ──────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
});
