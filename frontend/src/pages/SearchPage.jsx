import React, { useState, useEffect } from 'react';
import { Search as SearchIcon, Users, Loader2, Sparkles, Compass } from 'lucide-react';
import UserCard from '../components/UserCard';
import api from '../services/api';

const SearchPage = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [users, setUsers] = useState([]);
  const [suggested, setSuggested] = useState([]);
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  // Load recommended explorers initially
  useEffect(() => {
    const fetchSuggested = async () => {
      try {
        const res = await api.get('/users/suggested');
        if (res.data.success) {
          setSuggested(res.data.users);
        }
      } catch (err) {
        console.error('[Suggested Error]:', err);
      }
    };
    fetchSuggested();
  }, []);

  useEffect(() => {
    if (!searchTerm.trim()) {
      setUsers([]);
      setHasSearched(false);
      return;
    }

    const delayDebounce = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await api.get(`/users/search?q=${encodeURIComponent(searchTerm.trim())}`);
        if (res.data.success) {
          setUsers(res.data.users);
          setHasSearched(true);
        }
      } catch (err) {
        console.error('[Search Error]:', err);
      } finally {
        setLoading(false);
      }
    }, 300);

    return () => clearTimeout(delayDebounce);
  }, [searchTerm]);

  return (
    <div className="search-modern-wrapper">
      <div className="search-header-panel">
        <div className="search-title-row">
          <div className="search-badge-pill">
            <Compass size={14} />
            <span>Discover Community</span>
          </div>
          <h2 className="search-modern-title">Find Explorers & Creators</h2>
          <p className="search-modern-desc">Search across thousands of members by username or full name.</p>
        </div>

        <div className="search-bar-modern">
          <SearchIcon size={20} className="search-bar-icon" />
          <input
            type="text"
            placeholder="Type a username, name, or keyword..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-modern-input"
            autoFocus
          />
          {loading && <Loader2 size={18} className="spin-icon search-spin-icon" />}
        </div>
      </div>

      <div className="search-content-section">
        {loading ? (
          <div className="search-status-glass">
            <Loader2 size={32} className="spin-icon loader-accent" />
            <p>Searching ExploreChat network...</p>
          </div>
        ) : hasSearched && users.length === 0 ? (
          <div className="search-status-glass">
            <Users size={44} className="empty-search-icon" />
            <h4>No accounts found matching "{searchTerm}"</h4>
            <p>Try refining your search keyword or check for spelling errors.</p>
          </div>
        ) : users.length > 0 ? (
          <div className="search-results-modern">
            <span className="results-header-text">Found {users.length} {users.length === 1 ? 'member' : 'members'}</span>
            <div className="search-cards-list">
              {users.map((u) => (
                <UserCard key={u._id} user={u} initialFollowing={u.isFollowing} />
              ))}
            </div>
          </div>
        ) : (
          <div className="suggested-discovery-section">
            <div className="discovery-header">
              <Sparkles size={16} className="sparkle-icon" />
              <span>Recommended Creators to Follow</span>
            </div>
            <div className="suggested-cards-grid">
              {suggested.map((u) => (
                <UserCard key={u._id} user={u} initialFollowing={false} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SearchPage;
