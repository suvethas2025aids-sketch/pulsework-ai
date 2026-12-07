import { useNavigate } from "react-router-dom";
import { AlertTriangle, Bell, CheckSquare, MessageSquare, Users, X } from "lucide-react";
import { useRealtime } from "@/context/RealtimeContext";
import { cn } from "@/lib/utils";

const CATEGORY_META = {
  task: { icon: CheckSquare, bg: "bg-indigo-50 text-indigo-600 border-indigo-200/80" },
  team: { icon: Users, bg: "bg-emerald-50 text-emerald-600 border-emerald-200/80" },
  chat: { icon: MessageSquare, bg: "bg-blue-50 text-blue-600 border-blue-200/80" },
  alert: { icon: AlertTriangle, bg: "bg-amber-50 text-amber-600 border-amber-200/80" },
};

export default function NotificationToast() {
  const realtime = useRealtime();
  const navigate = useNavigate();

  const toasts = realtime?.toasts ?? [];
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-5 right-5 z-50 flex flex-col gap-3 w-full max-w-sm pointer-events-none px-4 sm:px-0"
    >
      {toasts.map((toast) => {
        const meta = CATEGORY_META[toast.category] ?? {
          icon: Bell,
          bg: "bg-slate-100 text-slate-600 border-slate-200",
        };
        const Icon = meta.icon;

        return (
          <div
            key={toast.toastId}
            className={cn(
              "pointer-events-auto bg-white/95 backdrop-blur-md border rounded-2xl shadow-xl p-4 flex items-start gap-3.5 transition-all",
              toast.severity === "warning"
                ? "border-amber-200 shadow-amber-950/10"
                : "border-slate-200/90 shadow-slate-950/10"
            )}
          >
            <div
              className={cn(
                "w-10 h-10 rounded-xl border flex items-center justify-center shrink-0",
                meta.bg
              )}
            >
              <Icon className="w-5 h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-2">
                <p className="text-[14px] font-semibold text-slate-900 leading-snug">
                  {toast.title}
                </p>
                <button
                  type="button"
                  onClick={() => realtime.dismissToast(toast.toastId)}
                  aria-label="Dismiss notification"
                  className="text-slate-400 hover:text-slate-700 p-0.5 rounded-lg cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-[13px] text-slate-600 line-clamp-2 mt-1 leading-relaxed">
                {toast.message}
              </p>
              <div className="mt-2.5 flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    realtime.dismissToast(toast.toastId);
                    navigate("/activity");
                  }}
                  className="text-[12px] font-semibold text-indigo-600 hover:text-indigo-700 cursor-pointer"
                >
                  Open Live Feed &rarr;
                </button>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
