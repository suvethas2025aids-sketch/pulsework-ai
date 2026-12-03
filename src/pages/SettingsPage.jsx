import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@/lib/zodResolver";
import { z } from "zod";
import { useAuth } from "@/context/AuthContext";
import { useSettings } from "@/context/SettingsContext";
import { useTasks } from "@/context/TaskContext";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  User, Globe, Server, CheckCircle2,
  Sun, Moon, Bell, BellOff, Key, Copy, RefreshCw,
  Trash2, AlertTriangle, Eye, EyeOff, Shield,
  Briefcase, Palette,
} from "lucide-react";

/* ── Zod schemas ─────────────────────────────────────────── */
const profileSchema = z.object({
  name:  z.string().min(2, "Name must be at least 2 characters").max(50),
  email: z.string().email("Enter a valid email"),
  role:  z.string().min(2, "Role is required").max(50),
});

const workspaceSchema = z.object({
  workspaceName: z.string().min(2, "Name must be at least 2 characters").max(50),
  apiEndpoint:   z.string().url("Enter a valid URL").optional().or(z.literal("")),
});

/* ── Reusable section card ───────────────────────────────── */
function Section({ icon: Icon, title, subtitle, children }) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
      <div className="flex items-center gap-4 px-7 py-5 border-b border-slate-100">
        <div className="w-10 h-10 bg-indigo-50 rounded-xl flex items-center justify-center shrink-0">
          <Icon className="w-5 h-5 text-indigo-600" />
        </div>
        <div>
          <h2 className="text-[18px] font-bold text-slate-900 leading-none">{title}</h2>
          <p className="text-[13px] text-slate-400 mt-1">{subtitle}</p>
        </div>
      </div>
      <div className="px-7 py-6">{children}</div>
    </div>
  );
}

/* ── Toggle switch ───────────────────────────────────────── */
function Toggle({ checked, onChange }) {
  return (
    <button
      type="button"
      onClick={onChange}
      className={cn(
        "relative w-11 h-6 rounded-full transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:ring-offset-2",
        checked ? "bg-indigo-600" : "bg-slate-200"
      )}
    >
      <span className={cn(
        "absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform duration-200",
        checked ? "translate-x-5" : "translate-x-0"
      )} />
    </button>
  );
}

/* ── Notification row ────────────────────────────────────── */
function NotifRow({ label, hint, checked, onChange }) {
  return (
    <div className="flex items-center justify-between py-4 border-b border-slate-100 last:border-0">
      <div>
        <p className="text-[15px] font-semibold text-slate-700">{label}</p>
        <p className="text-[13px] text-slate-400 mt-0.5">{hint}</p>
      </div>
      <Toggle checked={checked} onChange={onChange} />
    </div>
  );
}

/* ── ENV badge ───────────────────────────────────────────── */
const ENV_BADGE = {
  production:  "bg-red-100 text-red-700 ring-red-200",
  staging:     "bg-amber-100 text-amber-700 ring-amber-200",
  development: "bg-indigo-100 text-indigo-700 ring-indigo-200",
};

