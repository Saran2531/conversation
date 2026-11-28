import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { 
  Send, 
  MessageSquare, 
  Search, 
  Plus, 
  ArrowLeft, 
  Loader2, 
  User as UserIcon,
  CheckCheck,
  Sparkles
} from 'lucide-react';
import api, { formatImageUrl } from '../services/api';
import { useAuth } from '../context/AuthContext';

const MessagesPage = () => {
  const { user: currentUser } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialUserId = searchParams.get('user');

  const [conversations, setConversations] = useState([]);
  const [activePartner, setActivePartner] = useState(null);
  const [messages, setMessages] = useState([]);
  const [messageText, setMessageText] = useState('');
  const [loadingConversations, setLoadingConversations] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [sending, setSending] = useState(false);

  // User search for new chat
  const [showUserSearch, setShowUserSearch] = useState(false);
  const [userSearchQuery, setUserSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searchingUsers, setSearchingUsers] = useState(false);

  const messagesEndRef = useRef(null);

  // Scroll to bottom
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  // Fetch all conversations
  const fetchConversations = async () => {
    try {
      const res = await api.get('/messages');
      if (res.data.success) {
        setConversations(res.data.conversations || []);
      }
    } catch (err) {
      console.error('[Fetch Conversations Error]:', err);
    } finally {
      setLoadingConversations(false);
    }
  };

  // Fetch messages with specific partner
  const fetchMessages = async (partnerId, silent = false) => {
    if (!silent) setLoadingMessages(true);
    try {
      const res = await api.get(`/messages/${partnerId}`);
      if (res.data.success) {
        setActivePartner(res.data.otherUser);
        setMessages(res.data.messages || []);
      }
    } catch (err) {
      console.error('[Fetch Messages Error]:', err);
    } finally {
      if (!silent) setLoadingMessages(false);
    }
  };

  // Initial load
  useEffect(() => {
    fetchConversations();
  }, []);

  // Handle URL ?user=<id> param
  useEffect(() => {
    if (initialUserId) {
      fetchMessages(initialUserId);
    }
  }, [initialUserId]);

  // Periodic polling for incoming messages
  useEffect(() => {
    if (!activePartner?._id) return;

    const interval = setInterval(() => {
      fetchMessages(activePartner._id, true);
    }, 4000);

    return () => clearInterval(interval);
  }, [activePartner]);

  // Scroll to bottom when messages update
  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Send message
  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!messageText.trim() || !activePartner?._id || sending) return;

    const textToSend = messageText.trim();
    setMessageText('');
    setSending(true);

    try {
      const res = await api.post('/messages', {
        recipientId: activePartner._id,
        text: textToSend
      });

      if (res.data.success) {
        setMessages((prev) => [...prev, res.data.message]);
        fetchConversations(); // Update snippet in sidebar
      }
    } catch (err) {
      console.error('[Send Message Error]:', err);
    } finally {
      setSending(false);
    }
  };

  // User search for new chat
  useEffect(() => {
    if (!userSearchQuery.trim()) {
      setSearchResults([]);
      return;
    }

    const timer = setTimeout(async () => {
      setSearchingUsers(true);
      try {
        const res = await api.get(`/users/search?q=${encodeURIComponent(userSearchQuery.trim())}`);
        if (res.data.success) {
          // Filter out current user
          setSearchResults(res.data.users.filter((u) => u._id !== currentUser?._id));
        }
      } catch (err) {
        console.error('[Search User Error]:', err);
      } finally {
        setSearchingUsers(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [userSearchQuery]);

  const selectPartner = (partner) => {
    setActivePartner(partner);
    setSearchParams({ user: partner._id });
    setShowUserSearch(false);
    setUserSearchQuery('');
    fetchMessages(partner._id);
  };

  const formatMsgTime = (dateStr) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="messages-layout-container">
      {/* Conversations Left Panel */}
      <aside className={`messages-sidebar ${activePartner ? 'hide-mobile' : ''}`}>
        <div className="messages-sidebar-header">
          <div className="inbox-title-box">
            <h2>Messages</h2>
            <span className="online-user-tag">@{currentUser?.username}</span>
          </div>
          <button 
            onClick={() => setShowUserSearch(!showUserSearch)}
            className="new-chat-btn"
            title="Start new chat"
          >
            <Plus size={20} />
          </button>
        </div>

        {/* New Chat Search Drawer */}
        {showUserSearch && (
          <div className="new-chat-drawer">
            <div className="new-chat-input-wrap">
              <Search size={16} className="search-icon-sm" />
              <input
                type="text"
                placeholder="Search person to chat with..."
                value={userSearchQuery}
                onChange={(e) => setUserSearchQuery(e.target.value)}
                autoFocus
                className="new-chat-field"
              />
            </div>

            {searchingUsers ? (
              <div className="searching-spinner-box">
                <Loader2 size={18} className="spin-icon" />
              </div>
            ) : searchResults.length > 0 ? (
              <div className="search-users-popover">
                {searchResults.map((su) => (
                  <div
                    key={su._id}
                    className="popover-user-row"
                    onClick={() => selectPartner(su)}
                  >
                    <img src={formatImageUrl(su.profileImage)} alt={su.username} className="popover-avatar" />
                    <div className="popover-user-names">
                      <span className="popover-username">@{su.username}</span>
                      <span className="popover-fullname">{su.name}</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : userSearchQuery && (
              <div className="no-search-results">No users found</div>
            )}
          </div>
        )}

        {/* Conversations List */}
        <div className="conversations-list">
          {loadingConversations ? (
            <div className="conv-loader-box">
              <Loader2 size={24} className="spin-icon" />
            </div>
          ) : conversations.length === 0 ? (
            <div className="no-conversations-box">
              <MessageSquare size={36} className="empty-msg-icon" />
              <p>No messages yet.</p>
              <button 
                onClick={() => setShowUserSearch(true)} 
                className="btn-start-chat"
              >
                Start a conversation
              </button>
            </div>
          ) : (
            conversations.map((conv) => {
              const isActive = activePartner?._id === conv.partner._id;
              return (
                <div
                  key={conv.partner._id}
                  className={`conversation-item ${isActive ? 'active' : ''}`}
                  onClick={() => selectPartner(conv.partner)}
                >
                  <div className="conv-avatar-wrap">
                    <img
                      src={formatImageUrl(conv.partner.profileImage)}
                      alt={conv.partner.username}
                      className="conv-avatar-img"
                    />
                  </div>
                  <div className="conv-details">
                    <div className="conv-top-line">
                      <span className="conv-partner-name">{conv.partner.name}</span>
                      <span className="conv-timestamp">
                        {formatMsgTime(conv.lastMessage?.createdAt)}
                      </span>
                    </div>
                    <div className="conv-bottom-line">
                      <p className="conv-last-text">
                        {conv.lastMessage?.text || 'Started a chat'}
                      </p>
                      {conv.unreadCount > 0 && (
                        <span className="unread-badge">{conv.unreadCount}</span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </aside>

      {/* Chat Conversation Main Panel */}
      <section className={`messages-chat-panel ${!activePartner ? 'hide-mobile' : ''}`}>
        {activePartner ? (
          <>
            {/* Chat Header */}
            <header className="chat-header">
              <button 
                onClick={() => setActivePartner(null)} 
                className="back-to-inbox-btn mobile-only"
              >
                <ArrowLeft size={20} />
              </button>

              <Link to={`/profile/${activePartner._id}`} className="chat-partner-info">
                <img
                  src={formatImageUrl(activePartner.profileImage)}
                  alt={activePartner.username}
                  className="chat-header-avatar"
                />
                <div className="chat-partner-text">
                  <span className="chat-partner-name">{activePartner.name}</span>
                  <span className="chat-partner-handle">@{activePartner.username}</span>
                </div>
              </Link>
            </header>

            {/* Messages Thread */}
            <div className="messages-thread">
              {loadingMessages ? (
                <div className="thread-loader">
                  <Loader2 size={32} className="spin-icon loader-accent" />
                </div>
              ) : messages.length === 0 ? (
                <div className="empty-thread-card">
                  <div className="empty-thread-avatar-ring">
                    <img src={formatImageUrl(activePartner.profileImage)} alt="" className="empty-thread-avatar" />
                  </div>
                  <h4>{activePartner.name}</h4>
                  <p>@{activePartner.username}</p>
                  <span>Say hello and break the ice! 👋</span>
                </div>
              ) : (
                messages.map((m) => {
                  const isSentByMe = m.sender?._id === currentUser?._id;
                  return (
                    <div
                      key={m._id || Math.random()}
                      className={`message-bubble-row ${isSentByMe ? 'sent' : 'received'}`}
                    >
                      <div className="message-bubble">
                        <p className="message-bubble-text">{m.text}</p>
                        <span className="message-bubble-time">
                          {formatMsgTime(m.createdAt)}
                          {isSentByMe && <CheckCheck size={12} className="read-receipt-icon" />}
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Message Input Composer */}
            <form onSubmit={handleSendMessage} className="chat-composer">
              <input
                type="text"
                placeholder={`Message @${activePartner.username}...`}
                value={messageText}
                onChange={(e) => setMessageText(e.target.value)}
                className="chat-input-field"
                autoFocus
              />
              <button
                type="submit"
                disabled={!messageText.trim() || sending}
                className="chat-send-btn"
                title="Send Message"
              >
                {sending ? <Loader2 size={18} className="spin-icon" /> : <Send size={18} />}
              </button>
            </form>
          </>
        ) : (
          <div className="no-chat-selected-card">
            <div className="chat-bubble-glow-icon">
              <MessageSquare size={44} />
            </div>
            <h3>Your Direct Messages</h3>
            <p>Send private photos and messages to a friend or creator.</p>
            <button onClick={() => setShowUserSearch(true)} className="btn-modern-primary">
              Send Message
            </button>
          </div>
        )}
      </section>
    </div>
  );
};

export default MessagesPage;

