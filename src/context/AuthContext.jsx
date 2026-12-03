import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { apiRequest } from "@/lib/apiClient";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async (signal) => {
    try {
      const payload = await apiRequest("/auth/me", { signal });
      setUser(payload?.data?.user ?? null);
      return payload?.data?.user ?? null;
    } catch {
      setUser(null);
      return null;
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    refreshUser(controller.signal);
    return () => controller.abort();
  }, [refreshUser]);

  const login = async ({ email, password }) => {
    const payload = await apiRequest("/auth/login", {
      method: "POST",
      body: { email, password },
    });
    const nextUser = payload?.data?.user ?? null;
    setUser(nextUser);
    return nextUser;
  };

  const register = async ({ name, email, password, title }) => {
    const payload = await apiRequest("/auth/register", {
      method: "POST",
      body: { name, email, password, ...(title ? { title } : {}) },
    });
    const nextUser = payload?.data?.user ?? null;
    setUser(nextUser);
    return nextUser;
  };

  const logout = async () => {
    try {
      await apiRequest("/auth/logout", { method: "POST" });
    } finally {
      setUser(null);
    }
  };

  const updateProfile = async (updates) => {
    const payload = await apiRequest("/auth/me", {
      method: "PATCH",
      body: updates,
    });
    const nextUser = payload?.data?.user ?? null;
    if (nextUser) {
      setUser(nextUser);
    }
    return nextUser;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: Boolean(user),
        isAdmin: user?.role === "admin",
        isMember: user?.role === "member",
        login,
        register,
        logout,
        updateProfile,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
