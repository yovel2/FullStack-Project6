/* ============================================================
   src/api/api.js
   Central API layer — all fetch calls go through here.
   Base URL points to Express server on port 5000.
   ============================================================ */

const BASE_URL = 'http://localhost:5000';

/** Generic request helper */
async function request(path, options = {}) {
  const response = await fetch(`${BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: response.statusText }));
    throw new Error(error.error || `API Error ${response.status}`);
  }
  // DELETE returns 200 with a message
  const text = await response.text();
  return text ? JSON.parse(text) : null;
}

// ─── Auth ────────────────────────────────────────────────────
export const login = (username, password) =>
  request('/login', { method: 'POST', body: JSON.stringify({ username, password }) });

export const register = (data) =>
  request('/register', { method: 'POST', body: JSON.stringify(data) });

// ─── Users ───────────────────────────────────────────────────
export const getUsers = () => request('/users');
export const getUserById = (id) => request(`/users/${id}`);
export const getUsersByUsername = (username) =>
  request(`/users?username=${encodeURIComponent(username)}`);

// ─── Todos ───────────────────────────────────────────────────
export const getTodosByUser = (userId) => request(`/todos?userId=${userId}`);
export const createTodo = (data) =>
  request('/todos', { method: 'POST', body: JSON.stringify(data) });
export const updateTodo = (id, data) =>
  request(`/todos/${id}`, { method: 'PUT', body: JSON.stringify(data) });
export const deleteTodo = (id) =>
  request(`/todos/${id}`, { method: 'DELETE' });

// ─── Posts ───────────────────────────────────────────────────
export const getAllPosts = () => request('/posts');
export const getPostsByUser = (userId) => request(`/posts?userId=${userId}`);
export const getPostById = (id) => request(`/posts/${id}`);
export const createPost = (data) =>
  request('/posts', { method: 'POST', body: JSON.stringify(data) });
export const updatePost = (id, data) =>
  request(`/posts/${id}`, { method: 'PUT', body: JSON.stringify(data) });
export const deletePost = (id, userId) =>
  request(`/posts/${id}`, { method: 'DELETE', body: JSON.stringify({ userId }) });

// ─── Comments ────────────────────────────────────────────────
export const getCommentsByPost = (postId) => request(`/posts/${postId}/comments`);
export const createComment = (data) =>
  request('/comments', { method: 'POST', body: JSON.stringify(data) });
export const updateComment = (id, data) =>
  request(`/comments/${id}`, { method: 'PUT', body: JSON.stringify(data) });
export const deleteComment = (id, email) =>
  request(`/comments/${id}`, { method: 'DELETE', body: JSON.stringify({ email }) });

// ─── Albums ──────────────────────────────────────────────────
export const getAlbumsByUser = (userId) => request(`/albums?userId=${userId}`);
export const getAlbumById = (id) => request(`/albums/${id}`);
export const createAlbum = (data) =>
  request('/albums', { method: 'POST', body: JSON.stringify(data) });

// ─── Photos (paginated) ──────────────────────────────────────
/** Fetches a page of photos for an album.
 *  page = 1-based index, limit = page size.
 */
export const getPhotosByAlbum = (albumId, page = 1, limit = 12) =>
  request(`/photos?albumId=${albumId}&page=${page}&limit=${limit}`);
export const createPhoto = (data) =>
  request('/photos', { method: 'POST', body: JSON.stringify(data) });
export const updatePhoto = (id, data) =>
  request(`/photos/${id}`, { method: 'PUT', body: JSON.stringify(data) });
export const deletePhoto = (id) =>
  request(`/photos/${id}`, { method: 'DELETE' });
