import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { 
  Home, 
  Search, 
  MessageSquare, 
  PlusCircle, 
  LogOut, 
  ShieldCheck, 
  Sun, 
  Moon 
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { formatImageUrl } from '../services/api';

const Navbar = ({ onOpenCreateModal }) => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <>
      {/* Desktop Left Modern Sidebar */}
      <aside className="sidebar desktop-nav">
        {/* Modern Brand Header */}
        <div className="sidebar-logo">
          <NavLink to="/" className="brand-logo">
            <div className="brand-icon-wrapper">
              <svg className="brand-svg-logo" viewBox="0 0 48 48" fill="none">
                <defs>
                  <linearGradient id="logoGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#6366f1" />
                    <stop offset="50%" stopColor="#8b5cf6" />
                    <stop offset="100%" stopColor="#06b6d4" />
                  </linearGradient>
                </defs>
                <rect width="48" height="48" rx="14" fill="url(#logoGrad)" />
                <path 
                  d="M24 10C16.27 10 10 15.6 10 22.5C10 26.3 12.03 29.67 15.2 31.86L14 38L20.15 35.5C21.39 35.83 22.68 36 24 36C31.73 36 38 30.4 38 23.5C38 16.6 31.73 10 24 10Z" 
                  fill="white" 
                  fillOpacity="0.95" 
                />
                <polygon points="24,16 26.5,21.5 32,24 26.5,26.5 24,32 21.5,26.5 16,24 21.5,21.5" fill="url(#logoGrad)" />
              </svg>
            </div>
            <div className="brand-name-group">
              <span className="brand-text">Explore<span className="brand-text-accent">Chat</span></span>
              <span className="brand-tagline">Next-Gen Social</span>
            </div>
          </NavLink>
        </div>

        {/* Navigation Links */}
        <nav className="nav-links">
          <NavLink 
            to="/" 
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
          >
            <div className="nav-icon-box">
              <Home size={20} />
            </div>
            <span className="nav-label">Explore Feed</span>
          </NavLink>

          <NavLink 
            to="/search" 
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
          >
            <div className="nav-icon-box">
              <Search size={20} />
            </div>
            <span className="nav-label">Discover People</span>
          </NavLink>

          {/* Direct Messaging */}
          <NavLink 
            to="/messages" 
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
          >
            <div className="nav-icon-box">
              <MessageSquare size={20} />
            </div>
            <span className="nav-label">Direct Messages</span>
          </NavLink>

          <button 
            type="button" 
            onClick={onOpenCreateModal} 
            className="nav-item create-post-action-btn"
          >
            <div className="nav-icon-box create-icon-glow">
              <PlusCircle size={20} />
            </div>
            <span className="nav-label">New Post</span>
          </button>

          <NavLink 
            to={`/profile/${user?._id}`} 
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
          >
            <div className="nav-avatar-wrapper">
              <img 
                src={formatImageUrl(user?.profileImage)} 
                alt={user?.name || 'Profile'} 
                className="nav-avatar"
              />
            </div>
            <span className="nav-label">My Profile</span>
          </NavLink>

          {/* Theme Toggle Button */}
          <button 
            type="button"
            onClick={toggleTheme}
            className="nav-item theme-toggle-btn"
            title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`}
          >
            <div className="nav-icon-box theme-icon-box">
              {theme === 'dark' ? <Sun size={19} /> : <Moon size={19} />}
            </div>
            <span className="nav-label">
              {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
            </span>
          </button>
        </nav>

        {/* Safe & Secure Verification Badge + Logout */}
        <div className="sidebar-footer">
          <div className="security-badge-card">
            <div className="sec-icon-circle">
              <ShieldCheck size={16} />
            </div>
            <div className="sec-info">
              <span className="sec-title">Secure & Protected</span>
              <span className="sec-sub">JWT Auth & Anti-Spam</span>
            </div>
          </div>

          <button onClick={handleLogout} className="nav-item logout-btn" title="Sign Out">
            <div className="nav-icon-box">
              <LogOut size={18} />
            </div>
            <span className="nav-label">Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Mobile Top Header */}
      <header className="mobile-top-bar">
        <NavLink to="/" className="brand-logo-mobile">
          <svg className="brand-svg-mobile" viewBox="0 0 48 48" fill="none" width="28" height="28">
            <rect width="48" height="48" rx="14" fill="url(#logoGrad)" />
            <path 
              d="M24 10C16.27 10 10 15.6 10 22.5C10 26.3 12.03 29.67 15.2 31.86L14 38L20.15 35.5C21.39 35.83 22.68 36 24 36C31.73 36 38 30.4 38 23.5C38 16.6 31.73 10 24 10Z" 
              fill="white" 
            />
            <polygon points="24,16 26.5,21.5 32,24 26.5,26.5 24,32 21.5,26.5 16,24 21.5,21.5" fill="url(#logoGrad)" />
          </svg>
          <span className="brand-text">Explore<span className="brand-text-accent">Chat</span></span>
        </NavLink>
        <div className="mobile-top-actions">
          <button onClick={toggleTheme} className="mobile-icon-btn" title="Toggle Theme">
            {theme === 'dark' ? <Sun size={19} /> : <Moon size={19} />}
          </button>
          <NavLink to="/messages" className="mobile-icon-btn" title="Messages">
            <MessageSquare size={20} />
          </NavLink>
          <button onClick={onOpenCreateModal} className="mobile-create-pill">
            <PlusCircle size={16} />
            <span>Post</span>
          </button>
        </div>
      </header>

      {/* Mobile Bottom Navigation Bar */}
      <nav className="mobile-bottom-nav">
        <NavLink to="/" className={({ isActive }) => `mobile-nav-item ${isActive ? 'active' : ''}`}>
          <Home size={22} />
          <span className="mobile-nav-lbl">Feed</span>
        </NavLink>
        <NavLink to="/search" className={({ isActive }) => `mobile-nav-item ${isActive ? 'active' : ''}`}>
          <Search size={22} />
          <span className="mobile-nav-lbl">Explore</span>
        </NavLink>
        <button onClick={onOpenCreateModal} className="mobile-nav-item add-post-mobile">
          <div className="mobile-plus-circle">
            <PlusCircle size={26} />
          </div>
        </button>
        <NavLink to="/messages" className={({ isActive }) => `mobile-nav-item ${isActive ? 'active' : ''}`}>
          <MessageSquare size={22} />
          <span className="mobile-nav-lbl">Chats</span>
        </NavLink>
        <NavLink to={`/profile/${user?._id}`} className={({ isActive }) => `mobile-nav-item ${isActive ? 'active' : ''}`}>
          <img 
            src={formatImageUrl(user?.profileImage)} 
            alt="Profile" 
            className="mobile-avatar"
          />
          <span className="mobile-nav-lbl">Profile</span>
        </NavLink>
      </nav>
    </>
  );
};

export default Navbar;
