import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, AtSign, Mail, Lock, ShieldCheck, AlertCircle, Loader2, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const RegisterPage = () => {
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !username || !email || !password) {
      setError('Please fill in all registration fields');
      return;
    }

    if (password.length < 6) {
      setError('Password must contain at least 6 characters');
      return;
    }

    if (!/^[a-zA-Z0-9._]+$/.test(username)) {
      setError('Username can only contain alphanumeric characters, underscores, and dots');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await register(name.trim(), username.trim(), email.trim(), password);
      navigate('/');
    } catch (err) {
      console.error('[Register Error]:', err);
      setError(err.response?.data?.message || 'Registration failed. Email or username might already be in use.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-modern-wrapper">
      <div className="bg-glow-blob blob-1"></div>
      <div className="bg-glow-blob blob-2"></div>

      <div className="auth-modern-card">
        <div className="auth-brand-section">
          <div className="brand-logo-glow">
            <svg viewBox="0 0 48 48" fill="none" width="46" height="46">
              <defs>
                <linearGradient id="regGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#6366f1" />
                  <stop offset="50%" stopColor="#8b5cf6" />
                  <stop offset="100%" stopColor="#06b6d4" />
                </linearGradient>
              </defs>
              <rect width="48" height="48" rx="14" fill="url(#regGrad)" />
              <path 
                d="M24 10C16.27 10 10 15.6 10 22.5C10 26.3 12.03 29.67 15.2 31.86L14 38L20.15 35.5C21.39 35.83 22.68 36 24 36C31.73 36 38 30.4 38 23.5C38 16.6 31.73 10 24 10Z" 
                fill="white" 
              />
              <polygon points="24,16 26.5,21.5 32,24 26.5,26.5 24,32 21.5,26.5 16,24 21.5,21.5" fill="url(#regGrad)" />
            </svg>
          </div>
          <h1 className="brand-title">Join Explore<span className="brand-text-accent">Chat</span></h1>
          <p className="brand-subtitle">Create an account to join the community and share your story.</p>
        </div>

        {error && (
          <div className="auth-modern-alert">
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="auth-form-modern">
          <div className="input-field-group">
            <User size={18} className="field-icon" />
            <input
              type="text"
              placeholder="Your Full Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="modern-input"
              required
            />
          </div>

          <div className="input-field-group">
            <AtSign size={18} className="field-icon" />
            <input
              type="text"
              placeholder="Unique Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="modern-input"
              required
            />
          </div>

          <div className="input-field-group">
            <Mail size={18} className="field-icon" />
            <input
              type="email"
              placeholder="Email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="modern-input"
              required
            />
          </div>

          <div className="input-field-group">
            <Lock size={18} className="field-icon" />
            <input
              type="password"
              placeholder="Create Password (min 6 chars)"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="modern-input"
              required
            />
          </div>

          <button type="submit" className="btn-modern-primary" disabled={loading}>
            {loading ? (
              <>
                <Loader2 size={18} className="spin-icon" /> Creating Account...
              </>
            ) : (
              <>
                Complete Sign Up <ArrowRight size={18} />
              </>
            )}
          </button>
        </form>

        <div className="security-guarantee-box">
          <ShieldCheck size={16} className="sec-shield-icon" />
          <span>Your data is protected with secure JWT tokens and encrypted passwords</span>
        </div>

        <div className="auth-bottom-switch">
          Already part of ExploreChat?{' '}
          <Link to="/login" className="auth-link-bold">
            Sign In
          </Link>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
