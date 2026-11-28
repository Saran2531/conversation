import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  Heart, 
  MessageSquare, 
  Share2, 
  Bookmark, 
  MoreHorizontal, 
  Trash2, 
  Edit3, 
  Check, 
  X,
  Send
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api, { formatImageUrl } from '../services/api';

const PostCard = ({ post, onPostDeleted, onPostUpdated }) => {
  const { user } = useAuth();
  const [isLiked, setIsLiked] = useState(post.isLiked || false);
  const [likesCount, setLikesCount] = useState(post.likesCount || post.likes?.length || 0);
  const [isSaved, setIsSaved] = useState(post.isSaved || false);
  const [comments, setComments] = useState(post.comments || []);
  const [commentText, setCommentText] = useState('');
  const [showAllComments, setShowAllComments] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editCaption, setEditCaption] = useState(post.caption || '');
  const [showMenu, setShowMenu] = useState(false);
  const [likeAnimation, setLikeAnimation] = useState(false);
  const [submittingComment, setSubmittingComment] = useState(false);
  const [savingPost, setSavingPost] = useState(false);

  const isAuthor = user?._id === post.user?._id;

  // Toggle Like / Unlike with optimistic UI
  const handleLikeToggle = async () => {
    const previousState = isLiked;
    const previousCount = likesCount;

    setIsLiked(!previousState);
    setLikesCount(previousState ? previousCount - 1 : previousCount + 1);

    if (!previousState) {
      setLikeAnimation(true);
      setTimeout(() => setLikeAnimation(false), 800);
    }

    try {
      const res = await api.post(`/posts/${post._id}/like`);
      if (res.data.success) {
        setIsLiked(res.data.isLiked);
        setLikesCount(res.data.likesCount);
      }
    } catch (err) {
      setIsLiked(previousState);
      setLikesCount(previousCount);
      console.error('[Like Error]:', err);
    }
  };

  // Double click image to like
  const handleImageDoubleClick = () => {
    if (!isLiked) {
      handleLikeToggle();
    } else {
      setLikeAnimation(true);
      setTimeout(() => setLikeAnimation(false), 800);
    }
  };

  // Toggle Save / Bookmark
  const handleSaveToggle = async () => {
    if (savingPost) return;
    setSavingPost(true);
    const prev = isSaved;
    setIsSaved(!prev);

    try {
      const res = await api.post(`/posts/${post._id}/save`);
      if (res.data.success) {
        setIsSaved(res.data.isSaved);
      }
    } catch (err) {
      setIsSaved(prev);
      console.error('[Save Post Error]:', err);
    } finally {
      setSavingPost(false);
    }
  };

  // Add Comment (Safe trimmed text)
  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim() || submittingComment) return;

    setSubmittingComment(true);
    try {
      const res = await api.post(`/posts/${post._id}/comments`, {
        text: commentText.trim()
      });

      if (res.data.success) {
        setComments((prev) => [...prev, res.data.comment]);
        setCommentText('');
      }
    } catch (err) {
      console.error('[Comment Error]:', err);
    } finally {
      setSubmittingComment(false);
    }
  };

  // Delete Comment (Authorization checks enforced on backend)
  const handleDeleteComment = async (commentId) => {
    try {
      const res = await api.delete(`/posts/${post._id}/comments/${commentId}`);
      if (res.data.success) {
        setComments((prev) => prev.filter((c) => c._id !== commentId));
      }
    } catch (err) {
      console.error('[Delete Comment Error]:', err);
    }
  };

  // Edit Caption
  const handleSaveEdit = async () => {
    try {
      const res = await api.put(`/posts/${post._id}`, {
        caption: editCaption
      });
      if (res.data.success) {
        setIsEditing(false);
        if (onPostUpdated) onPostUpdated(res.data.post);
      }
    } catch (err) {
      console.error('[Edit Post Error]:', err);
    }
  };

  // Delete Post
  const handleDeletePost = async () => {
    if (!window.confirm('Delete this post permanently from ExploreChat?')) return;
    try {
      const res = await api.delete(`/posts/${post._id}`);
      if (res.data.success) {
        if (onPostDeleted) onPostDeleted(post._id);
      }
    } catch (err) {
      console.error('[Delete Post Error]:', err);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Just now';
    const date = new Date(dateString);
    const now = new Date();
    const diffInSeconds = Math.floor((now - date) / 1000);

    if (diffInSeconds < 60) return `${diffInSeconds}s ago`;
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
    if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)}d ago`;
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  return (
    <article className="post-modern-card">
      {/* Header */}
      <header className="post-header-modern">
        <Link to={`/profile/${post.user?._id}`} className="post-author-chip">
          <div className="author-avatar-ring">
            <img 
              src={formatImageUrl(post.user?.profileImage)} 
              alt={post.user?.username || 'User'} 
              className="author-avatar-img"
            />
          </div>
          <div className="author-name-group">
            <span className="author-username">{post.user?.username}</span>
            <span className="post-timestamp">{formatDate(post.createdAt)}</span>
          </div>
        </Link>

        {isAuthor && (
          <div className="post-menu-modern">
            <button 
              className="modern-menu-btn"
              onClick={() => setShowMenu(!showMenu)}
              title="Post Options"
            >
              <MoreHorizontal size={18} />
            </button>

            {showMenu && (
              <div className="modern-dropdown-menu">
                <button 
                  onClick={() => { setIsEditing(true); setShowMenu(false); }}
                  className="dropdown-action"
                >
                  <Edit3 size={15} /> Edit Caption
                </button>
                <button 
                  onClick={() => { handleDeletePost(); setShowMenu(false); }}
                  className="dropdown-action danger"
                >
                  <Trash2 size={15} /> Delete Post
                </button>
              </div>
            )}
          </div>
        )}
      </header>

      {/* Post Media with Double Click Heart Effect */}
      <div className="post-image-frame" onDoubleClick={handleImageDoubleClick}>
        <img 
          src={formatImageUrl(post.image)} 
          alt="Post content" 
          className="post-media-content" 
          loading="lazy"
        />
        {likeAnimation && (
          <div className="heart-burst-modern">
            <Heart size={88} fill="#f43f5e" color="#f43f5e" />
          </div>
        )}
      </div>

      {/* Modern Interaction Bar */}
      <div className="post-bar-actions">
        <div className="actions-cluster-left">
          <button 
            type="button" 
            onClick={handleLikeToggle} 
            className={`modern-action-pill ${isLiked ? 'liked-pill' : ''}`}
            aria-label={isLiked ? 'Unlike' : 'Like'}
          >
            <Heart 
              size={18} 
              fill={isLiked ? '#f43f5e' : 'none'} 
              color={isLiked ? '#f43f5e' : 'currentColor'} 
            />
            <span className="pill-metric">{likesCount}</span>
          </button>

          <button 
            type="button" 
            onClick={() => setShowAllComments(!showAllComments)} 
            className="modern-action-pill"
            aria-label="Comments"
          >
            <MessageSquare size={18} />
            <span className="pill-metric">{comments.length}</span>
          </button>

          <Link 
            to={`/messages?user=${post.user?._id}`}
            className="modern-icon-round"
            title="Message Author"
          >
            <Share2 size={18} />
          </Link>
        </div>

        {/* Save / Bookmark Button */}
        <button 
          type="button" 
          onClick={handleSaveToggle}
          className={`modern-icon-round ${isSaved ? 'saved-icon-btn' : ''}`}
          title={isSaved ? "Saved" : "Save Post"}
        >
          <Bookmark 
            size={18} 
            fill={isSaved ? '#6366f1' : 'none'} 
            color={isSaved ? '#6366f1' : 'currentColor'} 
          />
        </button>
      </div>

      {/* Caption Section */}
      <div className="post-caption-modern">
        {isEditing ? (
          <div className="edit-caption-modern">
            <textarea 
              value={editCaption}
              onChange={(e) => setEditCaption(e.target.value)}
              className="modern-textarea"
              rows={2}
            />
            <div className="edit-buttons-row">
              <button onClick={handleSaveEdit} className="btn-modern-sm btn-primary-sm">
                <Check size={14} /> Save
              </button>
              <button onClick={() => setIsEditing(false)} className="btn-modern-sm btn-secondary-sm">
                <X size={14} /> Cancel
              </button>
            </div>
          </div>
        ) : (
          post.caption && (
            <p className="caption-text-block">
              <Link to={`/profile/${post.user?._id}`} className="caption-author-handle">
                @{post.user?.username}
              </Link>{' '}
              <span className="caption-actual-text">{post.caption}</span>
            </p>
          )
        )}
      </div>

      {/* Comments List */}
      <div className="post-comments-modern">
        {comments.length > 2 && !showAllComments && (
          <button 
            type="button"
            className="view-comments-toggle-btn"
            onClick={() => setShowAllComments(true)}
          >
            View all {comments.length} comments
          </button>
        )}

        <div className="comments-stream-list">
          {(showAllComments ? comments : comments.slice(-2)).map((c) => {
            const isCommentOwner = user?._id === c.user?._id;
            const canDelete = isCommentOwner || isAuthor;

            return (
              <div key={c._id || Math.random()} className="comment-modern-row">
                <div className="comment-content-wrap">
                  <Link to={`/profile/${c.user?._id}`} className="commenter-tag">
                    @{c.user?.username}
                  </Link>
                  <span className="comment-body-text">{c.text}</span>
                </div>
                {canDelete && (
                  <button 
                    onClick={() => handleDeleteComment(c._id)}
                    className="comment-trash-action"
                    title="Delete Comment"
                  >
                    <Trash2 size={13} />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Modern Safe Comment Input Box */}
      <form onSubmit={handleAddComment} className="comment-input-modern-form">
        <input 
          type="text" 
          placeholder="Share your thoughts..."
          value={commentText}
          onChange={(e) => setCommentText(e.target.value)}
          className="modern-comment-field"
          maxLength={1000}
        />
        <button 
          type="submit" 
          disabled={!commentText.trim() || submittingComment}
          className="comment-send-modern-btn"
          title="Send Comment"
        >
          <Send size={15} />
        </button>
      </form>
    </article>
  );
};

export default PostCard;
