import { useState } from "react";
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
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useSettings } from "@/context/SettingsContext";
import { cn } from "@/lib/utils";

const BASE_NAV_LINKS = [
  { to: "/tasks",     label: "Tasks",        icon: CheckSquare, desc: "Manage your work"      },
  { to: "/analytics", label: "Analytics",    icon: BarChart2,   desc: "Track progress"        },
  { to: "/ai",        label: "AI Assistant", icon: Sparkles,    desc: "Project management AI" },
  { to: "/settings",  label: "Settings",     icon: Settings,    desc: "Configure workspace"   },
];

const ROUTE_LABELS = {
  "/tasks":     "Tasks Overview",
  "/analytics": "Workspace Analytics",
  "/ai":        "AI Assistant",
  "/team":      "Team & RBAC",
  "/settings":  "Workspace Settings",
};

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { user, isAdmin, logout } = useAuth();
  const settings = useSettings();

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
            className="hidden sm:flex w-10 h-10 items-center justify-center rounded-xl text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <Search className="w-[18px] h-[18px]" />
          </button>
          <button
            type="button"
            aria-label="Notifications"
            className="relative w-10 h-10 flex items-center justify-center rounded-xl text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <Bell className="w-[18px] h-[18px]" />
            <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-indigo-500 rounded-full ring-2 ring-white" />
          </button>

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
