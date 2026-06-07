/* ============================================================
   src/pages/AlbumsPage.jsx
   Lists the current user's albums.
   Route: /users/:userId/albums
   Added: Search (title, id), Create new album.
   ============================================================ */
import { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getAlbumsByUser, createAlbum } from '../api/api';
import cache from '../cache/cache';
import Navbar from '../components/Layout/Navbar';

export default function AlbumsPage() {
  const { userId } = useParams();
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const [albums, setAlbums] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  /* ── Search ── */
  const [searchTerm, setSearchTerm] = useState('');
  const [searchBy, setSearchBy] = useState('title'); // 'title' | 'id'

  /* ── Add form ── */
  const [showForm, setShowForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [saving, setSaving] = useState(false);

  const isMyProfile = String(currentUser.id) === String(userId);

  /* ── Load albums ── */
  const loadAlbums = async () => {
    setLoading(true);
    const key = `albums-${userId}`;
    const cached = cache.get(key);
    if (cached) { setAlbums(cached); setLoading(false); return; }
    try {
      const data = await getAlbumsByUser(userId);
      setAlbums(data); cache.set(key, data);
    } catch { setError('Failed to load albums.'); }
    finally { setLoading(false); }
  };

  useEffect(() => { loadAlbums(); }, [userId]);

  /* ── Filtered albums (search) ── */
  const filteredAlbums = useMemo(() => {
    if (!searchTerm.trim()) return albums;
    const q = searchTerm.trim().toLowerCase();
    if (searchBy === 'id') {
      return albums.filter(a => String(a.id).toLowerCase().includes(q));
    }
    return albums.filter(a => a.title.toLowerCase().includes(q));
  }, [albums, searchTerm, searchBy]);

  /* ── Add album ── */
  const handleAdd = async e => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    setSaving(true);
    try {
      const numId = Number(userId);
      const a = await createAlbum({ userId: isNaN(numId) ? userId : numId, title: newTitle.trim() });
      cache.invalidate(`albums-${userId}`);
      setAlbums(prev => [a, ...prev]);
      setNewTitle(''); setShowForm(false);
    } catch { setError('Failed to create album.'); }
    finally { setSaving(false); }
  };

  if (loading) return <><Navbar /><div className="loading"><div className="spinner" /> Loading albums…</div></>;

  return (
    <div className="page-wrapper">
      <Navbar />
      <div className="page-content">
        <div className="page-header animate-in">
          <h1>🖼️ {isMyProfile ? 'My Albums' : `User #${userId}'s Albums`}</h1>
          <p>{filteredAlbums.length} albums</p>
        </div>

        {error && <div className="error-banner">{error}</div>}

        {/* Toolbar: Search + Add */}
        <div className="toolbar" style={{ flexWrap: 'wrap', gap: '1rem', marginBottom: '1.2rem' }}>
          <div className="search-bar" style={{ display: 'flex', gap: '.5rem', flex: 2, minWidth: '250px' }}>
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
              placeholder={searchBy === 'id' ? 'Search by album ID…' : 'Search by title…'}
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              style={{
                flex: 1, background: 'var(--bg-input)', border: '1px solid var(--border)',
                borderRadius: '8px', color: 'var(--text)', padding: '.5rem .8rem',
                fontSize: '.9rem',
              }}
            />
          </div>
          {isMyProfile && (
            <button className="add-form-toggle" style={{ flex: 1, marginBottom: 0, minWidth: '120px' }} onClick={() => setShowForm(s => !s)}>
              ＋ New Album
            </button>
          )}
        </div>

        {/* Add form */}
        {showForm && isMyProfile && (
          <div className="add-form animate-in">
            <h3>New Album</h3>
            <form onSubmit={handleAdd}>
              <div className="form-group">
                <label>Title</label>
                <input type="text" placeholder="Album title…" value={newTitle} onChange={e => setNewTitle(e.target.value)} autoFocus />
              </div>
              <div style={{ display: 'flex', gap: '.8rem' }}>
                <button type="submit" className="btn btn-primary" style={{ width: 'auto' }} disabled={saving}>{saving ? '…' : 'Create'}</button>
                <button type="button" className="btn btn-ghost" onClick={() => setShowForm(false)}>Cancel</button>
              </div>
            </form>
          </div>
        )}

        {filteredAlbums.length === 0
          ? <div className="empty-state"><div className="empty-state-icon">📁</div><p>{searchTerm ? 'No albums match your search.' : 'No albums found.'}</p></div>
          : (
            <div className="card-grid animate-in">
              {filteredAlbums.map(album => (
                <div key={album.id} className="album-card"
                  onClick={() => navigate(`/users/${userId}/albums/${album.id}/photos`)}>
                  {/* Deterministic preview image based on album id */}
                  <img
                    className="album-thumb"
                    src={`https://picsum.photos/seed/album${album.id}/400/225`}
                    alt={album.title}
                    loading="lazy"
                  />
                  <div className="album-title">#{album.id} — {album.title}</div>
                </div>
              ))}
            </div>
          )
        }
      </div>
    </div>
  );
}
