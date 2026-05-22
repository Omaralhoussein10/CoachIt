import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  Search,
  LoaderCircle,
  MessageCircle,
  MessagesSquare,
  Send,
  Circle,
  UserRound,
  Inbox,
} from 'lucide-react';

import { DashLayout } from '../../components/Navbar';
import { useAuth } from '../../context/AuthContext';

export default function CoachMessages() {
  const { authFetch, user } = useAuth();

  const [clients, setClients] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [loadingClients, setLoadingClients] = useState(true);
  const [loadingMsgs, setLoadingMsgs] = useState(false);
  const [search, setSearch] = useState('');

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  const loadClients = useCallback(async () => {
    try {
      const data = await authFetch('/messages/conversations');
      setClients(data);

      if (!selectedId && data.length > 0) {
        const first = data.find(c => c.lastMessage) || data[0];
        setSelectedId(String(first.clientId));
      }
    } catch (err) {
      console.error('Failed to load clients:', err);
    } finally {
      setLoadingClients(false);
    }
  }, [authFetch, selectedId]);

  useEffect(() => {
    loadClients();
  }, [loadClients]);

  const loadThread = useCallback(
    async clientId => {
      setLoadingMsgs(true);

      try {
        const data = await authFetch(`/messages/${clientId}`);

        setMessages(
          data.map(m => ({
            id: m.id,
            from: m.senderId === user?.id ? 'coach' : 'client',
            text: m.text,
            time: new Date(m.sentAt).toLocaleTimeString('en-GB', {
              hour: '2-digit',
              minute: '2-digit',
            }),
            date: new Date(m.sentAt).toLocaleDateString('en-GB'),
            sentAt: m.sentAt,
          }))
        );

        setClients(prev =>
          prev.map(c =>
            String(c.clientId) === String(clientId)
              ? { ...c, unreadCount: 0 }
              : c
          )
        );
      } catch (err) {
        console.error('Failed to load thread:', err);
      } finally {
        setLoadingMsgs(false);
      }
    },
    [authFetch, user?.id]
  );

  useEffect(() => {
    if (!selectedId) return;
    loadThread(selectedId);
  }, [selectedId, loadThread]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  const handleSelect = clientId => {
    setSelectedId(String(clientId));
    setInputValue('');
  };

  const handleSend = async () => {
    if (!inputValue.trim() || !selectedId) return;

    const text = inputValue.trim();
    setInputValue('');

    try {
      const msg = await authFetch(`/messages/${selectedId}`, {
        method: 'POST',
        body: JSON.stringify({ text }),
      });

      const newMsg = {
        id: msg.id,
        from: 'coach',
        text: msg.text,
        time: new Date(msg.sentAt).toLocaleTimeString('en-GB', {
          hour: '2-digit',
          minute: '2-digit',
        }),
        date: new Date(msg.sentAt).toLocaleDateString('en-GB'),
        sentAt: msg.sentAt,
      };

      setMessages(prev => [...prev, newMsg]);

      setClients(prev =>
        prev.map(c =>
          String(c.clientId) === String(selectedId)
            ? { ...c, lastMessage: text, lastAt: msg.sentAt }
            : c
        )
      );

      inputRef.current?.focus();
    } catch (err) {
      console.error('Failed to send:', err);
    }
  };

  const handleKeyDown = e => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const selectedClient = clients.find(
    c => String(c.clientId) === String(selectedId)
  );

  const totalUnread = clients.reduce(
    (sum, c) => sum + (c.unreadCount || 0),
    0
  );

  const filteredClients = clients.filter(c =>
    c.clientName?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <DashLayout>
      <div style={{ padding: '36px 32px', maxWidth: '1100px' }}>
        <div style={{ marginBottom: '28px' }}>
          <h1
            style={{
              fontFamily: 'var(--font-display)',
              fontWeight: 900,
              fontSize: 'clamp(2rem,4vw,2.8rem)',
              letterSpacing: '1px',
              marginBottom: '6px',
            }}
          >
            CLIENT <span style={{ color: 'var(--electric)' }}>MESSAGES</span>
          </h1>

          <p style={{ color: 'var(--text-dim)', fontSize: '0.88rem' }}>
            {totalUnread > 0 ? (
              <>
                <span style={{ color: 'var(--electric)', fontWeight: 700 }}>
                  {totalUnread} unread
                </span>{' '}
                message{totalUnread > 1 ? 's' : ''}
              </>
            ) : (
              'All messages read'
            )}
          </p>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '300px 1fr',
            gap: '16px',
            height: 'calc(100vh - 210px)',
            maxHeight: '660px',
          }}
          className="msg-grid"
        >
          <div
            style={{
              background: 'var(--surface)',
              border: '1px solid var(--border-subtle)',
              borderRadius: 'var(--radius-lg)',
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            <div
              style={{
                padding: '12px 16px',
                borderBottom: '1px solid var(--border-subtle)',
              }}
            >
              <div
                style={{
                  fontSize: '0.68rem',
                  fontWeight: 700,
                  color: 'var(--text-muted)',
                  letterSpacing: '2px',
                  textTransform: 'uppercase',
                  marginBottom: '8px',
                }}
              >
                CLIENTS ({clients.length})
              </div>

              <div style={{ position: 'relative' }}>
                <Search
                  size={15}
                  style={{
                    position: 'absolute',
                    left: '10px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: 'var(--text-muted)',
                  }}
                />

                <input
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder="Search clients..."
                  style={{
                    width: '100%',
                    boxSizing: 'border-box',
                    padding: '7px 10px 7px 30px',
                    borderRadius: '8px',
                    background: 'rgba(255,255,255,0.04)',
                    border: '1px solid var(--border-subtle)',
                    color: 'var(--text)',
                    fontSize: '0.8rem',
                    outline: 'none',
                  }}
                  onFocus={e => {
                    e.target.style.borderColor = 'var(--electric)';
                  }}
                  onBlur={e => {
                    e.target.style.borderColor = 'var(--border-subtle)';
                  }}
                />
              </div>
            </div>

            <div style={{ flex: 1, overflowY: 'auto' }}>
              {loadingClients && (
                <div
                  style={{
                    padding: '20px',
                    textAlign: 'center',
                    color: 'var(--text-muted)',
                    fontSize: '0.82rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                  }}
                >
                  <LoaderCircle
                    size={17}
                    style={{ animation: 'spin 1s linear infinite' }}
                  />
                  Loading...
                </div>
              )}

              {!loadingClients && filteredClients.length === 0 && (
                <div
                  style={{
                    padding: '40px 20px',
                    textAlign: 'center',
                    color: 'var(--text-muted)',
                    fontSize: '0.85rem',
                  }}
                >
                  <MessageCircle
                    size={34}
                    style={{ marginBottom: '8px', color: 'var(--text-muted)' }}
                  />
                  <div>No clients found</div>
                </div>
              )}

              {filteredClients.map(conv => {
                const unread = conv.unreadCount || 0;
                const isSelected = String(conv.clientId) === String(selectedId);

                return (
                  <button
                    key={conv.clientId}
                    onClick={() => handleSelect(conv.clientId)}
                    style={{
                      width: '100%',
                      padding: '14px 16px',
                      background: isSelected
                        ? 'rgba(0,212,255,0.08)'
                        : 'transparent',
                      border: 'none',
                      borderBottom: '1px solid var(--border-subtle)',
                      borderLeft: `3px solid ${
                        isSelected ? 'var(--electric)' : 'transparent'
                      }`,
                      cursor: 'pointer',
                      textAlign: 'left',
                      transition: 'var(--transition)',
                    }}
                    onMouseEnter={e => {
                      if (!isSelected) {
                        e.currentTarget.style.background =
                          'rgba(255,255,255,0.02)';
                      }
                    }}
                    onMouseLeave={e => {
                      if (!isSelected) {
                        e.currentTarget.style.background = 'transparent';
                      }
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: '10px',
                      }}
                    >
                      <div
                        style={{
                          width: '36px',
                          height: '36px',
                          borderRadius: '9px',
                          flexShrink: 0,
                          background: conv.lastMessage
                            ? 'linear-gradient(135deg, var(--neon), #00aa00)'
                            : 'rgba(255,255,255,0.08)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontWeight: 800,
                          fontSize: '0.88rem',
                          color: conv.lastMessage
                            ? 'var(--void)'
                            : 'var(--text-muted)',
                        }}
                      >
                        {conv.clientAvatar || conv.clientName?.[0] || '?'}
                      </div>

                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            marginBottom: '3px',
                          }}
                        >
                          <span
                            style={{
                              fontSize: '0.84rem',
                              fontWeight: 700,
                              color: 'var(--text)',
                            }}
                          >
                            {conv.clientName}
                          </span>

                          {unread > 0 && (
                            <span
                              style={{
                                background: 'var(--electric)',
                                color: 'var(--void)',
                                borderRadius: '50%',
                                minWidth: '18px',
                                height: '18px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: '0.62rem',
                                fontWeight: 800,
                                flexShrink: 0,
                                padding: '0 4px',
                              }}
                            >
                              {unread}
                            </span>
                          )}
                        </div>

                        <div
                          style={{
                            fontSize: '0.72rem',
                            color: conv.lastMessage
                              ? 'var(--text-muted)'
                              : 'rgba(255,255,255,0.2)',
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                          }}
                        >
                          {conv.lastMessage ||
                            'No messages yet - start a conversation'}
                        </div>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div
            style={{
              background: 'var(--surface)',
              border: '1px solid var(--border-subtle)',
              borderRadius: 'var(--radius-lg)',
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            {selectedClient ? (
              <>
                <div
                  style={{
                    padding: '16px 24px',
                    borderBottom: '1px solid var(--border-subtle)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                  }}
                >
                  <div
                    style={{
                      width: '40px',
                      height: '40px',
                      borderRadius: '10px',
                      background: 'linear-gradient(135deg, var(--neon), #00aa00)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 800,
                      color: 'var(--void)',
                      fontSize: '1rem',
                    }}
                  >
                    {selectedClient.clientAvatar || selectedClient.clientName?.[0]}
                  </div>

                  <div>
                    <div
                      style={{
                        fontWeight: 700,
                        fontSize: '0.95rem',
                        color: 'var(--text)',
                      }}
                    >
                      {selectedClient.clientName}
                    </div>

                    <div
                      style={{
                        fontSize: '0.72rem',
                        color:
                          selectedClient.clientStatus === 'disabled'
                            ? 'var(--danger)'
                            : 'var(--neon)',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '5px',
                      }}
                    >
                      <Circle
                        size={8}
                        fill={
                          selectedClient.clientStatus === 'disabled'
                            ? 'var(--danger)'
                            : 'var(--neon)'
                        }
                      />
                      {selectedClient.clientStatus === 'disabled'
                        ? 'Account Disabled'
                        : 'Active Client'}
                    </div>
                  </div>
                </div>

                <div
                  style={{
                    flex: 1,
                    overflowY: 'auto',
                    padding: '20px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '10px',
                  }}
                >
                  {loadingMsgs ? (
                    <div
                      style={{
                        textAlign: 'center',
                        color: 'var(--text-muted)',
                        marginTop: '40px',
                        fontSize: '0.85rem',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '8px',
                      }}
                    >
                      <LoaderCircle
                        size={17}
                        style={{ animation: 'spin 1s linear infinite' }}
                      />
                      Loading messages...
                    </div>
                  ) : messages.length === 0 ? (
                    <div
                      style={{
                        textAlign: 'center',
                        color: 'var(--text-muted)',
                        marginTop: '60px',
                      }}
                    >
                      <Inbox
                        size={44}
                        style={{
                          marginBottom: '12px',
                          color: 'var(--text-muted)',
                        }}
                      />
                      <div style={{ fontWeight: 600, marginBottom: '6px' }}>
                        No messages yet
                      </div>
                      <div style={{ fontSize: '0.8rem' }}>
                        Start the conversation with {selectedClient.clientName}!
                      </div>
                    </div>
                  ) : (
                    messages.map((msg, i) => {
                      const showDate =
                        i === 0 || messages[i - 1]?.date !== msg.date;

                      return (
                        <React.Fragment key={msg.id}>
                          {showDate && (
                            <div
                              style={{
                                textAlign: 'center',
                                fontSize: '0.7rem',
                                color: 'var(--text-muted)',
                                margin: '8px 0',
                                fontWeight: 600,
                              }}
                            >
                              {msg.date}
                            </div>
                          )}

                          <div
                            style={{
                              display: 'flex',
                              justifyContent:
                                msg.from === 'coach' ? 'flex-end' : 'flex-start',
                            }}
                          >
                            <div
                              style={{
                                maxWidth: '70%',
                                padding: '11px 16px',
                                borderRadius:
                                  msg.from === 'coach'
                                    ? '16px 16px 4px 16px'
                                    : '16px 16px 16px 4px',
                                background:
                                  msg.from === 'coach'
                                    ? 'linear-gradient(135deg, var(--electric), #0099CC)'
                                    : 'rgba(255,255,255,0.06)',
                                border:
                                  msg.from === 'coach'
                                    ? 'none'
                                    : '1px solid var(--border-subtle)',
                                color:
                                  msg.from === 'coach'
                                    ? 'var(--void)'
                                    : 'var(--text)',
                              }}
                            >
                              <div style={{ fontSize: '0.88rem', lineHeight: 1.55 }}>
                                {msg.text}
                              </div>

                              <div
                                style={{
                                  fontSize: '0.65rem',
                                  marginTop: '5px',
                                  opacity: 0.65,
                                  textAlign: 'right',
                                }}
                              >
                                {msg.time}
                              </div>
                            </div>
                          </div>
                        </React.Fragment>
                      );
                    })
                  )}

                  <div ref={messagesEndRef} />
                </div>

                <div
                  style={{
                    padding: '14px 20px',
                    borderTop: '1px solid var(--border-subtle)',
                    display: 'flex',
                    gap: '10px',
                    alignItems: 'flex-end',
                  }}
                >
                  <textarea
                    ref={inputRef}
                    value={inputValue}
                    onChange={e => setInputValue(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder={`Message ${selectedClient.clientName}... (Enter to send)`}
                    rows={1}
                    style={{
                      flex: 1,
                      background: 'rgba(255,255,255,0.05)',
                      border: '1px solid var(--border-subtle)',
                      borderRadius: '12px',
                      padding: '11px 16px',
                      color: 'var(--text)',
                      fontSize: '0.88rem',
                      resize: 'none',
                      outline: 'none',
                      fontFamily: 'inherit',
                      lineHeight: 1.5,
                      transition: 'border-color 0.2s',
                    }}
                    onFocus={e => {
                      e.target.style.borderColor = 'var(--electric)';
                    }}
                    onBlur={e => {
                      e.target.style.borderColor = 'var(--border-subtle)';
                    }}
                  />

                  <button
                    onClick={handleSend}
                    disabled={!inputValue.trim()}
                    style={{
                      padding: '11px 20px',
                      borderRadius: '12px',
                      border: 'none',
                      background: inputValue.trim()
                        ? 'var(--electric)'
                        : 'rgba(255,255,255,0.08)',
                      color: inputValue.trim()
                        ? 'var(--void)'
                        : 'var(--text-muted)',
                      fontWeight: 700,
                      fontSize: '0.85rem',
                      cursor: inputValue.trim() ? 'pointer' : 'not-allowed',
                      transition: 'all 0.2s',
                      flexShrink: 0,
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '7px',
                    }}
                  >
                    Send
                    <Send size={15} />
                  </button>
                </div>
              </>
            ) : (
              <div
                style={{
                  flex: 1,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexDirection: 'column',
                  gap: '12px',
                  color: 'var(--text-muted)',
                }}
              >
                <MessagesSquare size={52} />
                <span style={{ fontSize: '0.9rem' }}>
                  Select a client to chat
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      <style>{`
        @media(max-width:700px) {
          .msg-grid {
            grid-template-columns: 1fr !important;
            height: auto !important;
          }
        }

        input::placeholder,
        textarea::placeholder {
          color: rgba(232,244,248,0.2);
        }

        @keyframes spin {
          from {
            transform: rotate(0deg);
          }

          to {
            transform: rotate(360deg);
          }
        }
      `}</style>
    </DashLayout>
  );
}