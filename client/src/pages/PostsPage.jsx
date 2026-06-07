/* ============================================================
   src/pages/PostsPage.jsx
   Posts list with two views: My Posts / All Posts.
   - Overview: shows id + title only
   - Search by id or title
   - CRUD (add / edit / delete) only on own posts
   - Select a post to highlight it and show its body
   - Button to view comments for each selected post
   ============================================================ */
import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getAllPosts, getPostsByUser, createPost, updatePost, deletePost } from '../api/api';
import cache from '../cache/cache';
import Navbar from '../components/Layout/Navbar';

export default function PostsPage() {
  const { currentUser } = useAuth();
  const navigate = useNavigate();

  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  /* ── Filter: mine / all ── */
  const [filter, setFilter] = useState('mine');

  /* ── Search ── */
  const [searchTerm, setSearchTerm] = useState('');
  const [searchBy, setSearchBy] = useState('title'); // 'title' | 'id'

  /* ── Selected post ── */
  const [selectedPostId, setSelectedPostId] = useState(null);

  /* ── Add / Edit form ── */
  const [showForm, setShowForm] = useState(false);
  const [editPost, setEditPost] = useState(null);
  const [form, setForm] = useState({ title: '', body: '' });
  const [saving, setSaving] = useState(false);

  const uid = currentUser.id;
  // Helper to compare userId regardless of type (number vs string)
  const isMyPost = (post) => String(post.userId) === String(uid);

  /* ── Load posts ── */
  const loadPosts = async (f) => {
    setLoading(true);
    const key = f === 'mine' ? `posts-user-${uid}` : 'posts-all';
    const cached = cache.get(key);
    if (cached) { setPosts(cached); setLoading(false); return; }
    try {
      const data = f === 'mine' ? await getPostsByUser(uid) : await getAllPosts();
      setPosts(data); cache.set(key, data);
    } catch { setError('Failed to load posts.'); }
    finally { setLoading(false); }
  };

  useEffect(() => {
    setSelectedPostId(null);
    setSearchTerm('');
    loadPosts(filter);
  }, [filter]);

  /* ── Filtered posts (search) ── */
  const filteredPosts = useMemo(() => {
    if (!searchTerm.trim()) return posts;
    const q = searchTerm.trim().toLowerCase();
    if (searchBy === 'id') {
      return posts.filter(p => String(p.id).toLowerCase().includes(q));
    }
    return posts.filter(p => p.title.toLowerCase().includes(q));
  }, [posts, searchTerm, searchBy]);

  /* ── Add post ── */
  const handleAdd = async e => {
    e.preventDefault();
    if (!form.title.trim() || !form.body.trim()) return;
    setSaving(true);
    try {
      const numId = Number(uid);
      const p = await createPost({ userId: isNaN(numId) ? uid : numId, ...form });
      cache.invalidate(`posts-user-${uid}`);
      cache.invalidate('posts-all');
      setPosts(prev => [p, ...prev]);
      setForm({ title: '', body: '' }); setShowForm(false);
    } catch { setError('Failed to create post.'); }
    finally { setSaving(false); }
  };

  /* ── Edit post ── */
  const handleEdit = async e => {
    e.preventDefault();
    setSaving(true);
    try {
      await updatePost(editPost.id, form);
      const next = posts.map(x => String(x.id) === String(editPost.id) ? { ...x, ...form } : x);
      setPosts(next);
      cache.invalidate(`posts-user-${uid}`);
      cache.invalidate('posts-all');
      setEditPost(null); setForm({ title: '', body: '' });
    } catch { setError('Failed to update post.'); }
    finally { setSaving(false); }
  };

  /* ── Delete post ── */
  const handleDelete = async (id, e) => {
    e.stopPropagation();
    if (!confirm('Delete this post?')) return;
    try {
      await deletePost(id, uid);
      const next = posts.filter(p => String(p.id) !== String(id));
      setPosts(next);
      cache.invalidate(`posts-user-${uid}`);
      cache.invalidate('posts-all');
      if (String(selectedPostId) === String(id)) setSelectedPostId(null);
    } catch { setError('Failed to delete post.'); }
  };

  const openEdit = (post, e) => {
    e.stopPropagation();
    setEditPost(post); setForm({ title: post.title, body: post.body }); setShowForm(false);
  };

  const toggleSelect = (postId) => {
    setSelectedPostId(prev => String(prev) === String(postId) ? null : postId);
  };

  if (loading) return <><Navbar /><div className="loading"><div className="spinner" /> Loading posts…</div></>;

  return (
    <div className="page-wrapper">
      <Navbar />
      <div className="page-content">
        <div className="page-header animate-in">
          <h1>📝 Posts</h1>
          <p>{filteredPosts.length} posts {filter === 'mine' ? 'by you' : 'total'}</p>
        </div>

        {error && <div className="error-banner">{error}</div>}

        {/* Filter tabs */}
        <div className="toolbar" style={{ flexWrap: 'wrap' }}>
          <div className="filter-tabs">
            <button className={`filter-tab ${filter === 'mine' ? 'active' : ''}`} onClick={() => setFilter('mine')}>👤 My Posts</button>
            <button className={`filter-tab ${filter === 'all' ? 'active' : ''}`} onClick={() => setFilter('all')}>🌐 All Posts</button>
          </div>
          <button className="add-form-toggle" style={{ flex: 1, marginBottom: 0, minWidth: '120px' }} onClick={() => { setShowForm(s => !s); setEditPost(null); setForm({ title: '', body: '' }); }}>
            ＋ New Post
          </button>
        </div>

        {/* Search bar */}
        <div style={{ display: 'flex', gap: '.5rem', marginBottom: '1.2rem' }}>
          <select
            value={searchBy}
            onChange={e => setSearchBy(e.target.value)}
            style={{
              background: 'var(--bg-input)', border: '1px solid var(--border)',
              borderRadius: '8px', color: 'var(--text)', padding: '.5rem .7rem',
              fontSize: '.9rem', cursor: 'pointer',
            }}
          >
            <option value="title">🔍 By Title</option>
            <option value="id">🔍 By ID</option>
          </select>
          <input
            type="text"
            placeholder={searchBy === 'id' ? 'Search by post ID…' : 'Search by title…'}
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            style={{
              flex: 1, background: 'var(--bg-input)', border: '1px solid var(--border)',
              borderRadius: '8px', color: 'var(--text)', padding: '.5rem .8rem',
              fontSize: '.9rem',
            }}
          />
        </div>

        {/* Add form */}
        {showForm && (
          <div className="add-form animate-in">
            <h3>New Post</h3>
            <form onSubmit={handleAdd}>
              <div className="form-group"><label>Title</label><input type="text" placeholder="Post title…" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} autoFocus /></div>
              <div className="form-group"><label>Body</label><textarea rows={4} placeholder="What's on your mind?" value={form.body} onChange={e => setForm(f => ({ ...f, body: e.target.value }))} style={{ resize: 'vertical' }} /></div>
              <div style={{ display: 'flex', gap: '.8rem' }}>
                <button type="submit" className="btn btn-primary" style={{ width: 'auto' }} disabled={saving}>{saving ? '…' : 'Publish'}</button>
                <button type="button" className="btn btn-ghost" onClick={() => setShowForm(false)}>Cancel</button>
              </div>
            </form>
          </div>
        )}

        {/* Edit modal */}
        {editPost && (
          <div className="modal-overlay" onClick={() => setEditPost(null)}>
            <div className="modal animate-in" onClick={e => e.stopPropagation()}>
              <h2>✏️ Edit Post</h2>
              <form onSubmit={handleEdit}>
                <div className="form-group"><label>Title</label><input type="text" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} autoFocus /></div>
                <div className="form-group"><label>Body</label><textarea rows={4} value={form.body} onChange={e => setForm(f => ({ ...f, body: e.target.value }))} style={{ resize: 'vertical' }} /></div>
                <div className="modal-actions">
                  <button type="button" className="btn btn-secondary" onClick={() => setEditPost(null)}>Cancel</button>
                  <button type="submit" className="btn btn-primary" style={{ width: 'auto' }} disabled={saving}>{saving ? '…' : 'Save'}</button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Post list — overview mode: id + title only */}
        {filteredPosts.length === 0
          ? <div className="empty-state"><div className="empty-state-icon">📭</div><p>{searchTerm ? 'No posts match your search.' : 'No posts found.'}</p></div>
          : (
            <div className="card-grid animate-in">
              {filteredPosts.map(post => {
                const isSelected = String(selectedPostId) === String(post.id);
                const mine = isMyPost(post);
                return (
                  <div
                    key={post.id}
                    className={`post-card ${isSelected ? 'post-card-selected' : ''}`}
                    onClick={() => toggleSelect(post.id)}
                    style={isSelected ? {
                      border: '2px solid var(--primary)',
                      boxShadow: '0 0 16px rgba(99,102,241,0.25)',
                    } : {}}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '.3rem' }}>
                      <span className="post-card-id" style={{ fontSize: '.78rem', color: 'var(--text-muted)' }}>
                        ID: {post.id}
                      </span>
                      {filter === 'all' && (
                        <span style={{
                          fontSize: '.72rem', padding: '.15rem .5rem', borderRadius: '999px',
                          background: mine ? 'rgba(99,102,241,0.15)' : 'rgba(255,255,255,0.06)',
                          color: mine ? 'var(--primary)' : 'var(--text-muted)',
                        }}>
                          {mine ? '👤 You' : `User #${post.userId}`}
                        </span>
                      )}
                    </div>
                    <div className="post-card-title">{post.title}</div>

                    {/* Show body + actions only when selected */}
                    {isSelected && (
                      <>
                        <div className="post-card-body" style={{ marginTop: '.6rem' }}>{post.body}</div>
                        <div style={{ display: 'flex', gap: '.5rem', marginTop: '.8rem', flexWrap: 'wrap' }}>
                          <button className="btn btn-ghost btn-sm" onClick={e => { e.stopPropagation(); navigate(`/posts/${post.id}`); }}>
                            💬 Comments
                          </button>
                          {mine && (
                            <>
                              <button className="btn btn-ghost btn-sm" onClick={e => openEdit(post, e)}>✏️ Edit</button>
                              <button className="btn btn-danger btn-sm" onClick={e => handleDelete(post.id, e)}>🗑️ Delete</button>
                            </>
                          )}
                        </div>
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          )
        }
      </div>
    </div>
  );
}
