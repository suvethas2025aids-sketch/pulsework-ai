import { createContext, useContext, useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";

const SettingsContext = createContext(null);

const DEFAULTS = {
  profile: { name: "John Doe", email: "admin@pulseworks.ai", role: "member", title: "Member" },
  theme: "light",
  notifications: { emailAlerts: true, taskReminders: true, weeklyDigest: false, slackIntegration: false },
  apiKey: "pw_live_k9x2mT4nQrL8vZpJ3dWsYbCeUoFhNiAg",
  workspaceName: "PulseWorks AI",
  apiEndpoint: "",
};

export function SettingsProvider({ children }) {
  const auth = useAuth();
  const authUser = auth?.user;

  const [profile, setProfile]             = useState(DEFAULTS.profile);
  const [theme, setTheme]                 = useState(DEFAULTS.theme);
  const [notifications, setNotifications] = useState(DEFAULTS.notifications);
  const [apiKey, setApiKey]               = useState(DEFAULTS.apiKey);
  const [workspaceName, setWorkspaceName] = useState(DEFAULTS.workspaceName);
  const [apiEndpoint, setApiEndpoint]     = useState(DEFAULTS.apiEndpoint);

  // Sync settings from authenticated user session
  useEffect(() => {
    if (!authUser) return;
    setProfile({
      name: authUser.name || DEFAULTS.profile.name,
      email: authUser.email || DEFAULTS.profile.email,
      role: authUser.role || "member",
      title: authUser.title || "Member",
    });
    if (authUser.theme === "light" || authUser.theme === "dark") {
      setTheme(authUser.theme);
    }
    if (authUser.workspaceName) {
      setWorkspaceName(authUser.workspaceName);
    }
    if (authUser.notifications) {
      setNotifications((prev) => ({ ...prev, ...authUser.notifications }));
    }
  }, [authUser]);

  // Apply theme to <html>
  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  const toggleNotification = (key) => {
    setNotifications((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      if (auth?.isAuthenticated && auth?.updateProfile) {
        auth.updateProfile({ notifications: next }).catch(() => {});
      }
      return next;
    });
  };

  const updateTheme = (nextTheme) => {
    setTheme(nextTheme);
    if (auth?.isAuthenticated && auth?.updateProfile) {
      auth.updateProfile({ theme: nextTheme }).catch(() => {});
    }
  };

  const regenerateApiKey = () => {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
    const rand = Array.from({ length: 36 }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
    setApiKey(`pw_live_${rand}`);
  };

  const resetWorkspace = () => {
    setWorkspaceName(DEFAULTS.workspaceName);
    setApiEndpoint(DEFAULTS.apiEndpoint);
    setNotifications(DEFAULTS.notifications);
    setProfile(
      authUser
        ? {
            name: authUser.name,
            email: authUser.email,
            role: authUser.role,
            title: authUser.title || "Member",
          }
        : DEFAULTS.profile
    );
  };

  return (
    <SettingsContext.Provider value={{
      profile, setProfile,
      theme, setTheme: updateTheme,
      notifications, toggleNotification,
      apiKey, regenerateApiKey,
      workspaceName, setWorkspaceName,
      apiEndpoint, setApiEndpoint,
      resetWorkspace,
    }}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  return useContext(SettingsContext);
}
