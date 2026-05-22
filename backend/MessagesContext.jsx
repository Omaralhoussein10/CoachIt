import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useAuth } from './AuthContext';

const MessagesContext = createContext(null);

export function MessagesProvider({ children }) {
  const { user, authFetch } = useAuth();

  // conversations: { [otherUserId]: { clientId, clientName, clientAvatar, messages: [] } }
  const [conversations, setConversations] = useState({});
  const [loadingConvId, setLoadingConvId] = useState(null);

  // ── Coach: load sidebar conversation list ──────────────────────────────────
  const loadConversationList = useCallback(async () => {
    if (!user || user.role !== 'coach') return;
    try {
      const data = await authFetch('/messages/conversations');
      // Build conversations map from summary data
      setConversations(prev => {
        const next = { ...prev };
        data.forEach(conv => {
          const key = String(conv.clientId);
          next[key] = {
            ...(next[key] || {}),
            clientId: String(conv.clientId),
            clientName: conv.clientName,
            clientAvatar: conv.clientName ? conv.clientName[0] : '?',
            unreadCount: conv.unreadCount,
            lastMessage: conv.lastMessage,
            lastAt: conv.lastAt,
            messages: next[key]?.messages || [],
          };
        });
        return next;
      });
    } catch (err) {
      console.error('Failed to load conversations:', err);
    }
  }, [user]); // eslint-disable-line

  // ── Load full thread for a specific conversation ───────────────────────────
  const loadThread = useCallback(async (otherUserId) => {
    setLoadingConvId(otherUserId);
    try {
      const messages = await authFetch(`/messages/${otherUserId}`);
      setConversations(prev => ({
        ...prev,
        [String(otherUserId)]: {
          ...(prev[String(otherUserId)] || { clientId: String(otherUserId), clientName: '', clientAvatar: '?', messages: [] }),
          messages: messages.map(m => ({
            id: m.id,
            from: m.senderId === user?.id ? (user.role === 'coach' ? 'coach' : 'client') : (user.role === 'coach' ? 'client' : 'coach'),
            text: m.text,
            time: new Date(m.sentAt).toLocaleString('en-GB', { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }).replace(',', ''),
            read: m.isRead,
          })),
        }
      }));
    } catch (err) {
      console.error('Failed to load thread:', err);
    } finally {
      setLoadingConvId(null);
    }
  }, [user]); // eslint-disable-line

  // ── Client: load conversation with coach ───────────────────────────────────
  const loadClientThread = useCallback(async (coachId) => {
    await loadThread(coachId);
    setConversations(prev => {
      const key = String(coachId);
      const existing = prev[key] || {};
      return {
        ...prev,
        [key]: {
          ...existing,
          clientId: String(coachId),
          clientName: 'Coach',
          clientAvatar: 'C',
        }
      };
    });
  }, [loadThread]);

  // ── Send a message ─────────────────────────────────────────────────────────
  const sendMessage = useCallback(async (receiverId, fromRole, text) => {
    try {
      const msg = await authFetch(`/messages/${receiverId}`, {
        method: 'POST',
        body: JSON.stringify({ text }),
      });
      const newMsg = {
        id: msg.id,
        from: fromRole,
        text: msg.text,
        time: new Date(msg.sentAt).toLocaleString('en-GB', { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }).replace(',', ''),
        read: false,
      };
      setConversations(prev => {
        const key = String(receiverId);
        const existing = prev[key] || { clientId: String(receiverId), clientName: '', clientAvatar: '?', messages: [] };
        return {
          ...prev,
          [key]: { ...existing, messages: [...existing.messages, newMsg] },
        };
      });
    } catch (err) {
      console.error('Failed to send message:', err);
    }
  }, []); // eslint-disable-line

  // ── Mark read (optimistic local update; server marks read on loadThread) ───
  const markRead = useCallback((conversationId, role) => {
    setConversations(prev => {
      const conv = prev[conversationId];
      if (!conv) return prev;
      return {
        ...prev,
        [conversationId]: {
          ...conv,
          unreadCount: 0,
          messages: conv.messages.map(m =>
            m.from !== role ? { ...m, read: true } : m
          ),
        }
      };
    });
  }, []);

  return (
    <MessagesContext.Provider value={{
      conversations,
      loadConversationList,
      loadThread,
      loadClientThread,
      sendMessage,
      markRead,
      loadingConvId,
    }}>
      {children}
    </MessagesContext.Provider>
  );
}

export function useMessages() { return useContext(MessagesContext); }
