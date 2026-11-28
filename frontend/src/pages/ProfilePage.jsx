import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { 
  Settings, 
  Grid, 
  Bookmark, 
  UserPlus, 
  UserCheck, 
  Heart, 
  MessageSquare, 
  Camera, 
  Loader2, 
  X,
  PlusCircle,
  ShieldCheck,
  Globe,
  Send
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api, { formatImageUrl } from '../services/api';
import EditProfileModal from '../components/EditProfileModal';
import PostCard from '../components/PostCard';

const ProfilePage = ({ onOpenCreateModal }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user: currentUser, refreshUser } = useAuth();

  const [profile, setProfile] = useState(null);
  const [posts, setPosts] = useState([]);
  const [savedPosts, setSavedPosts] = useState([]);
  const [activeTab, setActiveTab] = useState('posts'); // 'posts' | 'saved'
  const [loading, setLoading] = useState(true);
  const [isFollowing, setIsFollowing] = useState(false);
  const [followersCount, setFollowersCount] = useState(0);
  const [followingCount, setFollowingCount] = useState(0);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedPost, setSelectedPost] = useState(null);
  const [listModalType, setListModalType] = useState(null); // 'followers' | 'following' | null
  const [actionLoading, setActionLoading] = useState(false);

  const isSelf = currentUser?._id === id;

  const fetchProfileData = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/users/${id}`);
      if (res.data.success) {
        setProfile(res.data.user);
        setPosts(res.data.posts || []);
        setSavedPosts(res.data.savedPosts || []);
        setIsFollowing(res.data.user.isFollowing);
        setFollowersCount(res.data.user.followersCount);
        setFollowingCount(res.data.user.followingCount);
      }
    } catch (err) {
      console.error('[Fetch Profile Error]:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfileData();
  }, [id]);

  // Follow / Unfollow Toggle
  const handleFollowToggle = async () => {
    if (actionLoading || isSelf) return;

    setActionLoading(true);
    const prev = isFollowing;
    const prevCount = followersCount;

    setIsFollowing(!prev);
    setFollowersCount(prev ? prevCount - 1 : prevCount + 1);

    try {
      if (prev) {
        await api.delete(`/users/${id}/follow`);
      } else {
        await api.post(`/users/${id}/follow`);
      }
      refreshUser();
    } catch (err) {
      console.error('[Follow Toggle Error]:', err);
      setIsFollowing(prev);
      setFollowersCount(prevCount);
    } finally {
      setActionLoading(false);
    }
  };

  const handleProfileUpdated = (updatedUser) => {
    setProfile((prev) => ({
      ...prev,
      name: updatedUser.name,
      username: updatedUser.username,
      bio: updatedUser.bio,
      website: updatedUser.website,
      gender: updatedUser.gender,
      profileImage: updatedUser.profileImage
    }));
  };

  if (loading) {
    return (
      <div className="flex-center full-page-loader">
        <Loader2 size={40} className="spin-icon loader-accent" />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="empty-modern-card">
        <h3>User not found</h3>
        <p>The profile you are looking for does not exist or has been removed.</p>
        <Link to="/" className="btn-modern-primary">Return to Feed</Link>
      </div>
    );
  }

  const displayedPosts = activeTab === 'saved' ? savedPosts : posts;

  return (
    <div className="profile-modern-container">
      {/* Modern Profile Header Card */}
      <div className="profile-hero-card">
        {/* Cover Gradient Banner */}
        <div className="profile-cover-gradient"></div>

        <div className="profile-content-area">
          <div className="profile-avatar-row">
            <div className="profile-avatar-super-ring">
              <img 
                src={formatImageUrl(profile.profileImage)} 
                alt={profile.username} 
                className="profile-hero-avatar"
              />
              <div className="verified-shield-badge" title="Verified Member">
                <ShieldCheck size={14} />
              </div>
            </div>

            <div className="profile-hero-actions">
              {isSelf ? (
                <button 
                  onClick={() => setIsEditModalOpen(true)}
                  className="btn-profile-edit-modern"
                >
                  <Settings size={16} /> Edit Profile
                </button>
              ) : (
                <div className="other-profile-actions">
                  <button
                    onClick={handleFollowToggle}
                    className={`btn-follow-toggle ${isFollowing ? 'following' : 'primary'}`}
                    disabled={actionLoading}
                  >
                    {isFollowing ? (
                      <>
                        <UserCheck size={16} /> Following
                      </>
                    ) : (
                      <>
                        <UserPlus size={16} /> Follow
                      </>
                    )}
                  </button>

                  <button
                    onClick={() => navigate(`/messages?user=${profile._id}`)}
                    className="btn-message-profile"
                    title="Send Direct Message"
                  >
                    <Send size={15} /> Message
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* User Name & Handle */}
          <div className="profile-identity-block">
            <div className="profile-title-line">
              <h1 className="profile-main-name">{profile.name}</h1>
              <span className="profile-handle-tag">@{profile.username}</span>
            </div>

            {profile.bio && <p className="profile-bio-paragraph">{profile.bio}</p>}

            {/* Instagram Website Link */}
            {profile.website && (
              <div className="profile-website-link">
                <Globe size={14} className="globe-icon" />
                <a 
                  href={profile.website.startsWith('http') ? profile.website : `https://${profile.website}`} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="external-site-anchor"
                >
                  {profile.website.replace(/^https?:\/\//, '')}
                </a>
              </div>
            )}
          </div>

          {/* Modern Metric Chips */}
          <div className="profile-metric-chips-row">
            <div className="metric-chip">
              <span className="metric-num">{posts.length}</span>
              <span className="metric-label">Posts</span>
            </div>
            <div 
              className="metric-chip clickable"
              onClick={() => profile.followers?.length && setListModalType('followers')}
            >
              <span className="metric-num">{followersCount}</span>
              <span className="metric-label">Followers</span>
            </div>
            <div 
              className="metric-chip clickable"
              onClick={() => profile.following?.length && setListModalType('following')}
            >
              <span className="metric-num">{followingCount}</span>
              <span className="metric-label">Following</span>
            </div>
          </div>
        </div>
      </div>

      {/* Instagram-Style Tabs Bar */}
      <div className="profile-tabs-modern">
        <button 
          onClick={() => setActiveTab('posts')}
          className={`tab-modern-item ${activeTab === 'posts' ? 'active' : ''}`}
        >
          <Grid size={16} />
          <span>POSTS ({posts.length})</span>
        </button>

        {isSelf && (
          <button 
            onClick={() => setActiveTab('saved')}
            className={`tab-modern-item ${activeTab === 'saved' ? 'active' : ''}`}
          >
            <Bookmark size={16} />
            <span>SAVED ({savedPosts.length})</span>
          </button>
        )}
      </div>

      {/* Posts Grid */}
      {displayedPosts.length === 0 ? (
        <div className="profile-no-posts-card">
          {activeTab === 'saved' ? (
            <>
              <Bookmark size={48} className="empty-cam-icon" />
              <h3>No Saved Posts Yet</h3>
              <p>Save photos that you want to see again. Only you can see what you've saved.</p>
            </>
          ) : (
            <>
              <Camera size={48} className="empty-cam-icon" />
              <h3>No Posts Uploaded Yet</h3>
              {isSelf ? (
                <>
                  <p>Share your creative photos, thoughts, or experiences with your network.</p>
                  <button onClick={onOpenCreateModal} className="btn-modern-primary">
                    <PlusCircle size={17} /> Create Your First Post
                  </button>
                </>
              ) : (
                <p>@{profile.username} hasn't published any photos yet.</p>
              )}
            </>
          )}
        </div>
      ) : (
        <div className="profile-modern-grid">
          {displayedPosts.map((post) => (
            <div 
              key={post._id} 
              className="grid-photo-card"
              onClick={() => setSelectedPost(post)}
            >
              <img 
                src={formatImageUrl(post.image)} 
                alt="Post thumbnail" 
                className="grid-photo-element"
                loading="lazy" 
              />
              <div className="grid-overlay-glass">
                <div className="overlay-badge">
                  <Heart size={18} fill="#fff" />
                  <span>{post.likes?.length || 0}</span>
                </div>
                <div className="overlay-badge">
                  <MessageSquare size={18} fill="#fff" />
                  <span>{post.commentsCount || 0}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Edit Profile Modal */}
      <EditProfileModal 
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        onProfileUpdated={handleProfileUpdated}
      />

      {/* Single Post Detail Modal */}
      {selectedPost && (
        <div className="modal-backdrop" onClick={() => setSelectedPost(null)}>
          <div className="modal-container post-detail-modal" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close-floating" onClick={() => setSelectedPost(null)}>
              <X size={24} color="#fff" />
            </button>
            <PostCard 
              post={selectedPost} 
              onPostDeleted={(id) => {
                setPosts((prev) => prev.filter((p) => p._id !== id));
                setSavedPosts((prev) => prev.filter((p) => p._id !== id));
                setSelectedPost(null);
              }}
              onPostUpdated={(updated) => {
                setPosts((prev) => prev.map((p) => (p._id === updated._id ? updated : p)));
                setSavedPosts((prev) => prev.map((p) => (p._id === updated._id ? updated : p)));
                setSelectedPost(updated);
              }}
            />
          </div>
        </div>
      )}

      {/* Followers / Following List Modal */}
      {listModalType && (
        <div className="modal-backdrop" onClick={() => setListModalType(null)}>
          <div className="modal-container user-list-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{listModalType === 'followers' ? 'Followers' : 'Following'}</h3>
              <button onClick={() => setListModalType(null)} className="modal-close-btn">
                <X size={20} />
              </button>
            </div>
            <div className="modal-user-list">
              {(profile[listModalType] || []).map((u) => (
                <div key={u._id} className="user-list-row" onClick={() => setListModalType(null)}>
                  <Link to={`/profile/${u._id}`} className="user-list-link">
                    <img 
                      src={formatImageUrl(u.profileImage)} 
                      alt={u.username} 
                      className="user-list-avatar" 
                    />
                    <div className="user-list-info">
                      <span className="user-list-username">@{u.username}</span>
                      <span className="user-list-name">{u.name}</span>
                    </div>
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProfilePage;
