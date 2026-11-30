import { createContext, useContext, useEffect, useState } from "react";

const SettingsContext = createContext(null);

const DEFAULTS = {
  profile: { name: "John Doe", email: "admin@pulseworks.ai", role: "Administrator" },
  theme: "light",
  notifications: { emailAlerts: true, taskReminders: true, weeklyDigest: false, slackIntegration: false },
  apiKey: "pw_live_k9x2mT4nQrL8vZpJ3dWsYbCeUoFhNiAg",
  workspaceName: "PulseWorks AI",
  apiEndpoint: "",
};

export function SettingsProvider({ children }) {
  const [profile, setProfile]             = useState(DEFAULTS.profile);
  const [theme, setTheme]                 = useState(DEFAULTS.theme);
  const [notifications, setNotifications] = useState(DEFAULTS.notifications);
  const [apiKey, setApiKey]               = useState(DEFAULTS.apiKey);
  const [workspaceName, setWorkspaceName] = useState(DEFAULTS.workspaceName);
  const [apiEndpoint, setApiEndpoint]     = useState(DEFAULTS.apiEndpoint);

  // Apply theme to <html>
  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  const toggleNotification = (key) =>
    setNotifications((prev) => ({ ...prev, [key]: !prev[key] }));

  const regenerateApiKey = () => {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
    const rand = Array.from({ length: 36 }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
    setApiKey(`pw_live_${rand}`);
  };

  const resetWorkspace = () => {
    setWorkspaceName(DEFAULTS.workspaceName);
    setApiEndpoint(DEFAULTS.apiEndpoint);
    setNotifications(DEFAULTS.notifications);
    setProfile(DEFAULTS.profile);
  };

  return (
    <SettingsContext.Provider value={{
      profile, setProfile,
      theme, setTheme,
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
