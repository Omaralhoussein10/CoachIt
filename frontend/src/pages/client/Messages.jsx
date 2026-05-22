import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  Dumbbell,
  MessageCircle,
  Inbox,
  Send,
  Circle,
  LoaderCircle,
} from 'lucide-react';

import { DashLayout } from '../../components/Navbar';
import { useAuth } from '../../context/AuthContext';

export default function Messages() {
  const { user, authFetch } = useAuth();

  const coachId = user?.coachId || 1;

  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [loading, setLoading] = useState(true);

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  const loadThread = useCallback(async () => {
    try {
      const data = await authFetch(`/messages/${coachId}`);

      setMessages(
        data.map(m => ({
          id: m.id,
          from: m.senderId === user?.id ? 'client' : 'coach',
          text: m.text,
          time: new Date(m.sentAt).toLocaleTimeString('en-GB', {
            hour: '2-digit',
            minute: '2-digit',
          }),
          date: new Date(m.sentAt).toLocaleDateString('en-GB'),
          sentAt: m.sentAt,
        }))
      );
    } catch (err) {
      console.error('Failed to load messages:', err);
    } finally {
      setLoading(false);
    }
  }, [authFetch, coachId, user?.id]);

  useEffect(() => {
    loadThread();
  }, [loadThread]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  const handleSend = async () => {
    if (!inputValue.trim()) return;

    const text = inputValue.trim();
    setInputValue('');

    try {
      const msg = await authFetch(`/messages/${coachId}`, {
        method: 'POST',
        body: JSON.stringify({ text }),
      });

      const newMsg = {
        id: msg.id,
        from: 'client',
        text: msg.text,
        time: new Date(msg.sentAt).toLocaleTimeString('en-GB', {
          hour: '2-digit',
          minute: '2-digit',
        }),
        date: new Date(msg.sentAt).toLocaleDateString('en-GB'),
        sentAt: msg.sentAt,
      };

      setMessages(prev => [...prev, newMsg]);
      inputRef.current?.focus();
    } catch (err) {
      console.error('Failed to send message:', err);
    }
  };

  const handleKeyDown = event => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      handleSend();
    }
  };

  return (
    <DashLayout>
      <div style={{ padding: '36px 32px', maxWidth: '800px' }}>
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
            COACH <span style={{ color: 'var(--electric)' }}>MESSAGES</span>
          </h1>

          <p style={{ color: 'var(--text-dim)', fontSize: '0.88rem' }}>
            Direct messaging with your coach
          </p>
        </div>

        <div
          style={{
            background: 'var(--surface)',
            border: '1px solid var(--border-subtle)',
            borderRadius: 'var(--radius-lg)',
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column',
            height: 'calc(100vh - 220px)',
            maxHeight: '640px',
          }}
        >
          <div
            style={{
              padding: '18px 24px',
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
                background: 'linear-gradient(135deg, var(--electric), #0099CC)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--void)',
                flexShrink: 0,
              }}
            >
              <Dumbbell size={21} />
            </div>

            <div>
              <div
                style={{
                  fontWeight: 700,
                  fontSize: '0.95rem',
                  color: 'var(--text)',
                }}
              >
                Your Coach
              </div>

              <div
                style={{
                  fontSize: '0.72rem',
                  color: 'var(--electric)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '5px',
                }}
              >
                <Circle size={8} fill="var(--electric)" />
                CoachIt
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
            {loading ? (
              <div
                style={{
                  textAlign: 'center',
                  color: 'var(--text-muted)',
                  marginTop: '40px',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '10px',
                }}
              >
                <LoaderCircle
                  size={34}
                  style={{ animation: 'spin 1s linear infinite' }}
                />
                <div>Loading messages...</div>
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
                  size={46}
                  style={{
                    marginBottom: '12px',
                    color: 'var(--text-muted)',
                  }}
                />

                <div style={{ fontWeight: 600, marginBottom: '6px' }}>
                  No messages yet
                </div>

                <div style={{ fontSize: '0.82rem' }}>
                  Send a message to start a conversation with your coach!
                </div>
              </div>
            ) : (
              messages.map((msg, index) => {
                const showDate =
                  index === 0 || messages[index - 1]?.date !== msg.date;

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
                          msg.from === 'client' ? 'flex-end' : 'flex-start',
                        alignItems: 'flex-end',
                        gap: '8px',
                      }}
                    >
                      {msg.from === 'coach' && (
                        <div
                          style={{
                            width: '30px',
                            height: '30px',
                            borderRadius: '8px',
                            background:
                              'linear-gradient(135deg, var(--electric), #0099CC)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: 'var(--void)',
                            flexShrink: 0,
                          }}
                        >
                          <Dumbbell size={15} />
                        </div>
                      )}

                      <div
                        style={{
                          maxWidth: '70%',
                          padding: '11px 16px',
                          borderRadius:
                            msg.from === 'client'
                              ? '16px 16px 4px 16px'
                              : '16px 16px 16px 4px',
                          background:
                            msg.from === 'client'
                              ? 'linear-gradient(135deg, var(--electric), #0099CC)'
                              : 'rgba(255,255,255,0.06)',
                          border:
                            msg.from === 'client'
                              ? 'none'
                              : '1px solid var(--border-subtle)',
                          color:
                            msg.from === 'client' ? 'var(--void)' : 'var(--text)',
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
                            textAlign: msg.from === 'client' ? 'right' : 'left',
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
              onChange={event => setInputValue(event.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Message your coach... (Enter to send)"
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
              onFocus={event => {
                event.target.style.borderColor = 'var(--electric)';
              }}
              onBlur={event => {
                event.target.style.borderColor = 'var(--border-subtle)';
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
                color: inputValue.trim() ? 'var(--void)' : 'var(--text-muted)',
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
        </div>
      </div>

      <style>{`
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