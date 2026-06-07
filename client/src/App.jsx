/* ============================================================
   src/App.jsx
   Root component — sets up React Router v6 with all routes.
   The AuthProvider wraps everything so all pages can access auth state.
   ============================================================ */

import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/Layout/ProtectedRoute';

// Pages
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import HomePage from './pages/HomePage';
import InfoPage from './pages/InfoPage';
import TodosPage from './pages/TodosPage';
import PostsPage from './pages/PostsPage';
import PostDetailPage from './pages/PostDetailPage';
import AlbumsPage from './pages/AlbumsPage';
import PhotosPage from './pages/PhotosPage';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Public routes */}
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* Protected routes */}
          <Route path="/home" element={
            <ProtectedRoute><HomePage /></ProtectedRoute>
          } />
          <Route path="/info" element={
            <ProtectedRoute><InfoPage /></ProtectedRoute>
          } />
          <Route path="/todos" element={
            <ProtectedRoute><TodosPage /></ProtectedRoute>
          } />
          <Route path="/posts" element={
            <ProtectedRoute><PostsPage /></ProtectedRoute>
          } />
          <Route path="/posts/:postId" element={
            <ProtectedRoute><PostDetailPage /></ProtectedRoute>
          } />

          {/* Informative URL routes with userId — enforceUserId activates privacy guard */}
          <Route path="/users/:userId/albums" element={
            <ProtectedRoute enforceUserId><AlbumsPage /></ProtectedRoute>
          } />
          <Route path="/users/:userId/albums/:albumId/photos" element={
            <ProtectedRoute enforceUserId><PhotosPage /></ProtectedRoute>
          } />

          {/* Catch-all */}
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
