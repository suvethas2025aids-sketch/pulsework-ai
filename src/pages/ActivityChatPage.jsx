import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Activity,
  AlertTriangle,
  AtSign,
  BellRing,
  CheckCheck,
  CheckCircle2,
  Hash,
  Link2,
  MessageSquare,
  PlusCircle,
  Radio,
  RefreshCw,
  Search,
  Send,
  Shield,
  Trash2,
  UserPlus,
  Users,
  Wifi,
  WifiOff,
  X,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useRealtime } from "@/context/RealtimeContext";
import { useTasks } from "@/context/TaskContext";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const ACTIVITY_FILTERS = [
  { value: "all", label: "All" },
  { value: "task", label: "Tasks" },
  { value: "team", label: "Team" },
  { value: "alert", label: "Alerts" },
];

const CHAT_CHANNELS = [
  { id: "general", label: "general", desc: "Team conversation & @mentions" },
  { id: "alerts", label: "alerts", desc: "Priority workspace broadcasts" },
  { id: "tasks", label: "tasks", desc: "Task coordination & handoffs" },
];

function getInitials(name) {
  if (typeof name !== "string" || !name.trim()) return "?";
  return (
    name
      .trim()
      .split(/\s+/)
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2) || "?"
  );
}

function formatRelativeTime(iso) {
  if (!iso) return "just now";
  const diffSec = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
  if (diffSec < 10) return "just now";
  if (diffSec < 60) return `${diffSec}s ago`;
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  return new Date(iso).toLocaleDateString();
}

