import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { TaskProvider } from "@/context/TaskContext";
import { SettingsProvider } from "@/context/SettingsContext";
import SystemBanner from "@/components/SystemBanner";
import Navbar from "@/components/Navbar";
import Sidebar from "@/components/Sidebar";
import TasksPage from "@/pages/TasksPage";
import AnalyticsPage from "@/pages/AnalyticsPage";
import SettingsPage from "@/pages/SettingsPage";

export default function App() {
  return (
    <BrowserRouter>
      <SettingsProvider>
      <TaskProvider>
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
                  <Route path="/analytics" element={<AnalyticsPage />} />
                  <Route path="/settings" element={<SettingsPage />} />
                  <Route path="*" element={<Navigate to="/tasks" replace />} />
                </Routes>
              </main>
            </div>
          </div>
        </div>
      </TaskProvider>
      </SettingsProvider>
    </BrowserRouter>
  );
}