/* ══════════════════════════════════════════════════════════ */
export default function SettingsPage() {
  const {
    profile, setProfile,
    theme, setTheme,
    notifications, toggleNotification,
    apiKey, regenerateApiKey,
    workspaceName, setWorkspaceName,
    apiEndpoint, setApiEndpoint,
    resetWorkspace,
  } = useSettings();

  const { user, isAdmin, updateProfile } = useAuth();
  const { tasks, clearAllTasks } = useTasks();

  const env     = import.meta.env.VITE_APP_ENV     ?? "development";
  const version = import.meta.env.VITE_APP_VERSION ?? "1.0.0";

  /* local UI state */
  const [apiKeyVisible,    setApiKeyVisible]    = useState(false);
  const [copied,           setCopied]           = useState(false);
  const [profileSaved,     setProfileSaved]     = useState(false);
  const [workspaceSaved,   setWorkspaceSaved]   = useState(false);
  const [showDangerConfirm, setShowDangerConfirm] = useState(false);
  const [keyRegenerated,   setKeyRegenerated]   = useState(false);

  /* Profile form */
  const profileForm = useForm({
    resolver: zodResolver(profileSchema),
    defaultValues: profile,
  });

  useEffect(() => {
    if (user) {
      profileForm.reset({
        name: user.name || profile.name,
        email: user.email || profile.email,
        role: user.role || profile.role,
      });
    }
  }, [user, profileForm, profile.name, profile.email, profile.role]);

  /* Workspace form */
  const workspaceForm = useForm({
    resolver: zodResolver(workspaceSchema),
    defaultValues: { workspaceName, apiEndpoint },
  });

  /* Handlers */
  const handleProfileSave = async (data) => {
    if (updateProfile) {
      await updateProfile({ name: data.name }).catch(() => {});
    }
    setProfile((prev) => ({ ...prev, name: data.name }));
    setProfileSaved(true);
    setTimeout(() => setProfileSaved(false), 3000);
  };

  const handleWorkspaceSave = (data) => {
    setWorkspaceName(data.workspaceName);
    setApiEndpoint(data.apiEndpoint ?? "");
    setWorkspaceSaved(true);
    setTimeout(() => setWorkspaceSaved(false), 3000);
  };

  const handleCopyKey = () => {
    navigator.clipboard.writeText(apiKey);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleRegenKey = () => {
    regenerateApiKey();
    setKeyRegenerated(true);
    setApiKeyVisible(true);
    setTimeout(() => setKeyRegenerated(false), 3000);
  };

  const handleDangerReset = () => {
    resetWorkspace();
    setShowDangerConfirm(false);
  };

  const maskedKey = apiKey.slice(0, 10) + "••••••••••••••••••••••••••" + apiKey.slice(-4);

  return (
    <div className="page-padding max-w-4xl mx-auto">

      {/* Page header */}
      <div className="mb-10">
        <h1 className="text-[30px] font-extrabold text-slate-900 tracking-tight">Settings</h1>
        <p className="text-[15px] text-slate-500 mt-1.5">
          Manage your profile, workspace, security and preferences
        </p>
      </div>

      <div className="flex flex-col gap-6">

        {/* ── 1. PROFILE ─────────────────────────────────────── */}
        <Section icon={User} title="Profile" subtitle="Your personal information and display name">
          <form onSubmit={profileForm.handleSubmit(handleProfileSave)} className="flex flex-col gap-5">
            {/* Avatar row */}
            <div className="flex items-center gap-5 pb-5 border-b border-slate-100">
              <div className="w-16 h-16 gradient-primary rounded-2xl flex items-center justify-center text-white text-[22px] font-extrabold shadow-lg shadow-indigo-200">
                {profile.name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)}
              </div>
              <div>
                <p className="text-[16px] font-bold text-slate-800">{profile.name}</p>
                <p className="text-[13px] text-slate-400 mt-0.5">{profile.role}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="flex flex-col gap-2">
                <Label className="text-[13px] font-semibold text-slate-600 uppercase tracking-wider">Full Name</Label>
                <Input className="h-11 text-[15px]" {...profileForm.register("name")} />
                {profileForm.formState.errors.name && (
                  <p className="text-[13px] text-red-500">{profileForm.formState.errors.name.message}</p>
                )}
              </div>
              <div className="flex flex-col gap-2">
                <Label className="text-[13px] font-semibold text-slate-600 uppercase tracking-wider">Email</Label>
                <Input className="h-11 text-[15px] bg-slate-50" type="email" readOnly {...profileForm.register("email")} />
                {profileForm.formState.errors.email && (
                  <p className="text-[13px] text-red-500">{profileForm.formState.errors.email.message}</p>
                )}
              </div>
              <div className="flex flex-col gap-2">
                <Label className="text-[13px] font-semibold text-slate-600 uppercase tracking-wider">RBAC Role</Label>
                <Input className="h-11 text-[15px] bg-slate-50 capitalize" readOnly {...profileForm.register("role")} />
                {profileForm.formState.errors.role && (
                  <p className="text-[13px] text-red-500">{profileForm.formState.errors.role.message}</p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-4 pt-2">
              <Button type="submit" className="h-11 px-7 text-[15px] gradient-primary border-0 shadow-md shadow-indigo-200">
                Save Profile
              </Button>
              {profileSaved && (
                <span className="inline-flex items-center gap-2 text-[14px] text-emerald-700 bg-emerald-50 border border-emerald-200 px-3.5 py-1.5 rounded-full font-semibold">
                  <CheckCircle2 className="w-4 h-4" /> Saved
                </span>
              )}
            </div>
          </form>
        </Section>

        {/* ── 2. THEME ───────────────────────────────────────── */}
        <Section icon={Palette} title="Appearance" subtitle="Choose how PulseWorks AI looks for you">
          <div className="grid grid-cols-2 gap-4">
            {[
              { value: "light", icon: Sun,  label: "Light", desc: "Clean white interface" },
              { value: "dark",  icon: Moon, label: "Dark",  desc: "Easy on the eyes"     },
            ].map(({ value, icon: Icon, label, desc }) => (
              <button
                key={value}
                type="button"
                onClick={() => setTheme(value)}
                className={cn(
                  "flex items-center gap-4 p-5 rounded-2xl border-2 transition-all text-left",
                  theme === value
                    ? "border-indigo-500 bg-indigo-50 shadow-md shadow-indigo-100"
                    : "border-slate-200 bg-slate-50 hover:border-slate-300 hover:bg-white"
                )}
              >
                <div className={cn(
                  "w-11 h-11 rounded-xl flex items-center justify-center shrink-0",
                  theme === value ? "bg-indigo-600 text-white" : "bg-white text-slate-500 border border-slate-200"
                )}>
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <p className={cn("text-[15px] font-bold", theme === value ? "text-indigo-700" : "text-slate-700")}>
                    {label}
                  </p>
                  <p className="text-[13px] text-slate-400 mt-0.5">{desc}</p>
                </div>
                {theme === value && (
                  <CheckCircle2 className="w-5 h-5 text-indigo-600 ml-auto shrink-0" />
                )}
              </button>
            ))}
          </div>
        </Section>

        {/* ── 3. NOTIFICATIONS ───────────────────────────────── */}
        <Section icon={Bell} title="Notifications" subtitle="Control which alerts and digests you receive">
          <div className="flex flex-col">
            <NotifRow
              label="Email Alerts"
              hint="Receive email notifications for task updates and mentions"
              checked={notifications.emailAlerts}
              onChange={() => toggleNotification("emailAlerts")}
            />
            <NotifRow
              label="Task Reminders"
              hint="Get reminded about upcoming and overdue tasks"
              checked={notifications.taskReminders}
              onChange={() => toggleNotification("taskReminders")}
            />
            <NotifRow
              label="Weekly Digest"
              hint="A summary of your workspace activity every Monday"
              checked={notifications.weeklyDigest}
              onChange={() => toggleNotification("weeklyDigest")}
            />
            <NotifRow
              label="Slack Integration"
              hint="Push notifications to your connected Slack workspace"
              checked={notifications.slackIntegration}
              onChange={() => toggleNotification("slackIntegration")}
            />
          </div>
          <div className="mt-4 flex items-center gap-2.5 bg-slate-50 border border-slate-200 rounded-xl px-4 py-3">
            {Object.values(notifications).some(Boolean)
              ? <Bell className="w-4 h-4 text-indigo-500 shrink-0" />
              : <BellOff className="w-4 h-4 text-slate-400 shrink-0" />
            }
            <p className="text-[13px] text-slate-500">
              {Object.values(notifications).filter(Boolean).length} of {Object.keys(notifications).length} notification channels active
            </p>
          </div>
        </Section>

        {/* ── 4. WORKSPACE ───────────────────────────────────── */}
        <Section icon={Briefcase} title="Workspace" subtitle="Update workspace details and external integrations">
          <form onSubmit={workspaceForm.handleSubmit(handleWorkspaceSave)} className="flex flex-col gap-5">
            <div className="flex flex-col gap-2">
              <Label className="text-[13px] font-semibold text-slate-600 uppercase tracking-wider">Workspace Name</Label>
              <Input className="h-11 text-[15px] max-w-md" {...workspaceForm.register("workspaceName")} />
              {workspaceForm.formState.errors.workspaceName && (
                <p className="text-[13px] text-red-500">{workspaceForm.formState.errors.workspaceName.message}</p>
              )}
            </div>
            <div className="flex flex-col gap-2">
              <Label className="text-[13px] font-semibold text-slate-600 uppercase tracking-wider">
                External API Endpoint <span className="text-slate-400 normal-case font-normal">(optional)</span>
              </Label>
              <Input className="h-11 text-[15px] max-w-md" placeholder="https://api.example.com" {...workspaceForm.register("apiEndpoint")} />
              {workspaceForm.formState.errors.apiEndpoint && (
                <p className="text-[13px] text-red-500">{workspaceForm.formState.errors.apiEndpoint.message}</p>
              )}
            </div>
            <div className="flex items-center gap-4 pt-2">
              <Button type="submit" className="h-11 px-7 text-[15px] gradient-primary border-0 shadow-md shadow-indigo-200">
                Save Changes
              </Button>
              {workspaceSaved && (
                <span className="inline-flex items-center gap-2 text-[14px] text-emerald-700 bg-emerald-50 border border-emerald-200 px-3.5 py-1.5 rounded-full font-semibold">
                  <CheckCircle2 className="w-4 h-4" /> Saved
                </span>
              )}
            </div>
          </form>
        </Section>

        {/* ── 5. API KEY ─────────────────────────────────────── */}
        <Section icon={Key} title="API Key" subtitle="Use this key to authenticate external integrations">
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-3 bg-slate-900 rounded-2xl px-5 py-4">
              <Key className="w-4 h-4 text-slate-400 shrink-0" />
              <code className="flex-1 text-[14px] font-mono text-emerald-400 truncate">
                {apiKeyVisible ? apiKey : maskedKey}
              </code>
              <button
                type="button"
                onClick={() => setApiKeyVisible((v) => !v)}
                className="text-slate-400 hover:text-white transition-colors p-1 rounded-lg hover:bg-white/10"
                title={apiKeyVisible ? "Hide key" : "Show key"}
              >
                {apiKeyVisible ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Button
                type="button"
                variant="outline"
                className="h-10 px-5 text-[14px] gap-2"
                onClick={handleCopyKey}
              >
                <Copy className="w-4 h-4" />
                {copied ? "Copied!" : "Copy Key"}
              </Button>
              <Button
                type="button"
                variant="outline"
                className="h-10 px-5 text-[14px] gap-2 text-amber-600 border-amber-200 hover:bg-amber-50"
                onClick={handleRegenKey}
              >
                <RefreshCw className="w-4 h-4" />
                Regenerate
              </Button>
              {keyRegenerated && (
                <span className="inline-flex items-center gap-2 text-[13px] text-amber-700 bg-amber-50 border border-amber-200 px-3 py-1.5 rounded-full font-semibold">
                  <Shield className="w-3.5 h-3.5" /> New key generated — save it now
                </span>
              )}
            </div>

            <p className="text-[13px] text-slate-400 bg-slate-50 border border-slate-200 rounded-xl px-4 py-3">
              ⚠️ Regenerating will immediately invalidate your current key. All integrations using the old key will stop working.
            </p>
          </div>
        </Section>

        {/* ── 6. ENVIRONMENT ─────────────────────────────────── */}
        <Section icon={Server} title="Environment" subtitle="Runtime information about this deployment">
          <div className="flex flex-col divide-y divide-slate-100">
            {[
              {
                icon: Server, label: "Environment",
                value: (
                  <span className={cn("text-[13px] px-3 py-1 rounded-full font-bold ring-1 capitalize", ENV_BADGE[env] ?? ENV_BADGE.development)}>
                    {env}
                  </span>
                ),
              },
              {
                icon: CheckCircle2, label: "Version",
                value: <span className="font-mono text-[14px] text-slate-700 font-semibold">{version}</span>,
              },
              {
                icon: Globe, label: "Build",
                value: <span className="font-mono text-[14px] text-slate-700 font-semibold">Vite 6 + React 19</span>,
              },
              {
                icon: Briefcase, label: "Workspace",
                value: <span className="text-[14px] text-slate-700 font-semibold">{workspaceName}</span>,
              },
            ].map(({ icon: Icon, label, value }) => (
              <div key={label} className="flex items-center justify-between py-4">
                <div className="flex items-center gap-3.5">
                  <div className="w-9 h-9 bg-slate-100 rounded-xl flex items-center justify-center">
                    <Icon className="w-4 h-4 text-slate-500" />
                  </div>
                  <span className="text-[15px] font-medium text-slate-700">{label}</span>
                </div>
                {value}
              </div>
            ))}
          </div>
        </Section>

        {/* ── 7. DANGER ZONE ─────────────────────────────────── */}
        <div className="bg-white rounded-2xl border-2 border-red-200 shadow-sm overflow-hidden">
          <div className="flex items-center gap-4 px-7 py-5 border-b border-red-100 bg-red-50">
            <div className="w-10 h-10 bg-red-100 rounded-xl flex items-center justify-center shrink-0">
              <AlertTriangle className="w-5 h-5 text-red-600" />
            </div>
            <div>
              <h2 className="text-[18px] font-bold text-red-700 leading-none">Danger Zone</h2>
              <p className="text-[13px] text-red-400 mt-1">These actions are irreversible. Proceed with caution.</p>
            </div>
          </div>
          <div className="px-7 py-6 flex flex-col gap-5">

            {/* Reset workspace */}
            <div className="flex items-start justify-between gap-6 pb-5 border-b border-slate-100">
              <div>
                <p className="text-[15px] font-bold text-slate-800">Reset Workspace Settings</p>
                <p className="text-[13px] text-slate-500 mt-1">
                  Resets workspace name, API endpoint, notifications, and profile to defaults. Tasks are not affected.
                </p>
              </div>
              {!showDangerConfirm ? (
                <Button
                  type="button"
                  variant="outline"
                  className="h-10 px-5 text-[14px] text-red-600 border-red-200 hover:bg-red-50 shrink-0"
                  onClick={() => setShowDangerConfirm(true)}
                >
                  <Trash2 className="w-4 h-4" />
                  Reset
                </Button>
              ) : (
                <div className="flex items-center gap-2 shrink-0">
                  <Button
                    type="button"
                    className="h-10 px-5 text-[14px] bg-red-600 hover:bg-red-700 border-0 text-white"
                    onClick={handleDangerReset}
                  >
                    Confirm Reset
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    className="h-10 px-4 text-[14px]"
                    onClick={() => setShowDangerConfirm(false)}
                  >
                    Cancel
                  </Button>
                </div>
              )}
            </div>

            {/* Clear all tasks */}
            <div className="flex items-start justify-between gap-6">
              <div>
                <p className="text-[15px] font-bold text-slate-800">Clear All Tasks</p>
                <p className="text-[13px] text-slate-500 mt-1">
                  Permanently deletes all {tasks.length} tasks from your workspace. This cannot be undone.
                  {!isAdmin && " (Admin role required)"}
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                className={cn(
                  "h-10 px-5 text-[14px] text-red-600 border-red-200 hover:bg-red-50 shrink-0",
                  !isAdmin && "opacity-50 cursor-not-allowed"
                )}
                disabled={!isAdmin || tasks.length === 0}
                onClick={() => clearAllTasks().catch(() => {})}
                title={isAdmin ? "Delete all workspace tasks" : "Admin role required"}
              >
                <Trash2 className="w-4 h-4" />
                Clear Tasks
              </Button>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
