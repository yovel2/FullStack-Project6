/* ============================================================
   src/pages/PostDetailPage.jsx
   Shows one post + its comments.
   Users can add, edit, delete their own comments (matched by email).
   ============================================================ */
import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getPostById, getCommentsByPost, createComment, updateComment, deleteComment } from '../api/api';
import cache from '../cache/cache';
import Navbar from '../components/Layout/Navbar';

export default function PostDetailPage() {
  const { postId } = useParams();
  const { currentUser } = useAuth();
  const navigate = useNavigate();

  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [newComment, setNewComment] = useState('');
  const [editComment, setEditComment] = useState(null);
  const [editBody, setEditBody] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const postKey = `post-${postId}`;
    const commKey = `comments-${postId}`;
    Promise.all([
      cache.get(postKey) ? Promise.resolve(cache.get(postKey)) : getPostById(postId).then(d => { cache.set(postKey, d); return d; }),
      cache.get(commKey) ? Promise.resolve(cache.get(commKey)) : getCommentsByPost(postId).then(d => { cache.set(commKey, d); return d; }),
    ])
      .then(([p, c]) => { setPost(p); setComments(c); })
      .catch(() => setError('Failed to load post.'))
      .finally(() => setLoading(false));
  }, [postId]);

  const isMyComment = (c) => c.email === currentUser.email;

  /* ── Add comment ── */
  const handleAddComment = async e => {
    e.preventDefault();
    if (!newComment.trim()) return;
    setSaving(true);
    try {
      const c = await createComment({ postId: Number(postId), name: currentUser.name, email: currentUser.email, body: newComment.trim() });
      const next = [...comments, c];
      setComments(next); cache.set(`comments-${postId}`, next);
      setNewComment('');
    } catch { setError('Failed to add comment.'); }
    finally { setSaving(false); }
  };

  /* ── Edit comment ── */
  const handleEditComment = async e => {
    e.preventDefault();
    setSaving(true);
    try {
      const updated = await updateComment(editComment.id, { body: editBody, email: currentUser.email });
      const next = comments.map(c => c.id === editComment.id ? { ...c, body: editBody } : c);
      setComments(next); cache.set(`comments-${postId}`, next);
      setEditComment(null); setEditBody('');
    } catch { setError('Failed to update comment.'); }
    finally { setSaving(false); }
  };

  /* ── Delete comment ── */
  const handleDeleteComment = async (id) => {
    if (!confirm('Delete this comment?')) return;
    try {
      await deleteComment(id, currentUser.email);
      const next = comments.filter(c => c.id !== id);
      setComments(next); cache.set(`comments-${postId}`, next);
    } catch { setError('Failed to delete comment.'); }
  };

  if (loading) return <><Navbar /><div className="loading"><div className="spinner" /> Loading…</div></>;
  if (!post) return <><Navbar /><div className="page-content"><div className="error-banner">Post not found.</div></div></>;

  return (
    <div className="page-wrapper">
      <Navbar />
      <div className="page-content">
        <button className="back-link" onClick={() => navigate('/posts')}>← Back to Posts</button>

        {error && <div className="error-banner">{error}</div>}

        <div className="post-detail animate-in">
          <div style={{ display: 'flex', gap: '.8rem', alignItems: 'flex-start', marginBottom: '1rem' }}>
            <span className={`badge ${String(post.userId) === String(currentUser.id) ? 'badge-info' : 'badge-warning'}`}>
              {String(post.userId) === String(currentUser.id) ? '👤 Your Post' : `User #${post.userId}`}
            </span>
          </div>
          <h1 className="post-detail-title">{post.title}</h1>
          <p style={{ color: 'var(--text-muted)', lineHeight: 1.8 }}>{post.body}</p>

          <hr className="divider" />

          {/* Comments */}
          <div className="comment-list">
            <h2 style={{ fontSize: '1.1rem', marginBottom: '1.2rem' }}>💬 Comments ({comments.length})</h2>

            {/* Add comment form */}
            <div className="add-form" style={{ marginBottom: '1.5rem' }}>
              <form onSubmit={handleAddComment}>
                <div className="form-group">
                  <label>Add a comment as <strong>{currentUser.name}</strong></label>
                  <textarea rows={3} placeholder="Share your thoughts…" value={newComment}
                    onChange={e => setNewComment(e.target.value)} style={{ resize: 'vertical' }} />
                </div>
                <button type="submit" className="btn btn-primary" style={{ width: 'auto' }} disabled={saving}>
                  {saving ? '…' : 'Post Comment'}
                </button>
              </form>
            </div>

            {comments.length === 0 && <div className="empty-state"><p>No comments yet. Be the first!</p></div>}

            {comments.map(comment => (
              <div key={comment.id} className="comment-item animate-in">
                {editComment?.id === comment.id ? (
                  <form onSubmit={handleEditComment}>
                    <textarea rows={3} value={editBody} onChange={e => setEditBody(e.target.value)}
                      style={{ width: '100%', background: 'var(--bg-input)', border: '1px solid var(--border)', borderRadius: '6px', color: 'var(--text)', padding: '.6rem', resize: 'vertical', marginBottom: '.6rem' }} />
                    <div style={{ display: 'flex', gap: '.5rem' }}>
                      <button type="submit" className="btn btn-success btn-sm" disabled={saving}>{saving ? '…' : 'Save'}</button>
                      <button type="button" className="btn btn-ghost btn-sm" onClick={() => setEditComment(null)}>Cancel</button>
                    </div>
                  </form>
                ) : (
                  <>
                    <div className="comment-name">{comment.name}</div>
                    <div className="comment-email">{comment.email}</div>
                    <div className="comment-body">{comment.body}</div>
                    {isMyComment(comment) && (
                      <div className="card-actions" style={{ marginTop: '.6rem' }}>
                        <button className="btn btn-ghost btn-sm" onClick={() => { setEditComment(comment); setEditBody(comment.body); }}>✏️ Edit</button>
                        <button className="btn btn-danger btn-sm" onClick={() => handleDeleteComment(comment.id)}>🗑️ Delete</button>
                      </div>
                    )}
                  </>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
