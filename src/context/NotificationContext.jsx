import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';
import api, { TOKEN_KEY } from '../api/axios';
import { useAuth } from './AuthContext';

const NotificationContext = createContext(null);

// Where the Socket.IO server lives (same origin in development thanks to the Vite proxy)
function socketUrl() {
  if (import.meta.env.VITE_SOCKET_URL) return import.meta.env.VITE_SOCKET_URL;
  if (import.meta.env.VITE_API_URL) return import.meta.env.VITE_API_URL.replace(/\/api\/?$/, '');
  return window.location.origin;
}

export function NotificationProvider({ children }) {
  const { user } = useAuth();
  const [socket, setSocket] = useState(null);
  const [connected, setConnected] = useState(false);
  const [items, setItems] = useState([]);
  const [unread, setUnread] = useState(0);
  const [toasts, setToasts] = useState([]);

  const loadList = useCallback(
    () =>
      api
        .get('/notifications')
        .then((res) => {
          setItems(res.data.notifications);
          setUnread(res.data.unreadCount);
        })
        .catch(() => {}),
    []
  );

  const pushToast = useCallback((n) => {
    setToasts((t) => [...t, { id: n._id, title: n.title, message: n.message, bookingId: n.booking }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== n._id)), 7000);
  }, []);

  // One socket per logged-in user. It is closed on logout, so the next user starts clean.
  useEffect(() => {
    if (!user) {
      setItems([]);
      setUnread(0);
      setSocket(null);
      setConnected(false);
      return undefined;
    }

    loadList();
    const s = io(socketUrl(), {
      // a function, so a reconnect always sends the CURRENT token
      auth: (cb) => cb({ token: localStorage.getItem(TOKEN_KEY) }),
    });
    s.on('connect', () => {
      setConnected(true);
      loadList(); // after a reconnect, catch up on anything we missed while offline
    });
    s.on('disconnect', () => setConnected(false));
    s.on('notification:new', ({ notification, unreadCount }) => {
      setItems((prev) => [notification, ...prev.filter((x) => x._id !== notification._id)].slice(0, 30));
      setUnread(unreadCount);
      pushToast(notification);
    });
    s.on('notification:unread', ({ unreadCount }) => {
      setUnread(unreadCount);
      loadList(); // another tab marked something as read: refresh our list too
    });
    setSocket(s);

    return () => {
      s.close();
      setSocket(null);
      setConnected(false);
    };
  }, [user?._id]); // eslint-disable-line react-hooks/exhaustive-deps

  const markRead = async (id) => {
    setItems((prev) => prev.map((n) => (n._id === id ? { ...n, read: true } : n)));
    try {
      const res = await api.patch(`/notifications/${id}/read`);
      setUnread(res.data.unreadCount);
    } catch {
      loadList();
    }
  };

  const markAllRead = async () => {
    setItems((prev) => prev.map((n) => ({ ...n, read: true })));
    setUnread(0);
    try {
      await api.patch('/notifications/read-all');
    } catch {
      loadList();
    }
  };

  const dismissToast = (id) => setToasts((t) => t.filter((x) => x.id !== id));

  return (
    <NotificationContext.Provider
      value={{ socket, connected, items, unread, toasts, markRead, markAllRead, dismissToast }}
    >
      {children}
    </NotificationContext.Provider>
  );
}

export const useNotifications = () => useContext(NotificationContext);

// Run `handler` whenever the server pushes `event`. Example:
//   useSocketEvent('booking:status', (e) => { if (e.bookingId === id) reload(); });
export function useSocketEvent(event, handler) {
  const { socket } = useNotifications();
  const latest = useRef(handler);
  latest.current = handler; // always call the newest handler without re-subscribing

  useEffect(() => {
    if (!socket) return undefined;
    const fn = (...args) => latest.current(...args);
    socket.on(event, fn);
    return () => socket.off(event, fn);
  }, [socket, event]);
}
