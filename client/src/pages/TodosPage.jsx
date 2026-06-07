/* ============================================================
   src/pages/TodosPage.jsx
   Full Todos CRUD + search + sort for the current user.
   ============================================================ */
import { useState, useEffect, useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import { getTodosByUser, createTodo, updateTodo, deleteTodo } from '../api/api';
import cache from '../cache/cache';
import Navbar from '../components/Layout/Navbar';

export default function TodosPage() {
  const { currentUser } = useAuth();
  const [todos, setTodos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('id');
  const [newTitle, setNewTitle] = useState('');
  const [adding, setAdding] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editTodoId, setEditTodoId] = useState(null);
  const [editTitle, setEditTitle] = useState('');

  /* ── Load todos (with caching) ── */
  useEffect(() => {
    const key = `todos-${currentUser.id}`;
    const cached = cache.get(key);
    if (cached) { setTodos(cached); setLoading(false); return; }
    getTodosByUser(currentUser.id)
      .then(data => { setTodos(data); cache.set(key, data); })
      .catch(() => setError('Failed to load todos.'))
      .finally(() => setLoading(false));
  }, [currentUser.id]);

  /* ── Filtered + sorted list ── */
  const displayed = useMemo(() => {
    let list = todos.filter(t => t.title.toLowerCase().includes(search.toLowerCase()));
    if (sortBy === 'id') list = [...list].sort((a, b) => a.id - b.id);
    else if (sortBy === 'title') list = [...list].sort((a, b) => a.title.localeCompare(b.title));
    else if (sortBy === 'status') list = [...list].sort((a, b) => Number(b.completed) - Number(a.completed));
    return list;
  }, [todos, search, sortBy]);

  /* ── Add ── */
  const handleAdd = async e => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    setAdding(true);
    try {
      const t = await createTodo({ userId: currentUser.id, title: newTitle.trim(), completed: false });
      const updated = [...todos, t];
      setTodos(updated);
      cache.set(`todos-${currentUser.id}`, updated);
      setNewTitle(''); setShowForm(false);
    } catch { setError('Failed to add todo.'); }
    finally { setAdding(false); }
  };

  /* ── Toggle ── */
  const handleToggle = async (todo) => {
    try {
      const updated = await updateTodo(todo.id, { completed: !todo.completed });
      const next = todos.map(t => t.id === todo.id ? updated : t);
      setTodos(next); cache.set(`todos-${currentUser.id}`, next);
    } catch { setError('Failed to update todo.'); }
  };

  /* ── Save Edit ── */
  const handleSaveEdit = async (todo) => {
    if (!editTitle.trim()) return;
    try {
      const updated = await updateTodo(todo.id, { title: editTitle.trim() });
      const next = todos.map(t => t.id === todo.id ? updated : t);
      setTodos(next); cache.set(`todos-${currentUser.id}`, next);
      setEditTodoId(null);
      setEditTitle('');
    } catch { setError('Failed to update todo.'); }
  };

  /* ── Delete ── */
  const handleDelete = async (id) => {
    try {
      await deleteTodo(id);
      const next = todos.filter(t => t.id !== id);
      setTodos(next); cache.set(`todos-${currentUser.id}`, next);
    } catch { setError('Failed to delete todo.'); }
  };

  if (loading) return <><Navbar /><div className="loading"><div className="spinner" /> Loading todos…</div></>;

  const done = todos.filter(t => t.completed).length;

  return (
    <div className="page-wrapper">
      <Navbar />
      <div className="page-content">
        <div className="page-header animate-in">
          <h1>✅ My Todos</h1>
          <p>{done} of {todos.length} completed</p>
        </div>

        {error && <div className="error-banner">{error}</div>}

        {/* Add form toggle */}
        {!showForm
          ? <button className="add-form-toggle" onClick={() => setShowForm(true)}>＋ Add new todo</button>
          : (
            <div className="add-form animate-in">
              <h3>New Todo</h3>
              <form onSubmit={handleAdd} style={{ display: 'flex', gap: '.8rem' }}>
                <input className="search-input" style={{ flex: 1 }} placeholder="What needs to be done?" value={newTitle}
                  onChange={e => setNewTitle(e.target.value)} autoFocus />
                <button type="submit" className="btn btn-primary" style={{ width: 'auto' }} disabled={adding}>
                  {adding ? '…' : 'Add'}
                </button>
                <button type="button" className="btn btn-ghost" onClick={() => setShowForm(false)}>Cancel</button>
              </form>
            </div>
          )
        }

        {/* Toolbar */}
        <div className="toolbar">
          <input className="search-input" placeholder="🔍 Search todos…" value={search} onChange={e => setSearch(e.target.value)} />
          <select className="sort-select" value={sortBy} onChange={e => setSortBy(e.target.value)}>
            <option value="id">Sort by ID</option>
            <option value="title">Sort by Title</option>
            <option value="status">Sort by Status</option>
          </select>
        </div>

        {/* List */}
        {displayed.length === 0
          ? <div className="empty-state"><div className="empty-state-icon">📋</div><p>No todos found.</p></div>
          : (
            <div className="todo-list animate-in">
              {displayed.map(todo => (
                <div key={todo.id} className={`todo-item ${todo.completed ? 'completed' : ''}`}>
                  <input type="checkbox" className="todo-checkbox" checked={todo.completed}
                    onChange={() => handleToggle(todo)} id={`todo-${todo.id}`} />
                  
                  {editTodoId === todo.id ? (
                    <div style={{ flex: 1, display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                      <input 
                        type="text" 
                        value={editTitle} 
                        onChange={e => setEditTitle(e.target.value)}
                        style={{ flex: 1, padding: '0.3rem', borderRadius: '4px', border: '1px solid var(--border)' }}
                        autoFocus
                      />
                      <button className="btn btn-success btn-sm" onClick={() => handleSaveEdit(todo)}>Save</button>
                      <button className="btn btn-ghost btn-sm" onClick={() => setEditTodoId(null)}>Cancel</button>
                    </div>
                  ) : (
                    <>
                      <label className="todo-title" htmlFor={`todo-${todo.id}`}>{todo.title}</label>
                      <span className="todo-id">#{todo.id}</span>
                      <span className={`badge ${todo.completed ? 'badge-success' : 'badge-warning'}`}>
                        {todo.completed ? 'Done' : 'Pending'}
                      </span>
                      <button className="btn-icon" title="Edit" onClick={() => { setEditTodoId(todo.id); setEditTitle(todo.title); }}>✏️</button>
                      <button className="btn-icon" title="Delete" onClick={() => handleDelete(todo.id)}>🗑️</button>
                    </>
                  )}
                </div>
              ))}
            </div>
          )
        }
      </div>
    </div>
  );
}
