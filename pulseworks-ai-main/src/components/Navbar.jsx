import { Bell, LogOut, Settings, Zap } from 'lucide-react'
import { useState } from 'react'
import { useAuth } from '@/context/AuthContext'
import { Button } from '@/components/ui/Button'

function userInitials(name) {
  if (!name) return 'U'
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((n) => n[0]?.toUpperCase() ?? '')
    .join('')
}

export default function Navbar({ onNavigate }) {
  const { user, logout } = useAuth()
  const [loggingOut, setLoggingOut] = useState(false)

  async function handleLogout() {
    setLoggingOut(true)
    try { await logout() } finally { setLoggingOut(false) }
  }

  const initials = userInitials(user?.name)
  const isAdmin  = user?.role === 'admin'

  return (
    <header className="h-14 bg-white border-b border-gray-200 flex items-center justify-between px-4 md:px-6 shrink-0 z-10">
      {/* Brand */}
      <button
        onClick={() => onNavigate('dashboard')}
        className="flex items-center gap-2 cursor-pointer"
      >
        <div className="w-7 h-7 rounded-lg bg-indigo-600 flex items-center justify-center">
          <Zap className="w-4 h-4 text-white" fill="white" />
        </div>
        <span className="font-bold text-base text-gray-900 hidden sm:block">
          PulseWorks <span className="text-indigo-600">AI</span>
        </span>
      </button>

      {/* Actions */}
      <div className="flex items-center gap-2">
        {/* Notification bell */}
        <Button variant="ghost" size="icon" className="relative" aria-label="Notifications">
          <Bell className="w-4 h-4" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full" />
        </Button>

        {/* Settings */}
        <Button variant="ghost" size="icon" onClick={() => onNavigate('settings')} aria-label="Settings">
          <Settings className="w-4 h-4" />
        </Button>

        {/* User avatar + tooltip */}
        <div className="relative group">
          <div
            className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center text-white font-semibold text-xs cursor-pointer select-none"
            title={user ? `${user.name} (${user.role})` : 'User'}
          >
            {initials}
          </div>

          {/* Dropdown */}
          <div className="absolute right-0 top-9 w-48 bg-white border border-gray-200 rounded-xl shadow-lg py-1 z-50 hidden group-hover:block">
            {user && (
              <div className="px-3 py-2 border-b border-gray-100">
                <p className="text-xs font-semibold text-gray-900 truncate">{user.name}</p>
                <p className="text-xs text-gray-500 truncate">{user.email}</p>
                {isAdmin && (
                  <span className="inline-block mt-1 px-1.5 py-0.5 rounded text-[10px] font-medium bg-indigo-100 text-indigo-700">
                    Admin
                  </span>
                )}
              </div>
            )}
            <button
              onClick={handleLogout}
              disabled={loggingOut}
              className="flex items-center gap-2 w-full px-3 py-2 text-xs text-red-600 hover:bg-red-50 transition-colors disabled:opacity-50"
            >
              <LogOut className="w-3.5 h-3.5" />
              {loggingOut ? 'Signing out…' : 'Sign out'}
            </button>
          </div>
        </div>
      </div>
    </header>
  )
}
