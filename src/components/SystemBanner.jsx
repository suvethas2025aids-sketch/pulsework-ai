import { useEffect, useState } from "react";
import { X, AlertTriangle, Info, WrenchIcon, WifiOff } from "lucide-react";

// ── Config driven by VITE_APP_ENV + VITE_SYSTEM_STATUS ──────
const STATUS_CONFIG = {
  maintenance: {
    bg: "bg-amber-500",
    text: "text-white",
    icon: WrenchIcon,
    message: (v) => `🔧 Scheduled maintenance in progress — some features may be unavailable. v${v}`,
  },
  unavailable: {
    bg: "bg-red-600",
    text: "text-white",
    icon: WifiOff,
    message: (v) => `🚨 Service disruption detected — our team is investigating. v${v}`,
  },
  online: null, // no status banner when online — fall through to env banner
};

const ENV_CONFIG = {
  production:  { bg: "bg-red-600",    text: "text-white", icon: AlertTriangle, message: (v) => `🚨 PRODUCTION environment — v${v}` },
  staging:     { bg: "bg-amber-500",  text: "text-white", icon: AlertTriangle, message: (v) => `⚠️ STAGING environment — v${v}` },
  development: { bg: "bg-indigo-600", text: "text-white", icon: Info,          message: (v) => `🛠 DEVELOPMENT mode — v${v}` },
};

export default function SystemBanner() {
  const [visible, setVisible] = useState(true);

  const env    = import.meta.env.VITE_APP_ENV      ?? "development";
  const status = import.meta.env.VITE_SYSTEM_STATUS ?? "online";
  const version = import.meta.env.VITE_APP_VERSION  ?? "1.0.0";

  // Resolve which config to show — system status takes priority over env
  const statusCfg = STATUS_CONFIG[status];
  const config    = statusCfg ?? ENV_CONFIG[env] ?? ENV_CONFIG.development;
  const Icon      = config.icon;
  const message   = config.message(version);

  // Auto-hide in production when system is online (no noise for end users)
  useEffect(() => {
    if (env === "production" && status === "online") setVisible(false);
  }, [env, status]);

  if (!visible) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className={`${config.bg} ${config.text} flex items-center justify-center gap-2.5 py-2.5 px-12 relative shrink-0 z-50 border-b border-white/10`}
    >
      <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
      <span className="text-[14px] font-medium text-center">{message}</span>
      <button
        type="button"
        onClick={() => setVisible(false)}
        aria-label="Dismiss banner"
        className="absolute right-4 top-1/2 -translate-y-1/2 opacity-80 hover:opacity-100 transition-opacity p-1.5 rounded-lg hover:bg-white/20 cursor-pointer"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}
