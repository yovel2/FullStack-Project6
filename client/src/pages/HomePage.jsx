/* ============================================================
   src/pages/HomePage.jsx
   Displays welcome message and navigation cards.
   ============================================================ */
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Layout/Navbar';

const NAV_ITEMS = [
  { icon: '👤', title: 'My Info', desc: 'View your profile details', path: '/info' },
  { icon: '✅', title: 'Todos', desc: 'Manage your tasks', path: '/todos' },
  { icon: '📝', title: 'Posts', desc: 'Browse and write posts', path: '/posts' },
];

export default function HomePage() {
  const { currentUser } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="page-wrapper">
      <Navbar />
      <div className="page-content">
        <div className="home-hero animate-in">
          <h1>Welcome, {currentUser?.name} 👋</h1>
          <p>What would you like to do today?</p>

          <div className="home-cards">
            {NAV_ITEMS.map(item => (
              <div key={item.path} className="home-card" onClick={() => navigate(item.path)}>
                <div className="home-card-icon">{item.icon}</div>
                <div className="home-card-title">{item.title}</div>
                <div className="home-card-desc">{item.desc}</div>
              </div>
            ))}
            <div className="home-card" onClick={() => navigate(`/users/${currentUser?.id}/albums`)}>
              <div className="home-card-icon">🖼️</div>
              <div className="home-card-title">Albums</div>
              <div className="home-card-desc">Browse your photo albums</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
