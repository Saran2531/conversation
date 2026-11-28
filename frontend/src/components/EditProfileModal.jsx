import React, { useState } from 'react';
import { X, Camera, Loader2, Link as LinkIcon, Upload, Globe, UserCheck, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api, { formatImageUrl } from '../services/api';

const EditProfileModal = ({ isOpen, onClose, onProfileUpdated }) => {
  const { user, updateUser } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [username, setUsername] = useState(user?.username || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [website, setWebsite] = useState(user?.website || '');
  const [gender, setGender] = useState(user?.gender || 'Prefer not to say');
  const [profileImage, setProfileImage] = useState(user?.profileImage || '');
  const [imageFile, setImageFile] = useState(null);
  const [previewImage, setPreviewImage] = useState(formatImageUrl(user?.profileImage));
  const [imageMode, setImageMode] = useState('upload');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        setError('Please select a valid image file');
        return;
      }
      setImageFile(file);
      setPreviewImage(URL.createObjectURL(file));
      setError('');
    }
  };

  const handleUrlChange = (e) => {
    const url = e.target.value;
    setProfileImage(url);
    setPreviewImage(url || formatImageUrl(user?.profileImage));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim() || !username.trim()) {
      setError('Name and Username are required');
      return;
    }

    if (!/^[a-zA-Z0-9._]+$/.test(username.trim())) {
      setError('Username can only contain alphanumeric characters, underscores, and dots');
      return;
    }

    setLoading(true);
    setError('');

    try {
      let res;
      if (imageMode === 'upload' && imageFile) {
        const formData = new FormData();
        formData.append('name', name.trim());
        formData.append('username', username.trim().toLowerCase());
        formData.append('bio', bio.trim());
        formData.append('website', website.trim());
        formData.append('gender', gender);
        formData.append('profileImage', imageFile);

        res = await api.put('/users/profile', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
      } else {
        res = await api.put('/users/profile', {
          name: name.trim(),
          username: username.trim().toLowerCase(),
          bio: bio.trim(),
          website: website.trim(),
          gender,
          profileImage: profileImage.trim()
        });
      }

      if (res.data.success) {
        updateUser(res.data.user);
        if (onProfileUpdated) onProfileUpdated(res.data.user);
        onClose();
      }
    } catch (err) {
      console.error('[Update Profile Error]:', err);
      setError(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-container edit-profile-modal-modern" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>Edit Profile</h3>
          <button onClick={onClose} className="modal-close-btn">
            <X size={20} />
          </button>
        </div>

        {error && <div className="modal-error-banner">{error}</div>}

        <form onSubmit={handleSubmit} className="edit-profile-form-modern">
          {/* Avatar Section */}
          <div className="edit-avatar-section-modern">
            <div className="avatar-preview-ring">
              <img src={previewImage} alt="Avatar" className="edit-avatar-modern-img" />
            </div>

            <div className="avatar-options-row">
              <div className="tab-pill-group avatar-mode-tabs">
                <button
                  type="button"
                  className={`tab-pill ${imageMode === 'upload' ? 'active' : ''}`}
                  onClick={() => setImageMode('upload')}
                >
                  <Upload size={14} /> Upload
                </button>
                <button
                  type="button"
                  className={`tab-pill ${imageMode === 'url' ? 'active' : ''}`}
                  onClick={() => setImageMode('url')}
                >
                  <LinkIcon size={14} /> URL
                </button>
              </div>

              {imageMode === 'upload' ? (
                <label className="btn-secondary btn-sm upload-avatar-modern-label">
                  <Camera size={14} /> Change Photo
                  <input 
                    type="file" 
                    accept="image/*" 
                    onChange={handleFileChange}
                    style={{ display: 'none' }} 
                  />
                </label>
              ) : (
                <input 
                  type="url" 
                  placeholder="Paste avatar URL..." 
                  value={profileImage}
                  onChange={handleUrlChange}
                  className="modern-input modern-input-sm"
                />
              )}
            </div>
          </div>

          {/* Full Name */}
          <div className="form-group-modern">
            <label className="input-modern-label">Full Name</label>
            <input 
              type="text" 
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="modern-input"
              placeholder="e.g. Alex Rivera"
            />
          </div>

          {/* Username */}
          <div className="form-group-modern">
            <label className="input-modern-label">Username</label>
            <input 
              type="text" 
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              className="modern-input"
              placeholder="e.g. alex_codes"
            />
            <span className="input-field-hint">In most cases, you can change your username at any time.</span>
          </div>

          {/* Bio */}
          <div className="form-group-modern">
            <label className="input-modern-label">Bio</label>
            <textarea 
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              maxLength={200}
              rows={3}
              placeholder="Write a bio to tell everyone about yourself..."
              className="modern-textarea"
            />
            <div className="char-counter">{bio.length} / 200</div>
          </div>

          {/* Website Link (Instagram Feature) */}
          <div className="form-group-modern">
            <label className="input-modern-label">
              <Globe size={14} /> Website / Portfolio Link
            </label>
            <input 
              type="url" 
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              className="modern-input"
              placeholder="https://yourportfolio.com or https://github.com/..."
            />
          </div>

          {/* Gender (Instagram Feature) */}
          <div className="form-group-modern">
            <label className="input-modern-label">Gender</label>
            <select
              value={gender}
              onChange={(e) => setGender(e.target.value)}
              className="modern-select"
            >
              <option value="Prefer not to say">Prefer not to say</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Custom">Custom</option>
            </select>
            <span className="input-field-hint">This will not be part of your public profile.</span>
          </div>

          {/* Actions */}
          <div className="modal-footer">
            <button type="button" onClick={onClose} className="btn-secondary" disabled={loading}>
              Cancel
            </button>
            <button type="submit" className="btn-modern-primary" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 size={16} className="spin-icon" /> Saving...
                </>
              ) : (
                'Save Profile'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditProfileModal;
