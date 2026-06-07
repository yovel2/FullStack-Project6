/* ============================================================
   src/pages/InfoPage.jsx
   Displays the logged-in user's full profile.
   ============================================================ */
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Layout/Navbar';

export default function InfoPage() {
  const { currentUser: u } = useAuth();

  return (
    <div className="page-wrapper">
      <Navbar />
      <div className="page-content">
        <div className="page-header animate-in">
          <h1>👤 My Profile</h1>
          <p>Your account information</p>
        </div>

        <div className="info-grid animate-in">
          <div className="info-section">
            <h3>Personal</h3>
            <div className="info-row"><span className="info-label">Full Name</span><span className="info-value">{u?.name}</span></div>
            <div className="info-row"><span className="info-label">Username</span><span className="info-value">@{u?.username}</span></div>
            <div className="info-row"><span className="info-label">Email</span><span className="info-value">{u?.email}</span></div>
            <div className="info-row"><span className="info-label">Phone</span><span className="info-value">{u?.phone}</span></div>
            <div className="info-row"><span className="info-label">Website</span><span className="info-value">{u?.website}</span></div>
          </div>

          <div className="info-section">
            <h3>Address</h3>
            <div className="info-row"><span className="info-label">Street</span><span className="info-value">{u?.address?.street} {u?.address?.suite}</span></div>
            <div className="info-row"><span className="info-label">City</span><span className="info-value">{u?.address?.city}</span></div>
            <div className="info-row"><span className="info-label">Zipcode</span><span className="info-value">{u?.address?.zipcode}</span></div>
          </div>

          <div className="info-section">
            <h3>Company</h3>
            <div className="info-row"><span className="info-label">Name</span><span className="info-value">{u?.company?.name}</span></div>
            <div className="info-row"><span className="info-label">Catch Phrase</span><span className="info-value">{u?.company?.catchPhrase}</span></div>
            <div className="info-row"><span className="info-label">BS</span><span className="info-value">{u?.company?.bs}</span></div>
          </div>

          <div className="info-section">
            <h3>Account</h3>
            <div className="info-row"><span className="info-label">User ID</span><span className="info-value">#{u?.id}</span></div>
          </div>
        </div>
      </div>
    </div>
  );
}