function formatClockTime(iso) {
  if (!iso) return "";
  return new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function getEventStyle(type) {
  switch (type) {
    case "task.created":
      return { icon: PlusCircle, bg: "bg-indigo-50 text-indigo-600 border-indigo-200/70" };
    case "task.updated":
      return { icon: CheckCircle2, bg: "bg-blue-50 text-blue-600 border-blue-200/70" };
    case "task.deleted":
    case "task.cleared":
      return { icon: Trash2, bg: "bg-red-50 text-red-600 border-red-200/70" };
    case "user.joined":
    case "user.updated":
    case "user.deleted":
      return { icon: UserPlus, bg: "bg-emerald-50 text-emerald-600 border-emerald-200/70" };
    case "chat.alert":
      return { icon: AlertTriangle, bg: "bg-amber-50 text-amber-600 border-amber-200/70" };
    default:
      return { icon: Activity, bg: "bg-slate-100 text-slate-600 border-slate-200" };
  }
}

function renderMessageWithMentions(text) {
  const parts = String(text).split(/(@[a-zA-Z0-9._-]+)/g);
  return parts.map((part, idx) =>
    part.startsWith("@") && part.length > 1 ? (
      <span
        key={idx}
        className="inline-block bg-indigo-100/90 text-indigo-700 font-semibold px-1.5 py-0.5 rounded-md text-[13px]"
      >
        {part}
      </span>
    ) : (
      <span key={idx}>{part}</span>
    )
  );
}

export default function ActivityChatPage() {
  const { user, isAdmin } = useAuth();
  const { tasks } = useTasks();
  const realtime = useRealtime();
  const navigate = useNavigate();

  const userId = user?.id ?? user?._id ?? "";

  const [mobileTab, setMobileTab] = useState("chat");
  const [activityFilter, setActivityFilter] = useState("all");
  const [activitySearch, setActivitySearch] = useState("");
  const [unreadOnly, setUnreadOnly] = useState(false);

  const [channel, setChannel] = useState("general");
  const [draft, setDraft] = useState("");
  const [isAlertMode, setIsAlertMode] = useState(false);
  const [selectedTaskId, setSelectedTaskId] = useState("");
  const [showMentionsPicker, setShowMentionsPicker] = useState(false);
  const [sending, setSending] = useState(false);
  const [chatError, setChatError] = useState("");

  const messagesEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  const {
    connectionStatus,
    socketError,
    onlineUsers = [],
    members = [],
    activities = [],
    messages = [],
    typingByChannel = {},
    unreadCount = 0,
    sendMessage,
    deleteMessage,
    sendTyping,
    markActivitiesRead,
    clearActivityFeed,
    refreshHistory,
  } = realtime ?? {};

  const filteredActivities = useMemo(() => {
    return activities.filter((item) => {
      if (activityFilter !== "all" && item.category !== activityFilter) return false;
      const isUnread = !Array.isArray(item.readBy) || !item.readBy.includes(userId);
      if (unreadOnly && !isUnread) return false;
      if (activitySearch.trim()) {
        const q = activitySearch.toLowerCase();
        const hay = `${item.title} ${item.description} ${item.actor?.name || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [activities, activityFilter, activitySearch, unreadOnly, userId]);

  const channelMessages = useMemo(
    () => messages.filter((m) => (m.channel || "general") === channel),
    [messages, channel]
  );

  const channelCounts = useMemo(() => {
    const counts = { general: 0, alerts: 0, tasks: 0 };
    for (const m of messages) {
      const ch = m.channel || "general";
      if (counts[ch] !== undefined) counts[ch] += 1;
    }
    return counts;
  }, [messages]);

  const activeTypers = useMemo(() => {
    const map = typingByChannel[channel] || {};
    return Object.values(map);
  }, [typingByChannel, channel]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [channelMessages.length, channel]);

  useEffect(() => {
    return () => {
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    };
  }, []);

  const handleDraftChange = (value) => {
    setDraft(value);
    if (!sendTyping) return;
    sendTyping(Boolean(value.trim()), channel);
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    if (value.trim()) {
      typingTimeoutRef.current = setTimeout(() => {
        sendTyping(false, channel);
      }, 2000);
    }
  };

  const handleInsertMention = (member) => {
    const token = member.name.split(/\s+/)[0];
    setDraft((prev) => `${prev}${prev && !prev.endsWith(" ") ? " " : ""}@${token} `);
    setShowMentionsPicker(false);
  };

  const handleSend = async (e) => {
    e.preventDefault();
    const content = draft.trim();
    if (!content || !sendMessage) return;

    const linkedObj = selectedTaskId
      ? tasks.find((t) => t.id === selectedTaskId)
      : null;

    const linkedTask = linkedObj
      ? {
          id: linkedObj.id,
          title: linkedObj.title,
          status: linkedObj.status,
          priority: linkedObj.priority,
        }
      : null;

    const kind =
      isAlertMode || channel === "alerts"
        ? "alert"
        : linkedTask
          ? "task_share"
          : "message";

    setSending(true);
    setChatError("");
    try {
      await sendMessage({ content, channel, kind, linkedTask });
      setDraft("");
      setIsAlertMode(false);
      setSelectedTaskId("");
      sendTyping?.(false, channel);
    } catch (err) {
      setChatError(err?.message || "Failed to send message");
    } finally {
      setSending(false);
    }
  };

  const statusMeta = {
    connected: { label: "Live Connected", dot: "bg-emerald-500 animate-pulse", badge: "bg-emerald-50 text-emerald-700 border-emerald-200", Icon: Wifi },
    connecting: { label: "Connecting...", dot: "bg-amber-400 animate-pulse", badge: "bg-amber-50 text-amber-700 border-amber-200", Icon: RefreshCw },
    reconnecting: { label: "Reconnecting...", dot: "bg-amber-500 animate-pulse", badge: "bg-amber-50 text-amber-700 border-amber-200", Icon: RefreshCw },
    error: { label: "Connection Issue", dot: "bg-red-500", badge: "bg-red-50 text-red-700 border-red-200", Icon: WifiOff },
    disconnected: { label: "Offline", dot: "bg-slate-400", badge: "bg-slate-100 text-slate-600 border-slate-200", Icon: WifiOff },
  }[connectionStatus] ?? {
    label: "Offline",
    dot: "bg-slate-400",
    badge: "bg-slate-100 text-slate-600 border-slate-200",
    Icon: WifiOff,
  };

  return (
    <div className="page-padding w-full max-w-[1680px] mx-auto space-y-6">
      {/* ── Header & Live Presence Bar ───────────────────────── */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-[28px] lg:text-[30px] font-extrabold text-slate-900 tracking-tight">
              Live Activity &amp; Notification Chat
            </h1>
            <span
              className={cn(
                "inline-flex items-center gap-2 text-[12px] font-semibold px-3 py-1 rounded-full border",
                statusMeta.badge
              )}
            >
              <span className={cn("w-2 h-2 rounded-full", statusMeta.dot)} />
              {statusMeta.label}
            </span>
          </div>
          <p className="text-[15px] text-slate-500 mt-1">
            Authenticated real-time workspace stream, teammate presence, and @mention alerts via Socket.io
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <Button
            type="button"
            variant="outline"
            onClick={() => refreshHistory?.()}
            className="h-10 px-4 gap-2 text-[13px] rounded-xl"
          >
            <RefreshCw className="w-4 h-4" />
            Sync History
          </Button>
          {unreadCount > 0 && (
            <Button
              type="button"
              onClick={() => markActivitiesRead?.("all")}
              className="h-10 px-4 gap-2 text-[13px] gradient-primary border-0 rounded-xl shadow-sm"
            >
              <CheckCheck className="w-4 h-4" />
              Mark {unreadCount} Read
            </Button>
          )}
        </div>
      </div>

      {socketError && (
        <div className="flex items-center justify-between gap-3 bg-amber-50 border border-amber-200 text-amber-800 rounded-2xl px-4 py-3 text-[14px]">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>Real-time notice: {socketError}</span>
          </div>
          <button
            type="button"
            onClick={() => refreshHistory?.()}
            className="text-[13px] font-semibold underline cursor-pointer"
          >
            Retry sync
          </button>
        </div>
      )}

      {/* ── Online Teammates Presence Strip ──────────────────── */}
      <div className="card-surface rounded-2xl p-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200/80 flex items-center justify-center text-emerald-600 shrink-0">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[14px] font-bold text-slate-900">
              {onlineUsers.length} Online Now
              <span className="text-slate-400 font-normal ml-1.5">
                / {Math.max(members.length, onlineUsers.length)} workspace members
              </span>
            </p>
            <p className="text-[12px] text-slate-500">
              Authenticated via HttpOnly JWT session cookie
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {onlineUsers.length === 0 ? (
            <span className="text-[13px] text-slate-400">Waiting for active sockets...</span>
          ) : (
            onlineUsers.map((member) => (
              <div
                key={member.id}
                title={`${member.name} (${member.role}) — ${member.title || "Member"}`}
                className="inline-flex items-center gap-2 pl-1.5 pr-3 py-1 rounded-full bg-slate-50 border border-slate-200/80"
              >
                <span className="relative w-7 h-7 rounded-full gradient-primary text-white text-[11px] font-bold flex items-center justify-center">
                  {getInitials(member.name)}
                  <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white" />
                </span>
                <span className="text-[13px] font-semibold text-slate-700">
                  {member.id === userId ? `${member.name} (You)` : member.name}
                </span>
                {member.role === "admin" && (
                  <Shield className="w-3.5 h-3.5 text-indigo-500" />
                )}
              </div>
            ))
          )}
        </div>
      </div>

      {/* ── Mobile Switcher ──────────────────────────────────── */}
      <div className="flex xl:hidden items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200">
        <button
          type="button"
          onClick={() => setMobileTab("chat")}
          className={cn(
            "flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-[14px] font-semibold transition-all cursor-pointer",
            mobileTab === "chat" ? "bg-white text-indigo-600 shadow-xs" : "text-slate-600"
          )}
        >
          <MessageSquare className="w-4 h-4" />
          Notification Chat
        </button>
        <button
          type="button"
          onClick={() => setMobileTab("activity")}
          className={cn(
            "flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-[14px] font-semibold transition-all cursor-pointer",
            mobileTab === "activity" ? "bg-white text-indigo-600 shadow-xs" : "text-slate-600"
          )}
        >
          <Radio className="w-4 h-4" />
          Activity Feed
          {unreadCount > 0 && (
            <span className="text-[11px] px-1.5 py-0.5 rounded-full bg-indigo-100 text-indigo-700 font-bold">
              {unreadCount}
            </span>
          )}
        </button>
      </div>

      {/* ── Split Workspace Grid ─────────────────────────────── */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* ── Left Pane: Live Activity Feed ─────────────────── */}
        <section
          className={cn(
            "xl:col-span-5 card-surface rounded-2xl flex flex-col h-[640px]",
            mobileTab !== "activity" && "hidden xl:flex"
          )}
        >
          <div className="p-5 border-b border-slate-100 space-y-3.5 shrink-0">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                  <Radio className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-[17px] font-bold text-slate-900">Activity Feed</h2>
                  <p className="text-[12px] text-slate-500">
                    {activities.length} recorded event{activities.length === 1 ? "" : "s"}
                  </p>
                </div>
              </div>
              {isAdmin && activities.length > 0 && (
                <button
                  type="button"
                  onClick={() => clearActivityFeed?.()}
                  className="text-[12px] font-semibold text-slate-400 hover:text-red-600 px-2.5 py-1.5 rounded-lg hover:bg-red-50 transition-colors cursor-pointer"
                >
                  Clear Feed
                </button>
              )}
            </div>

            {/* Category filter tabs + unread toggle */}
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
                {ACTIVITY_FILTERS.map(({ value, label }) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setActivityFilter(value)}
                    className={cn(
                      "px-3 py-1.5 rounded-lg text-[12px] font-semibold transition-all cursor-pointer",
                      activityFilter === value
                        ? "bg-white text-slate-900 shadow-xs"
                        : "text-slate-500 hover:text-slate-800"
                    )}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setUnreadOnly((v) => !v)}
                className={cn(
                  "text-[12px] font-semibold px-3 py-1.5 rounded-xl border transition-colors cursor-pointer",
                  unreadOnly
                    ? "bg-indigo-50 text-indigo-700 border-indigo-200"
                    : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
                )}
              >
                Unread ({unreadCount})
              </button>
            </div>

            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={activitySearch}
                onChange={(e) => setActivitySearch(e.target.value)}
                placeholder="Filter activity by actor or task..."
                className="w-full h-9 pl-9 pr-3 text-[13px] bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-400"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
            {filteredActivities.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center px-6">
                <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-400 mb-3">
                  <Activity className="w-6 h-6" />
                </div>
                <p className="text-[15px] font-semibold text-slate-700">No activity events</p>
                <p className="text-[13px] text-slate-400 mt-1">
                  Create or update a task, or send a priority alert in chat to see live updates here.
                </p>
              </div>
            ) : (
              filteredActivities.map((item) => {
                const style = getEventStyle(item.type);
                const Icon = style.icon;
                const isUnread = !Array.isArray(item.readBy) || !item.readBy.includes(userId);

                return (
                  <div
                    key={item.id}
                    onClick={() => {
                      if (isUnread) markActivitiesRead?.([item.id]);
                    }}
                    className={cn(
                      "rounded-xl border p-3.5 flex items-start gap-3 transition-colors",
                      isUnread
                        ? "bg-indigo-50/40 border-indigo-200/80 cursor-pointer hover:bg-indigo-50/70"
                        : "bg-white border-slate-200/80"
                    )}
                  >
                    <div
                      className={cn(
                        "w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 mt-0.5",
                        style.bg
                      )}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[13px] font-bold text-slate-900 truncate">
                          {item.title}
                        </span>
                        <div className="flex items-center gap-1.5 shrink-0">
                          {isUnread && (
                            <span className="w-2 h-2 rounded-full bg-indigo-500" title="Unread" />
                          )}
                          <span className="text-[11px] text-slate-400 font-medium">
                            {formatRelativeTime(item.createdAt)}
                          </span>
                        </div>
                      </div>
                      <p className="text-[13px] text-slate-600 mt-0.5 leading-snug">
                        {item.description}
                      </p>
                      <div className="flex items-center gap-2 mt-2 flex-wrap">
                        <span className="text-[11px] font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
                          {item.actor?.name || "System"}
                        </span>
                        {item.target?.label && (
                          <span className="text-[11px] font-medium text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-md truncate max-w-[200px]">
                            {item.target.label}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </section>

        {/* ── Right Pane: Authenticated Notification Chat ───── */}
        <section
          className={cn(
            "xl:col-span-7 card-surface rounded-2xl flex flex-col h-[640px]",
            mobileTab !== "chat" && "hidden xl:flex"
          )}
        >
          {/* Channel Tabs */}
          <div className="px-5 py-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              {CHAT_CHANNELS.map((ch) => (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => setChannel(ch.id)}
                  className={cn(
                    "inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-[13px] font-semibold transition-all cursor-pointer",
                    channel === ch.id
                      ? "bg-indigo-600 text-white shadow-sm"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200/70"
                  )}
                >
                  <Hash className="w-3.5 h-3.5" />
                  {ch.label}
                  <span
                    className={cn(
                      "text-[11px] px-1.5 py-0.5 rounded-full font-bold",
                      channel === ch.id ? "bg-white/20 text-white" : "bg-white text-slate-500"
                    )}
                  >
                    {channelCounts[ch.id] ?? 0}
                  </span>
                </button>
              ))}
            </div>
            <span className="text-[12px] text-slate-400">
              {CHAT_CHANNELS.find((c) => c.id === channel)?.desc}
            </span>
          </div>

          {/* Messages Stream */}
          <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-slate-50/40">
            {channelMessages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center px-6">
                <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-500 flex items-center justify-center mb-3">
                  <MessageSquare className="w-6 h-6" />
                </div>
                <p className="text-[15px] font-semibold text-slate-700">
                  No messages in #{channel} yet
                </p>
                <p className="text-[13px] text-slate-400 mt-1 max-w-sm">
                  Start the conversation, @mention a teammate to trigger an instant notification, or attach a task.
                </p>
              </div>
            ) : (
              channelMessages.map((msg) => {
                const isOwn = msg.sender?.userId === userId;
                const canDeleteMsg = isOwn || isAdmin;
                const isAlert = msg.kind === "alert" || msg.channel === "alerts";

                return (
                  <div
                    key={msg.id}
                    className={cn(
                      "group flex items-start gap-3",
                      isOwn ? "flex-row-reverse" : "flex-row"
                    )}
                  >
                    <div
                      className={cn(
                        "w-9 h-9 rounded-full flex items-center justify-center text-[12px] font-bold shrink-0 shadow-xs",
                        isAlert
                          ? "bg-amber-500 text-white"
                          : isOwn
                            ? "gradient-primary text-white"
                            : "bg-slate-200 text-slate-700"
                      )}
                    >
                      {getInitials(msg.sender?.name)}
                    </div>

                    <div
                      className={cn(
                        "max-w-[82%] sm:max-w-[75%] rounded-2xl px-4 py-3 border shadow-2xs",
                        isAlert
                          ? "bg-amber-50 border-amber-200 text-amber-950"
                          : isOwn
                            ? "bg-white border-indigo-200/80 text-slate-800"
                            : "bg-white border-slate-200 text-slate-800"
                      )}
                    >
                      <div className="flex items-center justify-between gap-3 mb-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-[13px] font-bold text-slate-900">
                            {isOwn ? "You" : msg.sender?.name}
                          </span>
                          <span
                            className={cn(
                              "text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded",
                              msg.sender?.role === "admin"
                                ? "bg-indigo-100 text-indigo-700"
                                : "bg-slate-100 text-slate-500"
                            )}
                          >
                            {msg.sender?.role || "member"}
                          </span>
                          {isAlert && (
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-amber-200/80 text-amber-900">
                              <BellRing className="w-3 h-3" />
                              Alert
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-1.5">
                          <span className="text-[11px] text-slate-400">
                            {formatClockTime(msg.createdAt)}
                          </span>
                          {canDeleteMsg && (
                            <button
                              type="button"
                              onClick={() => deleteMessage?.(msg.id)}
                              aria-label="Delete message"
                              className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-red-600 p-0.5 rounded transition-opacity cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>

                      <p className="text-[14px] leading-relaxed whitespace-pre-wrap break-words">
                        {renderMessageWithMentions(msg.content)}
                      </p>

                      {msg.linkedTask?.title && (
                        <button
                          type="button"
                          onClick={() => navigate("/tasks")}
                          className="mt-2.5 w-full text-left flex items-center justify-between gap-2 bg-slate-50 hover:bg-indigo-50/70 border border-slate-200/80 rounded-xl px-3 py-2 transition-colors cursor-pointer"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <Link2 className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                            <span className="text-[12px] font-semibold text-slate-800 truncate">
                              {msg.linkedTask.title}
                            </span>
                          </div>
                          <span className="text-[11px] font-semibold uppercase text-indigo-600 shrink-0">
                            {msg.linkedTask.status}
                          </span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Typing indicator */}
          <div className="px-5 h-6 flex items-center bg-white border-t border-slate-100 shrink-0">
            {activeTypers.length > 0 ? (
              <span className="text-[12px] text-indigo-600 font-medium animate-pulse">
                {activeTypers.join(", ")} {activeTypers.length === 1 ? "is" : "are"} typing...
              </span>
            ) : (
              <span className="text-[11px] text-slate-400">
                Tip: use <code className="font-mono text-slate-600">@Name</code> or <code className="font-mono text-slate-600">@team</code> to notify teammates
              </span>
            )}
          </div>

          {/* Composer */}
          <form onSubmit={handleSend} className="p-4 bg-white border-t border-slate-100 rounded-b-2xl space-y-3 shrink-0">
            {chatError && (
              <div className="flex items-center justify-between text-[12px] text-red-700 bg-red-50 border border-red-200 rounded-xl px-3 py-2">
                <span>{chatError}</span>
                <button type="button" onClick={() => setChatError("")} className="cursor-pointer">
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {/* Quick toolbar: Priority Alert toggle, Task Linker, @Mention Picker */}
            <div className="flex items-center justify-between gap-2 flex-wrap relative">
              <div className="flex items-center gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={() => setIsAlertMode((v) => !v)}
                  className={cn(
                    "inline-flex items-center gap-1.5 text-[12px] font-semibold px-3 py-1.5 rounded-xl border transition-colors cursor-pointer",
                    isAlertMode || channel === "alerts"
                      ? "bg-amber-50 text-amber-800 border-amber-300"
                      : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
                  )}
                >
                  <BellRing className="w-3.5 h-3.5" />
                  {isAlertMode || channel === "alerts" ? "Priority Alert On" : "Send as Alert"}
                </button>

                <button
                  type="button"
                  onClick={() => setShowMentionsPicker((v) => !v)}
                  className="inline-flex items-center gap-1.5 text-[12px] font-semibold px-3 py-1.5 rounded-xl border bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  <AtSign className="w-3.5 h-3.5" />
                  Mention
                </button>

                {tasks.length > 0 && (
                  <select
                    value={selectedTaskId}
                    onChange={(e) => setSelectedTaskId(e.target.value)}
                    aria-label="Attach task reference"
                    className="h-8 max-w-[210px] text-[12px] font-medium text-slate-600 bg-slate-50 border border-slate-200 rounded-xl px-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-400"
                  >
                    <option value="">Attach a task...</option>
                    {tasks.slice(0, 20).map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.title}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              {showMentionsPicker && (
                <div className="absolute left-0 bottom-10 z-20 bg-white border border-slate-200 rounded-2xl shadow-xl p-2 w-64 max-h-48 overflow-y-auto">
                  <div className="flex items-center justify-between px-2 py-1 text-[11px] font-bold uppercase text-slate-400">
                    <span>Mention Teammate</span>
                    <button type="button" onClick={() => setShowMentionsPicker(false)} className="cursor-pointer">
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  {(members.length > 0 ? members : onlineUsers).map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => handleInsertMention(m)}
                      className="w-full text-left flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl hover:bg-indigo-50 text-[13px] font-medium text-slate-700 cursor-pointer"
                    >
                      <span className="truncate">{m.name}</span>
                      <span className="text-[11px] text-slate-400 capitalize">{m.role}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="flex items-center gap-2.5">
              <input
                type="text"
                value={draft}
                onChange={(e) => handleDraftChange(e.target.value)}
                placeholder={
                  isAlertMode || channel === "alerts"
                    ? "Broadcast a workspace priority notification..."
                    : `Message #${channel}...`
                }
                maxLength={1000}
                className="flex-1 h-11 px-4 text-[14px] bg-slate-50 border border-slate-200 rounded-xl text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:bg-white transition-all"
              />
              <Button
                type="submit"
                disabled={sending || !draft.trim()}
                className="h-11 px-5 gap-2 gradient-primary border-0 rounded-xl shadow-md shadow-indigo-200/70"
              >
                <Send className="w-4 h-4" />
                <span className="hidden sm:inline">Send</span>
              </Button>
            </div>
          </form>
        </section>
      </div>
    </div>
  );
}
