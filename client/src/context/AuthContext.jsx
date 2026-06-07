/* ============================================================
   src/context/AuthContext.jsx
   Global authentication context.
   - Initialises synchronously from localStorage → no refresh flash.
   - Persists the last visited path so the user returns to the same
     page after a browser refresh.
   ============================================================ */

import { createContext, useContext, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import cache from '../cache/cache';

const LS_USER_KEY = 'currentUser';
const LS_PATH_KEY = 'lastPath';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  // Initialise directly from localStorage → synchronous, no flicker
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const stored = localStorage.getItem(LS_USER_KEY);
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });

  const navigate = useNavigate();

  /** Save user to state + localStorage and redirect to last path or /home */
  const login = (user, redirectPath = null) => {
    localStorage.setItem(LS_USER_KEY, JSON.stringify(user));
    setCurrentUser(user);
    const target = redirectPath || localStorage.getItem(LS_PATH_KEY) || '/home';
    navigate(target, { replace: true });
  };

  /** Clear everything and go to /login */
  const logout = () => {
    localStorage.removeItem(LS_USER_KEY);
    localStorage.removeItem(LS_PATH_KEY);
    cache.clear(); // Bust all cached data on logout
    setCurrentUser(null);
    navigate('/login', { replace: true });
  };

  /** Track the current path in localStorage for post-refresh restoration */
  const saveLastPath = (path) => {
    // Don't save auth pages as last path
    if (!['/login', '/register', '/'].includes(path)) {
      localStorage.setItem(LS_PATH_KEY, path);
    }
  };

  return (
    <AuthContext.Provider value={{ currentUser, login, logout, saveLastPath }}>
      {children}
    </AuthContext.Provider>
  );
}

/** Hook to consume auth context */
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
