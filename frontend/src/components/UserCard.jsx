import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { UserCheck, UserPlus } from 'lucide-react';
import api, { formatImageUrl } from '../services/api';
import { useAuth } from '../context/AuthContext';

const UserCard = ({ user, initialFollowing = false, onFollowChange }) => {
  const { user: currentUser } = useAuth();
  const [isFollowing, setIsFollowing] = useState(initialFollowing);
  const [loading, setLoading] = useState(false);

  const isSelf = currentUser?._id === user._id;

  const handleFollowToggle = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (loading) return;

    setLoading(true);
    const prev = isFollowing;
    setIsFollowing(!prev);

    try {
      if (prev) {
        await api.delete(`/users/${user._id}/follow`);
        if (onFollowChange) onFollowChange(user._id, false);
      } else {
        await api.post(`/users/${user._id}/follow`);
        if (onFollowChange) onFollowChange(user._id, true);
      }
    } catch (err) {
      console.error('[Follow Error]:', err);
      setIsFollowing(prev); // Revert on failure
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="user-card-item">
      <Link to={`/profile/${user._id}`} className="user-card-info">
        <img 
          src={formatImageUrl(user.profileImage)} 
          alt={user.username} 
          className="user-card-avatar"
        />
        <div className="user-card-names">
          <span className="user-card-username">{user.username}</span>
          <span className="user-card-fullname">{user.name}</span>
          {user.followersCount !== undefined && (
            <span className="user-card-meta">{user.followersCount} followers</span>
          )}
        </div>
      </Link>

      {!isSelf && (
        <button
          onClick={handleFollowToggle}
          className={`follow-btn-sm ${isFollowing ? 'following' : 'primary'}`}
          disabled={loading}
        >
          {isFollowing ? (
            <>
              <UserCheck size={14} /> Following
            </>
          ) : (
            <>
              <UserPlus size={14} /> Follow
            </>
          )}
        </button>
      )}
    </div>
  );
};

export default UserCard;

