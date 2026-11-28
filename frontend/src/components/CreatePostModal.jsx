import React, { useState, useRef } from 'react';
import { X, Upload, Image as ImageIcon, Link as LinkIcon, Loader2 } from 'lucide-react';
import api from '../services/api';

const CreatePostModal = ({ isOpen, onClose, onPostCreated }) => {
  const [imageMode, setImageMode] = useState('upload'); // 'upload' or 'url'
  const [imageFile, setImageFile] = useState(null);
  const [imageUrl, setImageUrl] = useState('');
  const [previewUrl, setPreviewUrl] = useState('');
  const [caption, setCaption] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fileInputRef = useRef(null);

  if (!isOpen) return null;

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        setError('Please select a valid image file');
        return;
      }
      setImageFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      setError('');
    }
  };

  const handleUrlChange = (e) => {
    const val = e.target.value;
    setImageUrl(val);
    setPreviewUrl(val);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (imageMode === 'upload' && !imageFile) {
      setError('Please select an image to upload');
      return;
    }
    if (imageMode === 'url' && !imageUrl.trim()) {
      setError('Please enter a valid image URL');
      return;
    }

    setLoading(true);
    setError('');

    try {
      let res;
      if (imageMode === 'upload' && imageFile) {
        const formData = new FormData();
        formData.append('image', imageFile);
        formData.append('caption', caption);

        res = await api.post('/posts', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
      } else {
        res = await api.post('/posts', {
          image: imageUrl.trim(),
          caption: caption.trim()
        });
      }

      if (res.data.success) {
        // Reset form
        setImageFile(null);
        setImageUrl('');
        setPreviewUrl('');
        setCaption('');
        if (onPostCreated) onPostCreated(res.data.post);
        onClose();
      }
    } catch (err) {
      console.error('[Create Post Error]:', err);
      setError(err.response?.data?.message || 'Failed to create post. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-container create-post-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>Create new post</h3>
          <button onClick={onClose} className="modal-close-btn">
            <X size={20} />
          </button>
        </div>

        {error && <div className="modal-error-banner">{error}</div>}

        <form onSubmit={handleSubmit} className="create-post-form">
          {/* Mode Switcher */}
          <div className="tab-pill-group">
            <button
              type="button"
              className={`tab-pill ${imageMode === 'upload' ? 'active' : ''}`}
              onClick={() => { setImageMode('upload'); setError(''); }}
            >
              <Upload size={16} /> Upload File
            </button>
            <button
              type="button"
              className={`tab-pill ${imageMode === 'url' ? 'active' : ''}`}
              onClick={() => { setImageMode('url'); setError(''); }}
            >
              <LinkIcon size={16} /> Image URL
            </button>
          </div>

          {/* Media Preview / Selector */}
          <div className="media-selector-area">
            {previewUrl ? (
              <div className="preview-container">
                <img src={previewUrl} alt="Preview" className="media-preview" />
                <button 
                  type="button" 
                  onClick={() => { setPreviewUrl(''); setImageFile(null); setImageUrl(''); }}
                  className="change-image-btn"
                >
                  Change Image
                </button>
              </div>
            ) : (
              <>
                {imageMode === 'upload' ? (
                  <div 
                    className="dropzone"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <input 
                      type="file" 
                      ref={fileInputRef} 
                      onChange={handleFileChange}
                      accept="image/*" 
                      style={{ display: 'none' }}
                    />
                    <ImageIcon size={48} className="dropzone-icon" />
                    <p className="dropzone-text">Click or drag photos here</p>
                    <span className="dropzone-subtext">JPG, PNG, WEBP, GIF up to 10MB</span>
                  </div>
                ) : (
                  <div className="url-input-container">
                    <input 
                      type="url" 
                      placeholder="Paste image link (e.g. https://images.unsplash.com/...)"
                      value={imageUrl}
                      onChange={handleUrlChange}
                      className="form-input"
                    />
                  </div>
                )}
              </>
            )}
          </div>

          {/* Caption Input */}
          <div className="caption-input-container">
            <label className="input-label">Caption</label>
            <textarea
              placeholder="Write a caption... (optional)"
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              maxLength={2200}
              rows={3}
              className="caption-textarea"
            />
            <div className="char-counter">{caption.length} / 2200</div>
          </div>

          {/* Submit */}
          <div className="modal-footer">
            <button 
              type="button" 
              onClick={onClose} 
              className="btn-secondary"
              disabled={loading}
            >
              Cancel
            </button>
            <button 
              type="submit" 
              className="btn-primary" 
              disabled={loading || !previewUrl}
            >
              {loading ? (
                <>
                  <Loader2 size={16} className="spin-icon" /> Sharing...
                </>
              ) : (
                'Share Post'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreatePostModal;

