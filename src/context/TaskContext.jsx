import { createContext, useContext, useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { apiRequest } from "@/lib/apiClient";

const TaskContext = createContext(null);

export function TaskProvider({ children }) {
  const { isAuthenticated } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [taskError, setTaskError] = useState("");

  useEffect(() => {
    if (!isAuthenticated) {
      setTasks([]);
      setTaskError("");
      setLoading(false);
      return undefined;
    }

    const controller = new AbortController();
    setLoading(true);
    setTaskError("");

    apiRequest("/tasks", { signal: controller.signal })
      .then((payload) => {
        if (payload?.success && Array.isArray(payload.data)) {
          setTasks(payload.data);
        }
      })
      .catch((err) => {
        if (err.name !== "AbortError") {
          setTaskError(err?.message || "Failed to load tasks");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [isAuthenticated]);

  const addTask = async (task) => {
    setTaskError("");
    const payload = await apiRequest("/tasks", {
      method: "POST",
      body: {
        title: task.title,
        description: task.description,
        priority: task.priority,
        status: task.status,
        assignee: task.assignee,
        dueDate: task.dueDate,
      },
    });
    if (payload?.success && payload.data) {
      setTasks((prev) => [payload.data, ...prev]);
      return payload.data;
    }
    return null;
  };

  const updateTask = async (id, updates) => {
    setTaskError("");
    const payload = await apiRequest(`/tasks/${id}`, {
      method: "PATCH",
      body: updates,
    });
    if (payload?.success && payload.data) {
      setTasks((prev) => prev.map((t) => (t.id === id ? payload.data : t)));
      return payload.data;
    }
    return null;
  };

  const deleteTask = async (id) => {
    setTaskError("");
    await apiRequest(`/tasks/${id}`, { method: "DELETE" });
    setTasks((prev) => prev.filter((t) => t.id !== id));
  };

  const clearAllTasks = async () => {
    setTaskError("");
    await apiRequest("/tasks", { method: "DELETE" });
    setTasks([]);
  };

  return (
    <TaskContext.Provider
      value={{
        tasks,
        loading,
        taskError,
        clearTaskError: () => setTaskError(""),
        setTaskError,
        addTask,
        updateTask,
        deleteTask,
        clearAllTasks,
      }}
    >
      {children}
    </TaskContext.Provider>
  );
}

export function useTasks() {
  return useContext(TaskContext);
}
