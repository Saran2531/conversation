import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Sparkles, AlertCircle, Loader2, ShieldCheck, Lock, Mail, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please provide your username/email and password');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await login(email, password);
      navigate('/');
    } catch (err) {
      console.error('[Login Error]:', err);
      setError(err.response?.data?.message || 'Authentication failed. Please verify your credentials.');
    } finally {
      setLoading(false);
    }
  };

  // 1-Click Quick Demo fill
  const handleQuickLogin = (demoEmail) => {
    setEmail(demoEmail);
    setPassword('password123');
  };

  return (
    <div className="auth-modern-wrapper">
      {/* Background Decorative Blobs */}
      <div className="bg-glow-blob blob-1"></div>
      <div className="bg-glow-blob blob-2"></div>

      <div className="auth-modern-card">
        {/* Brand Header */}
        <div className="auth-brand-section">
          <div className="brand-logo-glow">
            <svg viewBox="0 0 48 48" fill="none" width="46" height="46">
              <defs>
                <linearGradient id="loginGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#6366f1" />
                  <stop offset="50%" stopColor="#8b5cf6" />
                  <stop offset="100%" stopColor="#06b6d4" />
                </linearGradient>
              </defs>
              <rect width="48" height="48" rx="14" fill="url(#loginGrad)" />
              <path 
                d="M24 10C16.27 10 10 15.6 10 22.5C10 26.3 12.03 29.67 15.2 31.86L14 38L20.15 35.5C21.39 35.83 22.68 36 24 36C31.73 36 38 30.4 38 23.5C38 16.6 31.73 10 24 10Z" 
                fill="white" 
              />
              <polygon points="24,16 26.5,21.5 32,24 26.5,26.5 24,32 21.5,26.5 16,24 21.5,21.5" fill="url(#loginGrad)" />
            </svg>
          </div>
          <h1 className="brand-title">Explore<span className="brand-text-accent">Chat</span></h1>
          <p className="brand-subtitle">The modern, secure space to share moments and discover minds.</p>
        </div>

        {error && (
          <div className="auth-modern-alert">
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="auth-form-modern">
          <div className="input-field-group">
            <Mail size={18} className="field-icon" />
            <input
              type="text"
              placeholder="Username or Email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="modern-input"
              autoComplete="username"
              required
            />
          </div>

          <div className="input-field-group">
            <Lock size={18} className="field-icon" />
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="modern-input"
              autoComplete="current-password"
              required
            />
          </div>

          <button type="submit" className="btn-modern-primary" disabled={loading}>
            {loading ? (
              <>
                <Loader2 size={18} className="spin-icon" /> Verifying...
              </>
            ) : (
              <>
                Sign In to Explore <ArrowRight size={18} />
              </>
            )}
          </button>
        </form>

        {/* 1-Click Fast Access Demo Panel */}
        <div className="demo-instant-panel">
          <div className="demo-header-label">
            <Sparkles size={14} className="sparkle-icon" />
            <span>Quick 1-Click Demo Accounts</span>
          </div>
          <div className="demo-pills-row">
            <button
              type="button"
              onClick={() => handleQuickLogin('alex@example.com')}
              className="demo-pill-btn"
            >
              Alex (alex_codes)
            </button>
            <button
              type="button"
              onClick={() => handleQuickLogin('sarah@example.com')}
              className="demo-pill-btn"
            >
              Sarah (sarah.j)
            </button>
          </div>
        </div>

        {/* Security & Safety Footnote */}
        <div className="security-guarantee-box">
          <ShieldCheck size={16} className="sec-shield-icon" />
          <span>Protected with bcrypt password hashing & rate-limiting defense</span>
        </div>

        <div className="auth-bottom-switch">
          Don't have an account yet?{' '}
          <Link to="/register" className="auth-link-bold">
            Create an Account
          </Link>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
