import React, { useState } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import CreatePostModal from './components/CreatePostModal';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ProfilePage from './pages/ProfilePage';
import SearchPage from './pages/SearchPage';
import MessagesPage from './pages/MessagesPage';
import { useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';

function AppContent() {
  const { isAuthenticated, loading } = useAuth();
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  if (loading) {
    return (
      <div className="flex-center full-page-loader">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="app-layout">
      {/* Show Navbar only when authenticated */}
      {isAuthenticated && (
        <Navbar onOpenCreateModal={() => setIsCreateModalOpen(true)} />
      )}

      {/* Main Content Area */}
      <main className={`main-content ${isAuthenticated ? 'with-nav' : ''}`}>
        <Routes>
          {/* Public Routes */}
          <Route 
            path="/login" 
            element={isAuthenticated ? <Navigate to="/" replace /> : <LoginPage />} 
          />
          <Route 
            path="/register" 
            element={isAuthenticated ? <Navigate to="/" replace /> : <RegisterPage />} 
          />

          {/* Protected Routes */}
          <Route element={<ProtectedRoute />}>
            <Route 
              path="/" 
              element={<HomePage onOpenCreateModal={() => setIsCreateModalOpen(true)} />} 
            />
            <Route 
              path="/profile/:id" 
              element={<ProfilePage onOpenCreateModal={() => setIsCreateModalOpen(true)} />} 
            />
            <Route 
              path="/search" 
              element={<SearchPage />} 
            />
            <Route 
              path="/messages" 
              element={<MessagesPage />} 
            />
          </Route>

          {/* Fallback */}
          <Route 
            path="*" 
            element={<Navigate to={isAuthenticated ? "/" : "/login"} replace />} 
          />
        </Routes>
      </main>

      {/* Global Create Post Modal */}
      {isAuthenticated && (
        <CreatePostModal 
          isOpen={isCreateModalOpen}
          onClose={() => setIsCreateModalOpen(false)}
          onPostCreated={() => {
            window.location.reload();
          }}
        />
      )}
    </div>
  );
}

function App() {
  return (
    <ThemeProvider>
      <AppContent />
    </ThemeProvider>
  );
}

export default App;
