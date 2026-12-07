import { NavLink } from "react-router-dom";
import { CheckSquare, BarChart2, Settings, Zap, Layers, Shield, Sparkles, Radio } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useRealtime } from "@/context/RealtimeContext";
import { useTasks } from "@/context/TaskContext";
import { useSettings } from "@/context/SettingsContext";
import { cn } from "@/lib/utils";

const BASE_NAV_ITEMS = [
  { icon: CheckSquare, label: "Tasks",           to: "/tasks",     desc: "Manage your work"       },
  { icon: Radio,       label: "Activity & Chat", to: "/activity",  desc: "Live feed & team chat"  },
  { icon: BarChart2,   label: "Analytics",       to: "/analytics", desc: "Track progress"         },
  { icon: Sparkles,    label: "AI Assistant",    to: "/ai",        desc: "Project management AI"  },
  { icon: Settings,    label: "Settings",        to: "/settings",  desc: "Configure workspace"    },
];

export default function Sidebar() {
  const { user, isAdmin } = useAuth();
  const realtime = useRealtime();
  const { tasks } = useTasks();
  const settings = useSettings();
  const unreadCount = realtime?.unreadCount ?? 0;
  const isLive = realtime?.connectionStatus === "connected";

  const navItems = isAdmin
    ? [...BASE_NAV_ITEMS, { icon: Shield, label: "Team & RBAC", to: "/team", desc: "Manage roles & users" }]
    : BASE_NAV_ITEMS;

  const workspaceName = user?.workspaceName || settings?.workspaceName || "Enterprise Workspace";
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
  const doneCount = tasks.filter((t) => t.status === "done").length;
  const progressPct = tasks.length === 0 ? 0 : Math.round((doneCount / tasks.length) * 100);

  return (
    <aside className="hidden md:flex md:w-[296px] lg:w-[320px] xl:w-[336px] sidebar-dark flex-col shrink-0 border-r border-slate-800/80">
      {/* Brand header */}
      <div className="h-[72px] px-6 flex items-center border-b border-white/10 shrink-0">
        <NavLink to="/tasks" className="flex items-center gap-3.5 group w-full">
          <div className="w-10 h-10 gradient-primary rounded-xl flex items-center justify-center shadow-lg shadow-indigo-950/60 ring-1 ring-white/15 shrink-0">
            <Zap className="w-5 h-5 text-white" />
          </div>
          <div className="min-w-0">
            <span className="font-extrabold text-white text-[18px] tracking-tight block leading-tight">
              PulseWorks <span className="text-indigo-400">AI</span>
            </span>
            <span className="text-[12px] text-slate-400 font-medium block mt-0.5">
              Enterprise Platform
            </span>
          </div>
        </NavLink>
      </div>

      {/* Workspace badge */}
      <div className="px-5 pt-6 pb-5">
        <div className="flex items-center gap-3.5 bg-white/[0.05] rounded-2xl px-4 py-3.5 border border-white/10">
          <div className="w-10 h-10 bg-indigo-500/20 border border-indigo-400/30 rounded-xl flex items-center justify-center shrink-0">
            <Layers className="w-5 h-5 text-indigo-300" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[15px] font-semibold text-white leading-tight truncate">{workspaceName}</p>
            <p className="text-[12px] text-slate-400 mt-1 truncate">
              {isAdmin ? "Admin Access" : "Member Access"}
            </p>
          </div>
        </div>
      </div>

      {/* Section label */}
      <div className="px-6 pb-2.5">
        <p className="section-title text-slate-400">Navigation</p>
      </div>

      {/* Nav items */}
      <nav className="flex flex-col gap-1.5 px-4 flex-1 overflow-y-auto">
        {navItems.map(({ icon: Icon, label, to, desc }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              cn(
                "flex items-center gap-4 px-4 py-3.5 rounded-2xl transition-all duration-150 group",
                isActive
                  ? "bg-indigo-600 shadow-lg shadow-indigo-950/60 ring-1 ring-indigo-400/30"
                  : "hover:bg-white/[0.06]"
              )
            }
          >
            {({ isActive }) => (
              <>
                <div
                  className={cn(
                    "w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors",
                    isActive ? "bg-white/20" : "bg-white/[0.06] group-hover:bg-white/10"
                  )}
                >
                  <Icon className={cn("w-5 h-5", isActive ? "text-white" : "text-slate-400 group-hover:text-slate-100")} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <p className={cn("text-[15px] font-semibold leading-snug", isActive ? "text-white" : "text-slate-200 group-hover:text-white")}>
                      {label}
                    </p>
                    {to === "/tasks" && (
                      <span
                        className={cn(
                          "text-[12px] font-semibold px-2.5 py-0.5 rounded-full leading-tight",
                          isActive ? "bg-white/20 text-white" : "bg-white/10 text-slate-300"
                        )}
                      >
                        {tasks.length}
                      </span>
                    )}
                    {to === "/ai" && (
                      <span className={cn(
                        "text-[10px] font-bold px-2 py-0.5 rounded-full leading-tight tracking-wide uppercase",
                        isActive ? "bg-white/25 text-white" : "bg-indigo-500/30 text-indigo-300"
                      )}>
                        AI
                      </span>
                    )}
                    {to === "/activity" && (
                      <span
                        className={cn(
                          "inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full leading-tight",
                          unreadCount > 0
                            ? isActive
                              ? "bg-white/25 text-white"
                              : "bg-indigo-500 text-white"
                            : isActive
                              ? "bg-white/20 text-white"
                              : "bg-white/10 text-emerald-300"
                        )}
                      >
                        <span
                          className={cn(
                            "w-1.5 h-1.5 rounded-full",
                            isLive ? "bg-emerald-400" : "bg-slate-400"
                          )}
                        />
                        {unreadCount > 0 ? unreadCount : "LIVE"}
                      </span>
                    )}
                  </div>
                  <p className={cn("text-[13px] mt-0.5 truncate", isActive ? "text-indigo-100" : "text-slate-400 group-hover:text-slate-300")}>
                    {desc}
                  </p>
                </div>
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Workspace progress summary */}
      <div className="px-5 pb-4">
        <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-4">
          <div className="flex items-center justify-between gap-2 mb-2.5">
            <span className="text-[13px] font-semibold text-slate-200">Sprint Progress</span>
            <span className="text-[12px] font-bold text-indigo-300">{progressPct}%</span>
          </div>
          <div className="h-2 w-full bg-white/10 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-indigo-400 to-emerald-400 animate-bar"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <p className="text-[12px] text-slate-400 mt-2.5">
            {doneCount} of {tasks.length} tasks completed
          </p>
        </div>
      </div>

      {/* Footer */}
      <div className="px-5 py-4 border-t border-white/10">
        <div className="flex items-center gap-3.5 px-3.5 py-3 rounded-2xl bg-white/[0.05] border border-white/5">
          <div className="w-10 h-10 gradient-primary rounded-full flex items-center justify-center text-white text-[13px] font-bold shrink-0 shadow-md">
            {initials}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-[15px] font-semibold text-slate-100 truncate leading-tight">{profileName}</p>
            <p className="text-[12px] text-slate-400 mt-0.5 truncate capitalize">{profileRole}</p>
          </div>
          <span className="text-[12px] text-slate-300 font-mono bg-white/10 px-2.5 py-1 rounded-lg shrink-0">
            v{import.meta.env.VITE_APP_VERSION ?? "1.0.0"}
          </span>
        </div>
      </div>
    </aside>
  );
}
