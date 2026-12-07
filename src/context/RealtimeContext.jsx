import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { io } from "socket.io-client";
import { useAuth } from "@/context/AuthContext";
import { API_BASE_URL, apiRequest } from "@/lib/apiClient";

const RealtimeContext = createContext(null);

const SOCKET_URL = (
  import.meta.env.VITE_SOCKET_URL || API_BASE_URL.replace(/\/api\/?$/, "")
)
  .trim()
  .replace(/\/+$/, "");

const MAX_ACTIVITIES = 100;
const MAX_MESSAGES = 150;
const MAX_TOASTS = 4;

export function RealtimeProvider({ children }) {
  const { user, isAuthenticated } = useAuth();
  const userId = user?.id ?? user?._id ?? null;

  const [connectionStatus, setConnectionStatus] = useState("disconnected");
  const [socketError, setSocketError] = useState("");
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [members, setMembers] = useState([]);
  const [activities, setActivities] = useState([]);
  const [messages, setMessages] = useState([]);
  const [typingByChannel, setTypingByChannel] = useState({});
  const [toasts, setToasts] = useState([]);

  const socketRef = useRef(null);
  const taskListenersRef = useRef(new Set());
  const typingTimersRef = useRef(new Map());

  const pushToast = useCallback((notification) => {
    const id = `${notification.id || Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [{ ...notification, toastId: id }, ...prev].slice(0, MAX_TOASTS));
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.toastId !== id));
    }, 6000);
  }, []);

  const dismissToast = useCallback((toastId) => {
    setToasts((prev) => prev.filter((t) => t.toastId !== toastId));
  }, []);

  const refreshHistory = useCallback(async (signal) => {
    if (!isAuthenticated) return;
    try {
      const [actRes, msgRes, memRes] = await Promise.all([
        apiRequest("/activity?limit=50", { signal }),
        apiRequest("/chat/messages?limit=80", { signal }),
        apiRequest("/chat/members", { signal }),
      ]);
      if (Array.isArray(actRes?.data)) setActivities(actRes.data);
      if (Array.isArray(msgRes?.data)) setMessages(msgRes.data);
      if (Array.isArray(memRes?.data)) setMembers(memRes.data);
    } catch (err) {
      if (err?.name !== "AbortError") {
        setSocketError((prev) => prev || err?.message || "Failed to load activity history");
      }
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (!isAuthenticated || !userId) {
      if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current = null;
      }
      setConnectionStatus("disconnected");
      setSocketError("");
      setOnlineUsers([]);
      setMembers([]);
      setActivities([]);
      setMessages([]);
      setTypingByChannel({});
      setToasts([]);
      return undefined;
    }

    const controller = new AbortController();
    refreshHistory(controller.signal);

    setConnectionStatus("connecting");
    setSocketError("");

    const socket = io(SOCKET_URL, {
      withCredentials: true,
      transports: ["websocket", "polling"],
      reconnectionAttempts: 10,
      reconnectionDelay: 1000,
    });
    socketRef.current = socket;

    socket.on("connect", () => {
      setConnectionStatus("connected");
      setSocketError("");
    });

    socket.on("connection:ready", (payload) => {
      setConnectionStatus("connected");
      if (Array.isArray(payload?.onlineUsers)) {
        setOnlineUsers(payload.onlineUsers);
      }
    });

    socket.on("disconnect", () => {
      setConnectionStatus("disconnected");
    });

    socket.io.on("reconnect_attempt", () => {
      setConnectionStatus("reconnecting");
    });

    socket.on("connect_error", (err) => {
      setConnectionStatus("error");
      setSocketError(err?.message || "Real-time connection failed");
    });

    socket.on("presence:update", (payload) => {
      if (Array.isArray(payload?.onlineUsers)) {
        setOnlineUsers(payload.onlineUsers);
      }
    });

    socket.on("activity:new", (event) => {
      if (!event?.id) return;
      setActivities((prev) => {
        if (prev.some((item) => item.id === event.id)) return prev;
        return [event, ...prev].slice(0, MAX_ACTIVITIES);
      });
    });

    socket.on("activity:cleared", () => {
      setActivities([]);
    });

    socket.on("activity:read", ({ ids }) => {
      setActivities((prev) =>
        prev.map((item) => {
          if (ids !== "all" && Array.isArray(ids) && !ids.includes(item.id)) {
            return item;
          }
          const readBy = Array.isArray(item.readBy) ? item.readBy : [];
          if (readBy.includes(userId)) return item;
          return { ...item, readBy: [...readBy, userId] };
        })
      );
    });

    socket.on("chat:new", (msg) => {
      if (!msg?.id) return;
      setMessages((prev) => {
        if (prev.some((m) => m.id === msg.id)) return prev;
        return [...prev, msg].slice(-MAX_MESSAGES);
      });

      const senderId = msg.sender?.userId;
      if (senderId) {
        setTypingByChannel((prev) => {
          const channelMap = { ...(prev[msg.channel] || {}) };
          delete channelMap[senderId];
          return { ...prev, [msg.channel]: channelMap };
        });
      }
    });

    socket.on("chat:deleted", ({ id }) => {
      if (!id) return;
      setMessages((prev) => prev.filter((m) => m.id !== id));
    });

    socket.on("chat:typing", ({ userId: typerId, name, channel = "general", isTyping }) => {
      if (!typerId || typerId === userId) return;
      const timerKey = `${channel}:${typerId}`;
      const existingTimer = typingTimersRef.current.get(timerKey);
      if (existingTimer) clearTimeout(existingTimer);

      setTypingByChannel((prev) => {
        const channelMap = { ...(prev[channel] || {}) };
        if (isTyping) {
          channelMap[typerId] = name;
        } else {
          delete channelMap[typerId];
        }
        return { ...prev, [channel]: channelMap };
      });

      if (isTyping) {
        const timeout = setTimeout(() => {
          setTypingByChannel((prev) => {
            const channelMap = { ...(prev[channel] || {}) };
            delete channelMap[typerId];
            return { ...prev, [channel]: channelMap };
          });
          typingTimersRef.current.delete(timerKey);
        }, 4000);
        typingTimersRef.current.set(timerKey, timeout);
      }
    });

    socket.on("notification:new", (notification) => {
      if (!notification) return;
      const actorId = notification.actor?.userId;
      if (actorId && actorId === userId) return;
      pushToast(notification);
    });

    const forwardTaskEvent = (type) => (payload) => {
      for (const listener of taskListenersRef.current) {
        listener({ type, payload });
      }
    };

    const onTaskCreated = forwardTaskEvent("task:created");
    const onTaskUpdated = forwardTaskEvent("task:updated");
    const onTaskDeleted = forwardTaskEvent("task:deleted");
    const onTaskCleared = forwardTaskEvent("task:cleared");

    socket.on("task:created", onTaskCreated);
    socket.on("task:updated", onTaskUpdated);
    socket.on("task:deleted", onTaskDeleted);
    socket.on("task:cleared", onTaskCleared);

    const timersMap = typingTimersRef.current;
    return () => {
      controller.abort();
      for (const timer of timersMap.values()) {
        clearTimeout(timer);
      }
      timersMap.clear();
      socket.disconnect();
      if (socketRef.current === socket) {
        socketRef.current = null;
      }
    };
  }, [isAuthenticated, userId, pushToast, refreshHistory]);

  const sendMessage = useCallback(
    async ({ content, channel = "general", kind = "message", linkedTask = null }) => {
      const socket = socketRef.current;
      if (socket?.connected) {
        return new Promise((resolve, reject) => {
          socket.timeout(5000).emit(
            "chat:send",
            { content, channel, kind, linkedTask },
            (err, res) => {
              if (err) {
                reject(new Error("Message send timed out"));
                return;
              }
              if (!res?.ok) {
                reject(new Error(res?.error || "Failed to send message"));
                return;
              }
              resolve(res.data);
            }
          );
        });
      }

      const payload = await apiRequest("/chat/messages", {
        method: "POST",
        body: { content, channel, kind, linkedTask },
      });
      if (payload?.data) {
        setMessages((prev) =>
          prev.some((m) => m.id === payload.data.id) ? prev : [...prev, payload.data]
        );
      }
      return payload?.data ?? null;
    },
    []
  );

  const deleteMessage = useCallback(async (messageId) => {
    const socket = socketRef.current;
    if (socket?.connected) {
      return new Promise((resolve, reject) => {
        socket.timeout(5000).emit("chat:delete", { messageId }, (err, res) => {
          if (err) {
            reject(new Error("Delete timed out"));
            return;
          }
          if (!res?.ok) {
            reject(new Error(res?.error || "Failed to delete message"));
            return;
          }
          resolve(res.data);
        });
      });
    }

    await apiRequest(`/chat/messages/${messageId}`, { method: "DELETE" });
    setMessages((prev) => prev.filter((m) => m.id !== messageId));
    return { id: messageId };
  }, []);

  const sendTyping = useCallback((isTyping, channel = "general") => {
    const socket = socketRef.current;
    if (socket?.connected) {
      socket.emit("chat:typing", { isTyping, channel });
    }
  }, []);

  const markActivitiesRead = useCallback(
    async (ids = "all") => {
      if (!userId) return;
      const body = ids === "all" ? { all: true } : { ids };
      await apiRequest("/activity/read", { method: "POST", body });
      setActivities((prev) =>
        prev.map((item) => {
          if (ids !== "all" && Array.isArray(ids) && !ids.includes(item.id)) {
            return item;
          }
          const readBy = Array.isArray(item.readBy) ? item.readBy : [];
          if (readBy.includes(userId)) return item;
          return { ...item, readBy: [...readBy, userId] };
        })
      );
    },
    [userId]
  );

  const clearActivityFeed = useCallback(async () => {
    await apiRequest("/activity", { method: "DELETE" });
    setActivities([]);
  }, []);

  const subscribeTaskEvents = useCallback((listener) => {
    taskListenersRef.current.add(listener);
    return () => {
      taskListenersRef.current.delete(listener);
    };
  }, []);

  const unreadCount = useMemo(() => {
    if (!userId) return 0;
    return activities.filter(
      (item) => !Array.isArray(item.readBy) || !item.readBy.includes(userId)
    ).length;
  }, [activities, userId]);

  const value = {
    connectionStatus,
    socketError,
    onlineUsers,
    members,
    activities,
    messages,
    typingByChannel,
    toasts,
    unreadCount,
    sendMessage,
    deleteMessage,
    sendTyping,
    markActivitiesRead,
    clearActivityFeed,
    refreshHistory,
    dismissToast,
    subscribeTaskEvents,
  };

  return (
    <RealtimeContext.Provider value={value}>
      {children}
    </RealtimeContext.Provider>
  );
}

export function useRealtime() {
  return useContext(RealtimeContext);
}
