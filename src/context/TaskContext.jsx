import { createContext, useContext, useEffect, useState } from "react";

const SEED_TASKS = [
  {
    id: "1",
    title: "Set up CI/CD pipeline",
    description: "Configure GitHub Actions for automated testing and deployment to staging and production environments.",
    priority: "high",
    status: "in-progress",
    assignee: "Alice Chen",
    dueDate: "2025-08-10",
  },
  {
    id: "2",
    title: "Design RAG document ingestion",
    description: "Implement chunking and embedding pipeline for uploaded PDF documents using OpenAI embeddings.",
    priority: "medium",
    status: "todo",
    assignee: "Bob Martinez",
    dueDate: "2025-08-15",
  },
  {
    id: "3",
    title: "Role-based access control",
    description: "Define admin, editor, and viewer roles with middleware enforcement across all API routes.",
    priority: "high",
    status: "todo",
    assignee: "Carol Smith",
    dueDate: "2025-08-12",
  },
  {
    id: "4",
    title: "S3 attachment upload flow",
    description: "Presigned URL generation and client-side upload with progress tracking and file type validation.",
    priority: "low",
    status: "done",
    assignee: "Dave Wilson",
    dueDate: "2025-07-20",
  },
  {
    id: "5",
    title: "Real-time collaboration via WebSockets",
    description: "Implement live cursor tracking and task update broadcasting using Socket.io.",
    priority: "medium",
    status: "in-progress",
    assignee: "Eve Johnson",
    dueDate: "2025-08-20",
  },
  {
    id: "6",
    title: "Dashboard analytics charts",
    description: "Build interactive charts for task completion trends, team velocity and project burndown.",
    priority: "low",
    status: "todo",
    assignee: "Frank Lee",
    dueDate: "2025-08-25",
  },
];

const API_BASE = (import.meta.env.VITE_API_BASE_URL ?? "").trim().replace(/\/+$/, "");

const TaskContext = createContext(null);

export function TaskProvider({ children }) {
  const [tasks, setTasks] = useState(SEED_TASKS);

  useEffect(() => {
    if (!API_BASE) return undefined;

    const controller = new AbortController();
    fetch(`${API_BASE}/tasks`, {
      signal: controller.signal,
      headers: { Accept: "application/json" },
    })
      .then(async (res) => {
        if (!res.ok) return null;
        return res.json();
      })
      .then((payload) => {
        if (payload?.success && Array.isArray(payload.data) && payload.data.length > 0) {
          setTasks(payload.data);
        }
      })
      .catch(() => {
        // Keep local seed tasks when backend is offline
      });

    return () => controller.abort();
  }, []);

  const addTask = (task) => {
    const tempId = task.id ?? crypto.randomUUID();
    const optimistic = { ...task, id: tempId };
    setTasks((prev) => [optimistic, ...prev]);

    if (!API_BASE) return;

    fetch(`${API_BASE}/tasks`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        title: task.title,
        description: task.description,
        priority: task.priority,
        status: task.status,
        assignee: task.assignee,
        dueDate: task.dueDate,
      }),
    })
      .then(async (res) => (res.ok ? res.json() : null))
      .then((payload) => {
        if (payload?.success && payload.data?.id) {
          setTasks((prev) =>
            prev.map((item) => (item.id === tempId ? payload.data : item))
          );
        }
      })
      .catch(() => {
        // Retain optimistic local task if backend is unreachable
      });
  };

  const clearAllTasks = () => {
    setTasks([]);
    if (!API_BASE) return;

    fetch(`${API_BASE}/tasks`, {
      method: "DELETE",
      headers: { Accept: "application/json" },
    }).catch(() => {});
  };

  return (
    <TaskContext.Provider value={{ tasks, addTask, clearAllTasks }}>
      {children}
    </TaskContext.Provider>
  );
}

export function useTasks() {
  return useContext(TaskContext);
}
