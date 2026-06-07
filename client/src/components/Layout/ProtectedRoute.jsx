/* ============================================================
   src/components/Layout/ProtectedRoute.jsx
   Guards all private routes.
   - Redirects to /login if no session exists in localStorage.
   - Optionally enforces that the :userId URL param matches the
     logged-in user (privacy guard).
   ============================================================ */

import { Navigate, useParams, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useEffect } from 'react';

/**
 * @param {boolean} enforceUserId - If true, checks :userId param against currentUser.id
 *                                  and redirects if they don't match.
 */
export default function ProtectedRoute({ children, enforceUserId = false }) {
  const { currentUser, saveLastPath } = useAuth();
  const location = useLocation();
  const params = useParams();

  // Track the current path for post-refresh restoration
  useEffect(() => {
    if (currentUser) {
      saveLastPath(location.pathname + location.search);
    }
  }, [location, currentUser]);

  // Not logged in → redirect to login
  if (!currentUser) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Privacy guard: userId in URL must match the logged-in user
  // Use String() comparison on both sides to avoid number/string type mismatch
  // (json-server may return id as number but localStorage.parse may differ)
  if (enforceUserId && params.userId) {
    if (String(params.userId) !== String(currentUser.id)) {
      // Redirect to the correct user's equivalent page
      const correctedPath = location.pathname.replace(
        `/users/${params.userId}`,
        `/users/${currentUser.id}`
      );
      return <Navigate to={correctedPath} replace />;
    }
  }

  return children;
}
