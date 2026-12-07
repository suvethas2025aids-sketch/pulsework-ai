import { useEffect, useState, useMemo } from "react";
import { useAuth } from "@/context/AuthContext";
import { useTasks } from "@/context/TaskContext";
import TaskCard from "@/components/TaskCard";
import TaskForm from "@/components/TaskForm";
import { Button } from "@/components/ui/button";
import { Plus, ListTodo, Clock, CheckCircle2, X, Search, ClipboardList, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

const STAT_CONFIG = [
  { label: "Total Tasks",  key: "total",      icon: ListTodo,     gradient: "gradient-primary", shadow: "shadow-indigo-200/70", hint: "Active workspace items"  },
  { label: "In Progress",  key: "inProgress",  icon: Clock,        gradient: "gradient-blue",    shadow: "shadow-blue-200/70",   hint: "Currently underway"      },
  { label: "Completed",    key: "done",        icon: CheckCircle2, gradient: "gradient-green",   shadow: "shadow-emerald-200/70",hint: "Ready and shipped"       },
];

const FILTERS = [
  { label: "All",         value: "all"         },
  { label: "To Do",       value: "todo"        },
  { label: "In Progress", value: "in-progress" },
  { label: "Done",        value: "done"        },
];

export default function TasksPage() {
  const { isAdmin } = useAuth();
  const { tasks, addTask, updateTask, deleteTask, taskError, clearTaskError, setTaskError } = useTasks();
  const [showForm,   setShowForm]   = useState(false);
  const [filter,     setFilter]     = useState("all");
  const [search,     setSearch]     = useState("");

  // Close modal on Escape
  useEffect(() => {
    if (!showForm) return;
    const handler = (e) => { if (e.key === "Escape") setShowForm(false); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [showForm]);

  const handleCreate = async (task) => {
    try {
      await addTask(task);
      setFilter("all");
      setSearch("");
      setShowForm(false);
    } catch (err) {
      setTaskError(err?.message || "Failed to create task");
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteTask(id);
    } catch (err) {
      setTaskError(err?.message || "Failed to delete task");
    }
  };

  const handleStatusChange = async (id, nextStatus) => {
    try {
      await updateTask(id, { status: nextStatus });
    } catch (err) {
      setTaskError(err?.message || "Failed to update task status");
    }
  };

  const stats = {
    total:      tasks.length,
    inProgress: tasks.filter((t) => t.status === "in-progress").length,
    done:       tasks.filter((t) => t.status === "done").length,
  };

  const filtered = useMemo(() => {
    let list = filter === "all" ? tasks : tasks.filter((t) => t.status === filter);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (t) =>
          t.title.toLowerCase().includes(q) ||
          t.description.toLowerCase().includes(q) ||
          t.assignee.toLowerCase().includes(q)
      );
    }
    return list;
  }, [tasks, filter, search]);

  return (
    <div className="page-padding w-full max-w-[1680px] mx-auto">

      {/* ── Page header ─────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-[28px] lg:text-[30px] font-extrabold text-slate-900 tracking-tight">Tasks</h1>
          <p className="text-[15px] lg:text-[16px] text-slate-500 mt-1">
            {tasks.length} tasks across your workspace
          </p>
        </div>
        <Button
          onClick={() => setShowForm(true)}
          className="h-12 px-6 text-[15px] gap-2.5 gradient-primary border-0 shadow-lg shadow-indigo-200/80 hover:shadow-xl hover:shadow-indigo-300/80 transition-all self-start sm:self-auto"
        >
          <Plus className="w-5 h-5" />
          New Task
        </Button>
      </div>

      {/* ── Stat cards ──────────────────────────────────── */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-9">
        {STAT_CONFIG.map(({ label, key, icon: Icon, gradient, shadow, hint }) => (
          <div
            key={key}
            className={`${gradient} rounded-2xl p-6 lg:p-7 text-white shadow-xl ${shadow} relative overflow-hidden ring-1 ring-white/15`}
          >
            <div className="absolute -right-6 -bottom-6 w-28 h-28 rounded-full bg-white/10 pointer-events-none" />
            <div className="flex items-start justify-between gap-4 relative z-10">
              <div>
                <p className="text-[14px] font-semibold text-white/85 uppercase tracking-wider">{label}</p>
                <p className="text-[40px] lg:text-[44px] font-extrabold mt-2.5 leading-none tabular-nums">{stats[key]}</p>
                <p className="text-[13px] text-white/80 font-medium mt-3">{hint}</p>
              </div>
              <div className="w-14 h-14 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center border border-white/20 shrink-0">
                <Icon className="w-7 h-7 text-white" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* ── Filter + Search bar ─────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        {/* Filter tabs */}
        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200 self-start">
          {FILTERS.map(({ label, value }) => {
            const count = value === "all" ? tasks.length : tasks.filter((t) => t.status === value).length;
            return (
              <button
                key={value}
                type="button"
                onClick={() => setFilter(value)}
                className={cn(
                  "flex items-center gap-1.5 px-4 py-2 rounded-lg text-[14px] font-semibold transition-all",
                  filter === value
                    ? "bg-white text-slate-900 shadow-sm ring-1 ring-slate-200/80"
                    : "text-slate-500 hover:text-slate-800"
                )}
              >
                {label}
                <span className={cn(
                  "text-[12px] font-bold px-1.5 py-0.5 rounded-full",
                  filter === value ? "bg-indigo-100 text-indigo-700" : "bg-slate-200 text-slate-500"
                )}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Search */}
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search tasks..."
            className="w-full h-11 pl-10 pr-4 text-[15px] bg-white border border-slate-200 rounded-xl text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent transition-all"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* ── Error Banner ────────────────────────────────── */}
      {taskError && (
        <div className="flex items-center justify-between gap-3 bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 mb-6 text-[14px]">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{taskError}</span>
          </div>
          <button type="button" onClick={clearTaskError} className="text-red-500 hover:text-red-700 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* ── Task grid / Empty state ──────────────────────── */}
      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mb-5">
            <ClipboardList className="w-8 h-8 text-slate-400" />
          </div>
          <h3 className="text-[18px] font-bold text-slate-700 mb-2">
            {search ? "No matching tasks" : "No tasks yet"}
          </h3>
          <p className="text-[15px] text-slate-400 max-w-xs mb-6">
            {search
              ? `No tasks match "${search}". Try a different search term.`
              : "Create your first task to get started with your workspace."}
          </p>
          {!search && (
            <Button
              onClick={() => setShowForm(true)}
              className="h-11 px-6 text-[15px] gap-2 gradient-primary border-0 shadow-md shadow-indigo-200"
            >
              <Plus className="w-4 h-4" />
              Create Task
            </Button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filtered.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              canDelete={isAdmin}
              onDelete={handleDelete}
              onStatusChange={handleStatusChange}
            />
          ))}
        </div>
      )}

      {/* ── Create Task Modal ────────────────────────────── */}
      {showForm && (
        <div
          onClick={(e) => { if (e.target === e.currentTarget) setShowForm(false); }}
          className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 sm:p-6"
        >
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-200/80 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between px-7 sm:px-8 pt-7 pb-5 border-b border-slate-100">
              <div>
                <h3 className="text-[20px] font-bold text-slate-900">Create New Task</h3>
                <p className="text-[14px] text-slate-500 mt-1">Fill in the details below to add a task to your workspace</p>
              </div>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setShowForm(false)}
                className="w-10 h-10 flex items-center justify-center rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="px-7 sm:px-8 py-6">
              <TaskForm onSubmit={handleCreate} onCancel={() => setShowForm(false)} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
