import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, PlusCircle, RefreshCw, Loader2, Compass, TrendingUp, Users } from 'lucide-react';
import PostCard from '../components/PostCard';
import UserCard from '../components/UserCard';
import { useAuth } from '../context/AuthContext';
import api, { formatImageUrl } from '../services/api';

const HomePage = ({ onOpenCreateModal }) => {
  const { user } = useAuth();
  const [posts, setPosts] = useState([]);
  const [suggestedUsers, setSuggestedUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchFeedData = async () => {
    try {
      const [postsRes, suggestedRes] = await Promise.all([
        api.get('/posts'),
        api.get('/users/suggested')
      ]);

      if (postsRes.data.success) {
        setPosts(postsRes.data.posts);
      }
      if (suggestedRes.data.success) {
        setSuggestedUsers(suggestedRes.data.users);
      }
    } catch (err) {
      console.error('[Fetch Feed Error]:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchFeedData();
  }, []);

  const handleRefresh = () => {
    setRefreshing(true);
    fetchFeedData();
  };

  const handlePostDeleted = (deletedPostId) => {
    setPosts((prev) => prev.filter((p) => p._id !== deletedPostId));
  };

  const handlePostUpdated = (updatedPost) => {
    setPosts((prev) =>
      prev.map((p) => (p._id === updatedPost._id ? { ...p, ...updatedPost } : p))
    );
  };

  return (
    <div className="home-modern-layout">
      {/* Main Feed Column */}
      <section className="feed-column">
        {/* Modern Creator Discovery Bar */}
        <div className="discovery-circles-bar">
          <div className="circle-item create-circle" onClick={onOpenCreateModal}>
            <div className="circle-avatar-wrapper create-ring">
              <img src={formatImageUrl(user?.profileImage)} alt="You" className="circle-avatar-img" />
              <div className="circle-plus-action">
                <PlusCircle size={14} />
              </div>
            </div>
            <span className="circle-username">Share</span>
          </div>

          {suggestedUsers.map((su) => (
            <Link to={`/profile/${su._id}`} key={su._id} className="circle-item">
              <div className="circle-avatar-wrapper active-glow-ring">
                <img src={formatImageUrl(su.profileImage)} alt={su.username} className="circle-avatar-img" />
              </div>
              <span className="circle-username">{su.username}</span>
            </Link>
          ))}
        </div>

        {/* Live Feed Header Bar */}
        <div className="feed-header-glass">
          <div className="feed-title-group">
            <span className="live-status-dot"></span>
            <span className="feed-title-text">Explore Feed</span>
          </div>

          <button 
            onClick={handleRefresh} 
            className="refresh-modern-btn"
            disabled={refreshing}
            title="Refresh Feed"
          >
            <RefreshCw size={15} className={refreshing ? 'spin-icon' : ''} />
            <span>{refreshing ? 'Syncing...' : 'Sync'}</span>
          </button>
        </div>

        {/* Posts Stream */}
        {loading ? (
          <div className="feed-modern-loader">
            <Loader2 size={36} className="spin-icon loader-accent" />
            <p>Loading community updates...</p>
          </div>
        ) : posts.length === 0 ? (
          <div className="empty-modern-card">
            <div className="empty-icon-glow">
              <Compass size={40} />
            </div>
            <h3>Your Feed is Ready to Explore</h3>
            <p>Connect with other creators or publish your very first post to start conversations.</p>
            <button onClick={onOpenCreateModal} className="btn-modern-primary">
              <PlusCircle size={18} /> Publish First Post
            </button>
          </div>
        ) : (
          <div className="posts-modern-stream">
            {posts.map((post) => (
              <PostCard
                key={post._id}
                post={post}
                onPostDeleted={handlePostDeleted}
                onPostUpdated={handlePostUpdated}
              />
            ))}
          </div>
        )}
      </section>

      {/* Modern Right Sidebar Suggestions */}
      <aside className="suggestions-column desktop-only">
        {/* Current User Card */}
        <div className="current-user-glass-card">
          <Link to={`/profile/${user?._id}`} className="current-user-link">
            <div className="user-avatar-hex">
              <img 
                src={formatImageUrl(user?.profileImage)} 
                alt={user?.name} 
                className="user-avatar-img"
              />
            </div>
            <div className="user-text-details">
              <span className="user-display-name">{user?.name}</span>
              <span className="user-handle">@{user?.username}</span>
            </div>
          </Link>
          <Link to={`/profile/${user?._id}`} className="view-profile-pill">
            Profile
          </Link>
        </div>

        {/* Suggested Creators */}
        <div className="explore-widget-card">
          <div className="widget-header-row">
            <div className="widget-label-group">
              <Users size={16} className="widget-icon" />
              <span className="widget-title">Suggested Explorers</span>
            </div>
            <Link to="/search" className="widget-action-link">View All</Link>
          </div>

          <div className="widget-users-list">
            {suggestedUsers.slice(0, 5).map((u) => (
              <UserCard key={u._id} user={u} initialFollowing={false} />
            ))}
          </div>
        </div>

        {/* ExploreChat Footer & Safety Guarantee */}
        <footer className="modern-footer-box">
          <div className="footer-links-row">
            <span>Security</span> • <span>Privacy</span> • <span>CodeAlpha Task 2</span>
          </div>
          <p className="footer-brand-notice">
            ExploreChat © 2026 • Encrypted & Protected
          </p>
        </footer>
      </aside>
    </div>
  );
};

export default HomePage;
