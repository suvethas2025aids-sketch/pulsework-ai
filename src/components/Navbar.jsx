import { useEffect, useRef, useState } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  Bell,
  Search,
  Menu,
  X,
  Zap,
  CheckSquare,
  BarChart2,
  Settings,
  Shield,
  LogOut,
  Sparkles,
  Radio,
  CheckCheck,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useRealtime } from "@/context/RealtimeContext";
import { useSettings } from "@/context/SettingsContext";
import { cn } from "@/lib/utils";

const BASE_NAV_LINKS = [
  { to: "/tasks",     label: "Tasks",           icon: CheckSquare, desc: "Manage your work"       },
  { to: "/activity",  label: "Activity & Chat", icon: Radio,       desc: "Live feed & team chat"  },
  { to: "/analytics", label: "Analytics",       icon: BarChart2,   desc: "Track progress"         },
  { to: "/ai",        label: "AI Assistant",    icon: Sparkles,    desc: "Project management AI"  },
  { to: "/settings",  label: "Settings",        icon: Settings,    desc: "Configure workspace"    },
];

const ROUTE_LABELS = {
  "/tasks":     "Tasks Overview",
  "/activity":  "Live Activity & Notification Chat",
  "/analytics": "Workspace Analytics",
  "/ai":        "AI Assistant",
  "/team":      "Team & RBAC",
  "/settings":  "Workspace Settings",
};

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const notifRef = useRef(null);
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { user, isAdmin, logout } = useAuth();
  const realtime = useRealtime();
  const settings = useSettings();

  const userId = user?.id ?? user?._id ?? "";
  const unreadCount = realtime?.unreadCount ?? 0;
  const recentActivities = (realtime?.activities ?? []).slice(0, 6);
  const connectionStatus = realtime?.connectionStatus ?? "disconnected";
  const onlineCount = realtime?.onlineUsers?.length ?? 0;

  useEffect(() => {
    if (!notifOpen) return undefined;
    const handleOutside = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
    };
    window.addEventListener("mousedown", handleOutside);
    return () => window.removeEventListener("mousedown", handleOutside);
  }, [notifOpen]);

  const navLinks = isAdmin
    ? [...BASE_NAV_LINKS, { to: "/team", label: "Team", icon: Shield, desc: "Admin RBAC & users" }]
    : BASE_NAV_LINKS;

  const profileName = user?.name || settings?.profile?.name || "User";
  const profileRole = user?.role || settings?.profile?.role || "member";
  const initials =
    profileName
      .trim()
      .split(/\s+/)
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2) || "PW";
  const currentTitle = ROUTE_LABELS[pathname] ?? "Dashboard";

  const handleLogout = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  const pillClass = ({ isActive }) =>
    cn(
      "text-[14px] font-semibold transition-all px-4 py-2 rounded-lg",
      isActive
        ? "bg-white text-indigo-600 shadow-xs ring-1 ring-slate-200/80"
        : "text-slate-600 hover:text-slate-900"
    );

  const mobileLinkClass = ({ isActive }) =>
    cn(
      "flex items-center gap-3.5 text-[15px] font-semibold transition-all px-4 py-3 rounded-xl",
      isActive
        ? "bg-indigo-50 text-indigo-700"
        : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
    );

  return (
    <>
      <header className="glass border-b border-slate-200/80 h-[72px] flex items-center justify-between px-5 sm:px-7 lg:px-9 shrink-0 sticky top-0 z-40">
        {/* Mobile Brand */}
        <NavLink to="/tasks" className="flex md:hidden items-center gap-3 group">
          <div className="w-9 h-9 gradient-primary rounded-xl flex items-center justify-center shadow-md shadow-indigo-200">
            <Zap className="w-5 h-5 text-white" />
          </div>
          <span className="font-extrabold text-slate-900 text-[18px] tracking-tight">
            PulseWorks <span className="text-indigo-600">AI</span>
          </span>
        </NavLink>

        {/* Desktop Context Breadcrumb */}
        <div className="hidden md:flex items-center gap-3 min-w-0">
          <span className="text-[13px] font-medium text-slate-400">Workspace</span>
          <span className="text-slate-300 text-[14px]">/</span>
          <span className="text-[15px] font-semibold text-slate-800 truncate">{currentTitle}</span>
        </div>

        {/* Center Segmented Nav */}
        <nav className="hidden lg:flex items-center gap-1 bg-slate-100/90 p-1 rounded-xl border border-slate-200/70">
          {navLinks.map(({ to, label }) => (
            <NavLink key={to} to={to} className={pillClass}>
              {label}
            </NavLink>
          ))}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="Search workspace"
            onClick={() => navigate("/tasks")}
            className="hidden sm:flex w-10 h-10 items-center justify-center rounded-xl text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <Search className="w-[18px] h-[18px]" />
          </button>

          <div className="relative" ref={notifRef}>
            <button
              type="button"
              aria-label="Notifications"
              onClick={() => setNotifOpen((prev) => !prev)}
              className="relative w-10 h-10 flex items-center justify-center rounded-xl text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <Bell className="w-[18px] h-[18px]" />
              {unreadCount > 0 ? (
                <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 bg-indigo-600 text-white text-[10px] font-bold rounded-full flex items-center justify-center ring-2 ring-white">
                  {unreadCount > 9 ? "9+" : unreadCount}
                </span>
              ) : (
                <span
                  className={cn(
                    "absolute top-2.5 right-2.5 w-2 h-2 rounded-full ring-2 ring-white",
                    connectionStatus === "connected" ? "bg-emerald-500" : "bg-slate-300"
                  )}
                />
              )}
            </button>

            {notifOpen && (
              <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-2xl border border-slate-200 shadow-2xl z-50 overflow-hidden">
                <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between gap-2">
                  <div>
                    <p className="text-[14px] font-bold text-slate-900">Live Notifications</p>
                    <p className="text-[11px] text-slate-500 flex items-center gap-1.5 mt-0.5">
                      <span
                        className={cn(
                          "w-2 h-2 rounded-full",
                          connectionStatus === "connected" ? "bg-emerald-500" : "bg-amber-400"
                        )}
                      />
                      {connectionStatus === "connected"
                        ? `Socket.io live (${onlineCount} online)`
                        : "Syncing connection..."}
                    </p>
                  </div>
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={() => realtime?.markActivitiesRead("all")}
                      className="inline-flex items-center gap-1 text-[12px] font-semibold text-indigo-600 hover:text-indigo-700 cursor-pointer"
                    >
                      <CheckCheck className="w-3.5 h-3.5" />
                      Mark read
                    </button>
                  )}
                </div>

                <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                  {recentActivities.length === 0 ? (
                    <div className="p-6 text-center text-[13px] text-slate-400">
                      No workspace activity yet.
                    </div>
                  ) : (
                    recentActivities.map((item) => {
                      const isUnread =
                        !Array.isArray(item.readBy) || !item.readBy.includes(userId);
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            if (isUnread) realtime?.markActivitiesRead([item.id]);
                            setNotifOpen(false);
                            navigate("/activity");
                          }}
                          className={cn(
                            "w-full text-left px-4 py-3 hover:bg-slate-50 transition-colors flex items-start gap-2.5 cursor-pointer",
                            isUnread && "bg-indigo-50/40"
                          )}
                        >
                          <span
                            className={cn(
                              "w-2 h-2 rounded-full mt-1.5 shrink-0",
                              isUnread ? "bg-indigo-600" : "bg-slate-200"
                            )}
                          />
                          <div className="min-w-0 flex-1">
                            <p className="text-[13px] font-semibold text-slate-800 truncate">
                              {item.title}
                            </p>
                            <p className="text-[12px] text-slate-500 line-clamp-2 mt-0.5">
                              {item.description}
                            </p>
                          </div>
                        </button>
                      );
                    })
                  )}
                </div>

                <div className="p-2.5 bg-slate-50 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => {
                      setNotifOpen(false);
                      navigate("/activity");
                    }}
                    className="w-full py-2 rounded-xl text-[13px] font-semibold text-indigo-600 hover:bg-indigo-50 transition-colors cursor-pointer"
                  >
                    Open Activity Feed &amp; Chat &rarr;
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="hidden sm:block w-px h-7 bg-slate-200 mx-1.5" />

          <div className="hidden sm:flex items-center gap-3 pl-1.5 pr-2 py-1.5 rounded-xl">
            <div className="w-9 h-9 gradient-primary rounded-full flex items-center justify-center text-white text-[13px] font-bold shadow-sm">
              {initials}
            </div>
            <div className="hidden md:flex flex-col items-start leading-none">
              <span className="text-[14px] font-semibold text-slate-800">{profileName}</span>
              <span
                className={cn(
                  "text-[11px] font-semibold uppercase tracking-wider mt-1 px-1.5 py-0.5 rounded",
                  isAdmin ? "bg-indigo-100 text-indigo-700" : "bg-slate-100 text-slate-600"
                )}
              >
                {profileRole}
              </span>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              title="Sign out"
              aria-label="Sign out"
              className="w-9 h-9 flex items-center justify-center rounded-xl text-slate-500 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>

          <button
            type="button"
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            className="md:hidden w-10 h-10 flex items-center justify-center rounded-xl text-slate-600 hover:bg-slate-100 cursor-pointer"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="md:hidden fixed inset-x-0 top-[72px] bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-xl z-30 p-4 flex flex-col gap-1.5">
          {navLinks.map(({ to, label, icon: Icon, desc }) => (
            <NavLink key={to} to={to} className={mobileLinkClass} onClick={() => setMenuOpen(false)}>
              <Icon className="w-5 h-5 shrink-0" />
              <div className="flex flex-col">
                <span className="text-[15px] font-semibold leading-tight">{label}</span>
                <span className="text-[12px] text-slate-500 font-normal mt-0.5">{desc}</span>
              </div>
            </NavLink>
          ))}
          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center gap-3.5 text-[15px] font-semibold text-red-600 hover:bg-red-50 px-4 py-3 rounded-xl mt-2 border-t border-slate-100 cursor-pointer"
          >
            <LogOut className="w-5 h-5 shrink-0" />
            <span>Sign Out</span>
          </button>
        </div>
      )}
    </>
  );
}
