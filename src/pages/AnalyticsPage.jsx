import { useTasks } from "@/context/TaskContext";
import { useApi } from "@/hooks/useApi";
import { ExternalLink, GitBranch, Loader2, AlertCircle, TrendingUp, CheckCircle2, Clock, AlertOctagon } from "lucide-react";
import { cn } from "@/lib/utils";

const GITHUB_API = "https://api.github.com/repos/facebook/react/issues?state=open&per_page=6";

function getSafeExternalUrl(rawUrl) {
  if (typeof rawUrl !== "string") return "#";
  try {
    const parsed = new URL(rawUrl);
    return parsed.protocol === "https:" || parsed.protocol === "http:" ? parsed.toString() : "#";
  } catch { return "#"; }
}

function getSafeHexColor(color) {
  return typeof color === "string" && /^[0-9a-fA-F]{3,8}$/.test(color) ? `#${color}` : "#64748b";
}

const STATUS_CONFIG = [
  { key: "todo",        label: "To Do",       bar: "bg-slate-400",   bg: "bg-slate-100",  text: "text-slate-700"   },
  { key: "in-progress", label: "In Progress", bar: "bg-blue-500",    bg: "bg-blue-50",    text: "text-blue-700"    },
  { key: "done",        label: "Done",        bar: "bg-emerald-500", bg: "bg-emerald-50", text: "text-emerald-700" },
];

const PRIORITY_CONFIG = [
  { key: "high",   label: "High",   bar: "bg-red-500",     bg: "bg-red-50",     text: "text-red-700"     },
  { key: "medium", label: "Medium", bar: "bg-amber-500",   bg: "bg-amber-50",   text: "text-amber-700"   },
  { key: "low",    label: "Low",    bar: "bg-emerald-500", bg: "bg-emerald-50", text: "text-emerald-700" },
];

function SegmentedBar({ items, counts, total }) {
  if (total === 0) return null;
  return (
    <div className="h-3 w-full bg-slate-100 rounded-full overflow-hidden flex gap-0.5 mb-6">
      {items.map((item) => {
        const pct = (counts[item.key] / total) * 100;
        if (pct === 0) return null;
        return (
          <div
            key={item.key}
            className={cn("h-full transition-all duration-700", item.bar)}
            style={{ width: `${pct}%` }}
            title={`${item.label}: ${counts[item.key]}`}
          />
        );
      })}
    </div>
  );
}

function ProgressRow({ label, value, max, barColor, bg, text }) {
  const pct = max === 0 ? 0 : Math.round((value / max) * 100);
  return (
    <div className="flex items-center gap-4 sm:gap-5">
      <div className={cn("w-28 text-[13px] font-semibold px-3 py-1.5 rounded-full text-center shrink-0", bg, text)}>
        {label}
      </div>
      <div className="flex-1 h-3 bg-slate-100 rounded-full overflow-hidden">
        <div className={cn("h-full rounded-full animate-bar", barColor)} style={{ width: `${pct}%` }} />
      </div>
      <div className="w-24 text-right shrink-0 tabular-nums">
        <span className="text-[15px] font-bold text-slate-800">{value}</span>
        <span className="text-[13px] text-slate-500 ml-1.5">({pct}%)</span>
      </div>
    </div>
  );
}

