/* ============================================================
   src/pages/PhotosPage.jsx
   Progressive photo loading (12 at a time via _start + _limit).
   Route: /users/:userId/albums/:albumId/photos
   Added: CRUD for photos if the album belongs to the active user.
   ============================================================ */
import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getAlbumById, getPhotosByAlbum, createPhoto, updatePhoto, deletePhoto } from '../api/api';
import cache from '../cache/cache';
import Navbar from '../components/Layout/Navbar';

const PAGE_SIZE = 12;

export default function PhotosPage() {
  const { userId, albumId } = useParams();
  const { currentUser } = useAuth();
  const navigate = useNavigate();

  const [album, setAlbum] = useState(null);
  const [photos, setPhotos] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState('');

  /* ── Add / Edit form ── */
  const [showForm, setShowForm] = useState(false);
  const [editPhoto, setEditPhoto] = useState(null);
  const [form, setForm] = useState({ title: '', url: '' });
  const [saving, setSaving] = useState(false);

  const isMyProfile = String(currentUser.id) === String(userId);

  /* ── Initial load ── */
  useEffect(() => {
    setPhotos([]); setPage(1); setHasMore(true); setLoading(true);

    const albumKey = `album-${albumId}`;
    const albumPromise = cache.get(albumKey)
      ? Promise.resolve(cache.get(albumKey))
      : getAlbumById(albumId).then(d => { cache.set(albumKey, d); return d; });

    albumPromise
      .then(a => setAlbum(a))
      .catch(() => setError('Failed to load album.'));

    getPhotosByAlbum(albumId, 1, PAGE_SIZE)
      .then(data => {
        setPhotos(data);
        setPage(2);
        setHasMore(data.length === PAGE_SIZE);
      })
      .catch(() => setError('Failed to load photos.'))
      .finally(() => setLoading(false));
  }, [albumId]);

  /* ── Load more ── */
  const loadMore = async () => {
    setLoadingMore(true);
    try {
      const data = await getPhotosByAlbum(albumId, page, PAGE_SIZE);
      setPhotos(prev => [...prev, ...data]);
      setPage(p => p + 1);
      setHasMore(data.length === PAGE_SIZE);
    } catch { setError('Failed to load more photos.'); }
    finally { setLoadingMore(false); }
  };

  /* ── Add Photo ── */
  const handleAdd = async e => {
    e.preventDefault();
    if (!form.title.trim()) return;
    setSaving(true);
    try {
      const numId = Number(albumId);
      const thumbnailUrl = form.url.trim() || `https://picsum.photos/seed/${Math.random()}/150/150`;
      const p = await createPhoto({
        albumId: isNaN(numId) ? albumId : numId,
        title: form.title.trim(),
        thumbnailUrl: thumbnailUrl,
        url: form.url.trim() || `https://picsum.photos/seed/${Math.random()}/600/600`
      });
      setPhotos(prev => [p, ...prev]);
      setForm({ title: '', url: '' }); setShowForm(false);
    } catch { setError('Failed to add photo.'); }
    finally { setSaving(false); }
  };

  /* ── Edit Photo ── */
  const handleEdit = async e => {
    e.preventDefault();
    setSaving(true);
    try {
      const updates = { title: form.title.trim() };
      if (form.url.trim()) {
        updates.thumbnailUrl = form.url.trim();
        updates.url = form.url.trim();
      }
      await updatePhoto(editPhoto.id, updates);
      setPhotos(photos.map(x => String(x.id) === String(editPhoto.id) ? { ...x, ...updates } : x));
      setEditPhoto(null); setForm({ title: '', url: '' });
    } catch { setError('Failed to update photo.'); }
    finally { setSaving(false); }
  };

  /* ── Delete Photo ── */
  const handleDelete = async (id, e) => {
    e.stopPropagation();
    if (!confirm('Delete this photo?')) return;
    try {
      await deletePhoto(id);
      setPhotos(photos.filter(p => String(p.id) !== String(id)));
    } catch { setError('Failed to delete photo.'); }
  };

  const openEdit = (photo, e) => {
    e.stopPropagation();
    setEditPhoto(photo);
    setForm({ title: photo.title, url: photo.thumbnailUrl || '' });
    setShowForm(false);
  };

  if (loading) return <><Navbar /><div className="loading"><div className="spinner" /> Loading photos…</div></>;

  return (
    <div className="page-wrapper">
      <Navbar />
      <div className="page-content">
        <button className="back-link" onClick={() => navigate(`/users/${userId}/albums`)}>← Back to Albums</button>

        <div className="page-header animate-in" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <h1>📷 {album?.title || `Album #${albumId}`}</h1>
            <p>Showing {photos.length} photos{hasMore ? ' — scroll down to load more' : ' — all photos loaded'}</p>
          </div>
          {isMyProfile && (
            <button className="btn btn-primary" onClick={() => { setShowForm(s => !s); setEditPhoto(null); setForm({ title: '', url: '' }); }}>
              ＋ New Photo
            </button>
          )}
        </div>

        {error && <div className="error-banner">{error}</div>}

        {/* Add form */}
        {showForm && isMyProfile && (
          <div className="add-form animate-in" style={{ marginBottom: '2rem' }}>
            <h3>New Photo</h3>
            <form onSubmit={handleAdd}>
              <div className="form-group"><label>Title</label><input type="text" placeholder="Photo title…" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} autoFocus /></div>
              <div className="form-group"><label>Image URL (optional)</label><input type="text" placeholder="https://..." value={form.url} onChange={e => setForm(f => ({ ...f, url: e.target.value }))} /></div>
              <div style={{ display: 'flex', gap: '.8rem' }}>
                <button type="submit" className="btn btn-primary" style={{ width: 'auto' }} disabled={saving}>{saving ? '…' : 'Add Photo'}</button>
                <button type="button" className="btn btn-ghost" onClick={() => setShowForm(false)}>Cancel</button>
              </div>
            </form>
          </div>
        )}

        {/* Edit modal */}
        {editPhoto && isMyProfile && (
          <div className="modal-overlay" onClick={() => setEditPhoto(null)}>
            <div className="modal animate-in" onClick={e => e.stopPropagation()}>
              <h2>✏️ Edit Photo</h2>
              <form onSubmit={handleEdit}>
                <div className="form-group"><label>Title</label><input type="text" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} autoFocus /></div>
                <div className="form-group"><label>Image URL</label><input type="text" value={form.url} onChange={e => setForm(f => ({ ...f, url: e.target.value }))} /></div>
                <div className="modal-actions">
                  <button type="button" className="btn btn-secondary" onClick={() => setEditPhoto(null)}>Cancel</button>
                  <button type="submit" className="btn btn-primary" style={{ width: 'auto' }} disabled={saving}>{saving ? '…' : 'Save'}</button>
                </div>
              </form>
            </div>
          </div>
        )}

        <div className="photo-grid animate-in">
          {photos.map(photo => (
            <div key={photo.id} className="photo-card" style={{ display: 'flex', flexDirection: 'column' }}>
              <img
                src={photo.thumbnailUrl}
                alt={photo.title}
                loading="lazy"
                onError={e => { e.target.src = `https://picsum.photos/seed/${photo.id}/150/150`; }}
              />
              <div className="photo-caption" title={photo.title} style={{ flex: 1 }}>{photo.title}</div>
              
              {isMyProfile && (
                <div className="card-actions" style={{ padding: '0.5rem', background: 'var(--bg-input)', borderTop: '1px solid var(--border)', display: 'flex', gap: '0.5rem' }}>
                  <button className="btn btn-ghost btn-sm" onClick={e => openEdit(photo, e)}>✏️ Edit</button>
                  <button className="btn btn-danger btn-sm" onClick={e => handleDelete(photo.id, e)}>🗑️ Delete</button>
                </div>
              )}
            </div>
          ))}
        </div>

        {hasMore && (
          <button className="btn btn-secondary load-more-btn" onClick={loadMore} disabled={loadingMore}>
            {loadingMore ? <><span className="spinner" style={{ width: 18, height: 18, borderWidth: 2 }} /> Loading…</> : '⬇ Load More Photos'}
          </button>
        )}

        {!hasMore && photos.length > 0 && (
          <p style={{ textAlign: 'center', color: 'var(--text-muted)', marginTop: '2rem', fontSize: '.9rem' }}>
            ✅ All {photos.length} photos loaded
          </p>
        )}
      </div>
    </div>
  );
}
