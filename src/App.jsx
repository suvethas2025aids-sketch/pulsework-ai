import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { AuthProvider, useAuth } from "@/context/AuthContext";
import { RealtimeProvider } from "@/context/RealtimeContext";
import { TaskProvider } from "@/context/TaskContext";
import { SettingsProvider } from "@/context/SettingsContext";
import SystemBanner from "@/components/SystemBanner";
import Navbar from "@/components/Navbar";
import Sidebar from "@/components/Sidebar";
import NotificationToast from "@/components/NotificationToast";
import AuthPage from "@/pages/AuthPage";
import TasksPage from "@/pages/TasksPage";
import ActivityChatPage from "@/pages/ActivityChatPage";
import AnalyticsPage from "@/pages/AnalyticsPage";
import SettingsPage from "@/pages/SettingsPage";
import TeamPage from "@/pages/TeamPage";
import AIChatPage from "@/pages/AIChatPage";

function ProtectedLayout() {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 text-slate-600 gap-3">
        <Loader2 className="w-5 h-5 animate-spin text-indigo-600" />
        <span className="text-[15px] font-medium">Verifying session...</span>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-slate-50 text-slate-900 antialiased">
      <SystemBanner />
      <div className="flex flex-1 min-h-0 overflow-hidden">
        <Sidebar />
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
          <Navbar />
          <main className="flex-1 overflow-y-auto">
            <Routes>
              <Route path="/" element={<Navigate to="/tasks" replace />} />
              <Route path="/tasks" element={<TasksPage />} />
              <Route path="/activity" element={<ActivityChatPage />} />
              <Route path="/analytics" element={<AnalyticsPage />} />
              <Route path="/ai" element={<AIChatPage />} />
              <Route path="/team" element={<TeamPage />} />
              <Route path="/settings" element={<SettingsPage />} />
              <Route path="*" element={<Navigate to="/tasks" replace />} />
            </Routes>
          </main>
        </div>
      </div>
      <NotificationToast />
    </div>
  );
}

function PublicAuthRoute({ mode }) {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 text-slate-600 gap-3">
        <Loader2 className="w-5 h-5 animate-spin text-indigo-600" />
        <span className="text-[15px] font-medium">Loading...</span>
      </div>
    );
  }

  if (isAuthenticated) {
    return <Navigate to="/tasks" replace />;
  }

  return <AuthPage mode={mode} />;
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <SettingsProvider>
          <RealtimeProvider>
            <TaskProvider>
              <Routes>
                <Route path="/login" element={<PublicAuthRoute mode="login" />} />
                <Route path="/register" element={<PublicAuthRoute mode="register" />} />
                <Route path="/*" element={<ProtectedLayout />} />
              </Routes>
            </TaskProvider>
          </RealtimeProvider>
        </SettingsProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
