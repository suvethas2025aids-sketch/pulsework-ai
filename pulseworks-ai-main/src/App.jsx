import { useState } from 'react'
import { AuthProvider, useAuth } from '@/context/AuthContext'
import Navbar from '@/components/Navbar'
import Sidebar from '@/components/Sidebar'
import SystemBanner from '@/components/SystemBanner'
import { MOCK_TASKS } from '@/lib/mock-data'
import AIChatPage from '@/pages/AIChatPage'
import AnalyticsPage from '@/pages/AnalyticsPage'
import DashboardPage from '@/pages/DashboardPage'
import LoginPage from '@/pages/LoginPage'
import SettingsPage from '@/pages/SettingsPage'
import TasksPage from '@/pages/TasksPage'

// ── Authenticated shell ──────────────────────────────────────────────────────

function AppShell() {
  const { user, loading } = useAuth()
  const [tasks, setTasks] = useState(MOCK_TASKS)
  const [page, setPage]   = useState('dashboard')

  // Show a minimal loader while the /auth/me check is in flight
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 animate-pulse" />
          <p className="text-sm text-gray-500">Loading…</p>
        </div>
      </div>
    )
  }

  // Not authenticated — show Login / Register page
  if (!user) return <LoginPage />

  // ── Authenticated layout ─────────────────────────────────────────────────

  function handleAdd(data) {
    const newTask = {
      ...data,
      id:             crypto.randomUUID(),
      avatarInitials: data.assignee.split(' ').map((n) => n[0]).join('').toUpperCase(),
      tags:           data.tags ? data.tags.split(',').map((t) => t.trim()).filter(Boolean) : [],
      progress:       0,
      attachment:     data.attachment ?? null,
    }
    setTasks((prev) => [newTask, ...prev])
  }

  return (
    <div className="flex flex-col h-screen bg-gray-100 font-sans antialiased">
      <SystemBanner />
      <Navbar onNavigate={setPage} />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar activePage={page} onNavigate={setPage} />
        <main className="flex-1 overflow-y-auto p-4 md:p-6">
          {page === 'dashboard' && <DashboardPage tasks={tasks} />}
          {page === 'tasks'     && <TasksPage     tasks={tasks} onAdd={handleAdd} />}
          {page === 'analytics' && <AnalyticsPage tasks={tasks} />}
          {page === 'ai-chat'   && <AIChatPage />}
          {page === 'settings'  && <SettingsPage />}
        </main>
      </div>
    </div>
  )
}

// ── Root ─────────────────────────────────────────────────────────────────────

export default function App() {
  return (
    <AuthProvider>
      <AppShell />
    </AuthProvider>
  )
}