export default function AnalyticsPage() {
  const { tasks } = useTasks();
  const { data: issues, loading, error } = useApi(GITHUB_API);
  const issueList = Array.isArray(issues) ? issues : [];

  const counts = {
    status:   Object.fromEntries(STATUS_CONFIG.map((s)   => [s.key, tasks.filter((t) => t.status   === s.key).length])),
    priority: Object.fromEntries(PRIORITY_CONFIG.map((p) => [p.key, tasks.filter((t) => t.priority === p.key).length])),
  };

  const completionRate = tasks.length === 0 ? 0 : Math.round((counts.status.done / tasks.length) * 100);
  const highPriorityPct = tasks.length === 0 ? 0 : Math.round((counts.priority.high / tasks.length) * 100);

  // Summary stat cards
  const SUMMARY = [
    { label: "Completion Rate", value: `${completionRate}%`, icon: TrendingUp,    color: "text-emerald-600", bg: "bg-emerald-50", hint: "Tasks marked done"       },
    { label: "Done",            value: counts.status.done,   icon: CheckCircle2,  color: "text-emerald-600", bg: "bg-emerald-50", hint: "Completed tasks"         },
    { label: "In Progress",     value: counts.status["in-progress"], icon: Clock, color: "text-blue-600",    bg: "bg-blue-50",    hint: "Actively worked on"      },
    { label: "High Priority",   value: `${highPriorityPct}%`, icon: AlertOctagon, color: "text-red-600",     bg: "bg-red-50",     hint: "Require urgent attention" },
  ];

  return (
    <div className="page-padding w-full max-w-[1680px] mx-auto">

      {/* ── Page header ─────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-[28px] lg:text-[30px] font-extrabold text-slate-900 tracking-tight">Analytics</h1>
          <p className="text-[15px] lg:text-[16px] text-slate-500 mt-1">
            Insights across {tasks.length} tasks and live repository activity
          </p>
        </div>
        <div className="inline-flex items-center gap-2.5 bg-white border border-slate-200 rounded-xl px-4 py-2.5 shadow-xs self-start sm:self-auto">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
          <span className="text-[14px] font-medium text-slate-600">Completion Rate:</span>
          <span className="text-[15px] font-bold text-slate-900 tabular-nums">{completionRate}%</span>
        </div>
      </div>

      {/* ── Summary stat cards ──────────────────────────── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {SUMMARY.map(({ label, value, icon: Icon, color, bg, hint }) => (
          <div key={label} className="card-surface rounded-2xl p-5 flex items-center gap-4">
            <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center shrink-0", bg)}>
              <Icon className={cn("w-6 h-6", color)} />
            </div>
            <div className="min-w-0">
              <p className="text-[24px] font-extrabold text-slate-900 tabular-nums leading-none">{value}</p>
              <p className="text-[13px] font-semibold text-slate-600 mt-1">{label}</p>
              <p className="text-[12px] text-slate-400 mt-0.5 truncate">{hint}</p>
            </div>
          </div>
        ))}
      </div>

      {/* ── Charts row ──────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-7">

        {/* By Status */}
        <section className="card-surface rounded-2xl p-6 sm:p-7 lg:p-8">
          <div className="flex items-start justify-between gap-4 mb-5">
            <div>
              <h2 className="text-[18px] font-bold text-slate-900">Tasks by Status</h2>
              <p className="text-[14px] text-slate-500 mt-1">Distribution across workflow stages</p>
            </div>
            <span className="text-[13px] text-slate-600 bg-slate-50 px-3.5 py-1.5 rounded-full font-semibold border border-slate-200 shrink-0">
              {tasks.length} total
            </span>
          </div>
          <SegmentedBar items={STATUS_CONFIG} counts={counts.status} total={tasks.length} />
          <div className="flex flex-col gap-5">
            {STATUS_CONFIG.map((s) => (
              <ProgressRow key={s.key} label={s.label} value={counts.status[s.key]} max={tasks.length} barColor={s.bar} bg={s.bg} text={s.text} />
            ))}
          </div>
        </section>

        {/* By Priority */}
        <section className="card-surface rounded-2xl p-6 sm:p-7 lg:p-8">
          <div className="flex items-start justify-between gap-4 mb-5">
            <div>
              <h2 className="text-[18px] font-bold text-slate-900">Tasks by Priority</h2>
              <p className="text-[14px] text-slate-500 mt-1">Workload breakdown by urgency</p>
            </div>
            <span className="text-[13px] text-slate-600 bg-slate-50 px-3.5 py-1.5 rounded-full font-semibold border border-slate-200 shrink-0">
              {tasks.length} total
            </span>
          </div>
          <SegmentedBar items={PRIORITY_CONFIG} counts={counts.priority} total={tasks.length} />
          <div className="flex flex-col gap-5">
            {PRIORITY_CONFIG.map((p) => (
              <ProgressRow key={p.key} label={p.label} value={counts.priority[p.key]} max={tasks.length} barColor={p.bar} bg={p.bg} text={p.text} />
            ))}
          </div>
        </section>
      </div>

      {/* ── GitHub live feed (external API via useApi) ───── */}
      <section className="card-surface rounded-2xl overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-4 px-6 sm:px-7 py-5 sm:py-6 border-b border-slate-100">
          <div className="flex items-center gap-4">
            <div className="w-11 h-11 bg-slate-900 rounded-xl flex items-center justify-center shadow-xs shrink-0">
              <GitBranch className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-[18px] font-bold text-slate-900">Live: React Open Issues</h2>
              <p className="text-[14px] text-slate-500 mt-0.5">
                External API · api.github.com/repos/facebook/react — fetched safely via <code className="text-[13px] bg-slate-100 px-1.5 py-0.5 rounded font-mono">useApi</code> hook
              </p>
            </div>
          </div>
          <span className="flex items-center gap-2 text-[13px] text-emerald-700 bg-emerald-50 px-3.5 py-1.5 rounded-full font-semibold border border-emerald-200">
            <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
            Live
          </span>
        </div>

        <div className="divide-y divide-slate-100">
          {loading && (
            <div className="flex items-center justify-center gap-3 py-16 text-slate-500">
              <Loader2 className="w-5 h-5 animate-spin text-indigo-600" />
              <span className="text-[15px] font-medium">Fetching issues...</span>
            </div>
          )}
          {error && (
            <div className="flex items-center justify-center gap-3 py-16 text-red-600">
              <AlertCircle className="w-5 h-5" />
              <span className="text-[15px] font-medium">Failed to load: {error}</span>
            </div>
          )}
          {!loading && !error && issueList.length === 0 && (
            <div className="flex items-center justify-center py-16 text-slate-500 text-[15px] font-medium">
              No open issues found.
            </div>
          )}
          {!loading && !error && issueList.map((issue) => {
            const safeUrl    = getSafeExternalUrl(issue.html_url);
            const authorLogin = issue.user?.login ?? "unknown";
            const labels     = Array.isArray(issue.labels) ? issue.labels.slice(0, 2) : [];
            return (
              <div key={issue.id} className="flex items-center gap-4 sm:gap-5 px-6 sm:px-7 py-5 hover:bg-slate-50/80 transition-colors group">
                {issue.user?.avatar_url ? (
                  <img src={getSafeExternalUrl(issue.user.avatar_url)} alt={authorLogin} className="w-10 h-10 rounded-full border border-slate-200 shrink-0" />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-slate-200 flex items-center justify-center text-slate-600 text-[13px] font-bold shrink-0">
                    {authorLogin.slice(0, 2).toUpperCase()}
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <a href={safeUrl} target="_blank" rel="noopener noreferrer" className="text-[16px] font-semibold text-slate-800 hover:text-indigo-600 transition-colors line-clamp-1">
                    {issue.title}
                  </a>
                  <div className="flex flex-wrap items-center gap-2.5 mt-1.5">
                    <span className="text-[13px] text-slate-500 font-medium">#{issue.number} · {authorLogin}</span>
                    {labels.map((lbl) => (
                      <span key={lbl.id ?? lbl.name} className="inline-flex items-center gap-1.5 text-[12px] px-2.5 py-0.5 rounded-full font-semibold bg-slate-100 text-slate-700 border border-slate-200/80">
                        <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: getSafeHexColor(lbl.color) }} />
                        {lbl.name}
                      </span>
                    ))}
                  </div>
                </div>
                <a href={safeUrl} target="_blank" rel="noopener noreferrer" aria-label={`Open issue #${issue.number}`} className="w-9 h-9 rounded-xl flex items-center justify-center text-slate-400 group-hover:text-indigo-600 group-hover:bg-indigo-50 transition-colors shrink-0">
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
