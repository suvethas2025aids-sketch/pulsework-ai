import { Calendar, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";

const PRIORITY_STYLES = {
  high:   { border: "border-l-red-500",     badge: "bg-red-50 text-red-700 ring-red-200",         dot: "bg-red-500"     },
  medium: { border: "border-l-amber-500",   badge: "bg-amber-50 text-amber-700 ring-amber-200",   dot: "bg-amber-500"   },
  low:    { border: "border-l-emerald-500", badge: "bg-emerald-50 text-emerald-700 ring-emerald-200", dot: "bg-emerald-500" },
};

const STATUS_STYLES = {
  todo:          "bg-slate-100 text-slate-700 ring-1 ring-slate-200/80",
  "in-progress": "bg-blue-50 text-blue-700 ring-1 ring-blue-200/80",
  done:          "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/80",
};

const STATUS_LABELS = {
  todo:          "To Do",
  "in-progress": "In Progress",
  done:          "Done",
};

function getInitials(name) {
  if (typeof name !== "string" || !name.trim()) return "?";
  return (
    name
      .trim()
      .split(/\s+/)
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2) || "?"
  );
}

export default function TaskCard({ task, canDelete = false, onDelete, onStatusChange }) {
  const p = PRIORITY_STYLES[task.priority] ?? PRIORITY_STYLES.medium;
  const statusStyle = STATUS_STYLES[task.status] ?? STATUS_STYLES.todo;
  const statusLabel = STATUS_LABELS[task.status] ?? task.status;

  const NEXT_STATUS = {
    todo: "in-progress",
    "in-progress": "done",
    done: "todo",
  };

  return (
    <article
      className={cn(
        "card-surface rounded-2xl border-l-[5px] p-6 lg:p-7 min-h-[220px] flex flex-col gap-4 card-hover",
        p.border
      )}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <h3 className="font-semibold text-slate-900 text-[17px] lg:text-[18px] leading-snug line-clamp-2 flex-1">
          {task.title}
        </h3>
        <div className="flex items-center gap-2 shrink-0">
          <span
            className={cn(
              "inline-flex items-center gap-1.5 text-[12px] px-3 py-1 rounded-full font-semibold ring-1 capitalize whitespace-nowrap",
              p.badge
            )}
          >
            <span className={cn("w-1.5 h-1.5 rounded-full", p.dot)} />
            {task.priority}
          </span>
          {canDelete && onDelete && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onDelete(task.id);
              }}
              aria-label={`Delete ${task.title}`}
              title="Delete task (Admin)"
              className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Description */}
      <p className="text-[15px] text-slate-600 line-clamp-3 leading-relaxed">
        {task.description}
      </p>

      {/* Footer */}
      <div className="flex items-center justify-between gap-3 flex-wrap pt-4 border-t border-slate-100 mt-auto">
        {onStatusChange ? (
          <button
            type="button"
            onClick={() => onStatusChange(task.id, NEXT_STATUS[task.status] ?? "todo")}
            title="Click to advance status"
            className={cn(
              "text-[13px] px-3 py-1 rounded-full font-semibold whitespace-nowrap transition-transform hover:scale-[1.03] cursor-pointer",
              statusStyle
            )}
          >
            {statusLabel}
          </button>
        ) : (
          <span className={cn("text-[13px] px-3 py-1 rounded-full font-semibold whitespace-nowrap", statusStyle)}>
            {statusLabel}
          </span>
        )}
        <div className="flex items-center gap-3.5">
          <div className="flex items-center gap-1.5 text-[13px] text-slate-500 font-medium">
            <Calendar className="w-4 h-4 text-slate-400" />
            <span>{task.dueDate}</span>
          </div>
          <div className="flex items-center gap-2" title={task.assignee}>
            <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 text-[12px] font-bold ring-2 ring-white shadow-xs">
              {getInitials(task.assignee)}
            </div>
            <span className="text-[13px] font-medium text-slate-700 hidden sm:inline">
              {task.assignee}
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}
