/* ============================================================
   src/pages/RegisterPage.jsx
   Two-step registration:
   Step 1 — verify username uniqueness + password match
   Step 2 — fill full profile, POST to /register
   ============================================================ */
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getUsersByUsername, register as apiRegister } from '../api/api';

const EMPTY_PROFILE = {
  name: '', email: '', phone: '', website: '',
  address: { street: '', city: '', zipcode: '' },
  company: { name: '' },
};

export default function RegisterPage() {
  const { login } = useAuth();
  const [step, setStep] = useState(1);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirm, setPasswordConfirm] = useState('');
  const [profile, setProfile] = useState(EMPTY_PROFILE);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  /* ── Step 1: check uniqueness + password match ── */
  const handleCheckStep1 = async e => {
    e.preventDefault();
    setError('');
    if (!username.trim()) { setError('Please enter a username.'); return; }
    if (!password.trim()) { setError('Please enter a password.'); return; }
    if (password !== passwordConfirm) { setError('Passwords do not match.'); return; }
    setLoading(true);
    try {
      const existing = await getUsersByUsername(username.trim());
      if (existing.length > 0) { setError('Username already taken. Choose another.'); return; }
      setStep(2);
    } catch {
      setError('Connection error. Is the server running?');
    } finally { setLoading(false); }
  };

  /* ── Profile field helpers ── */
  const set = (field, value) => setProfile(p => ({ ...p, [field]: value }));
  const setAddr = (field, value) => setProfile(p => ({ ...p, address: { ...p.address, [field]: value } }));
  const setComp = (field, value) => setProfile(p => ({ ...p, company: { ...p.company, [field]: value } }));

  /* ── Step 2: submit ── */
  const handleRegister = async e => {
    e.preventDefault();
    setError('');
    const { name, email, phone } = profile;
    if (!name || !email || !phone) { setError('Please fill in all required fields.'); return; }
    setLoading(true);
    try {
      const newUser = await apiRegister({
        username: username.trim(),
        password: password.trim(),
        ...profile,
      });
      login(newUser, '/home');
    } catch (err) {
      setError(err.message || 'Failed to create account. Try again.');
    } finally { setLoading(false); }
  };

  return (
    <div className="auth-page">
      <div className="auth-card animate-in">
        <div className="auth-logo">🚀</div>
        <h1>Create Account</h1>
        <p className="subtitle">Step {step} of 2 — {step === 1 ? 'Choose a username' : 'Complete your profile'}</p>

        {/* Step indicator */}
        <div className="step-indicator">
          <div className={`step ${step >= 1 ? (step > 1 ? 'done' : 'active') : ''}`}>1</div>
          <div className={`step-line ${step > 1 ? 'done' : ''}`} />
          <div className={`step ${step === 2 ? 'active' : ''}`}>2</div>
        </div>

        {error && <div className="error-banner">{error}</div>}

        {step === 1 && (
          <form onSubmit={handleCheckStep1}>
            <div className="form-group">
              <label htmlFor="reg-username">Username</label>
              <input id="reg-username" type="text" placeholder="Choose a unique username" value={username}
                onChange={e => setUsername(e.target.value)} autoFocus />
            </div>
            <div className="form-group">
              <label htmlFor="reg-password">Password</label>
              <input id="reg-password" type="password" placeholder="Enter your password" value={password}
                onChange={e => setPassword(e.target.value)} />
            </div>
            <div className="form-group">
              <label htmlFor="reg-password-confirm">Confirm Password</label>
              <input id="reg-password-confirm" type="password" placeholder="Re-enter your password" value={passwordConfirm}
                onChange={e => setPasswordConfirm(e.target.value)} />
            </div>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Checking…' : 'Continue →'}
            </button>
          </form>
        )}

        {step === 2 && (
          <form onSubmit={handleRegister}>
            <div className="form-row">
              <div className="form-group">
                <label>Full Name *</label>
                <input type="text" placeholder="John Doe" value={profile.name} onChange={e => set('name', e.target.value)} />
              </div>
              <div className="form-group">
                <label>Email *</label>
                <input type="email" placeholder="john@example.com" value={profile.email} onChange={e => set('email', e.target.value)} />
              </div>
            </div>
            <div className="form-group">
              <label>Phone *</label>
              <input type="text" placeholder="+1-555-0100" value={profile.phone} onChange={e => set('phone', e.target.value)} />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>City</label>
                <input type="text" placeholder="New York" value={profile.address.city} onChange={e => setAddr('city', e.target.value)} />
              </div>
              <div className="form-group">
                <label>Street</label>
                <input type="text" placeholder="123 Main St" value={profile.address.street} onChange={e => setAddr('street', e.target.value)} />
              </div>
            </div>
            <div className="form-group">
              <label>Company Name</label>
              <input type="text" placeholder="Acme Corp" value={profile.company.name} onChange={e => setComp('name', e.target.value)} />
            </div>
            <div style={{ display: 'flex', gap: '.8rem' }}>
              <button type="button" className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setStep(1)}>← Back</button>
              <button type="submit" className="btn btn-primary" style={{ flex: 2 }} disabled={loading}>
                {loading ? 'Creating…' : 'Create Account'}
              </button>
            </div>
          </form>
        )}

        <div className="auth-link">
          Already have an account? <Link to="/login">Sign in</Link>
        </div>
      </div>
    </div>
  );
}
