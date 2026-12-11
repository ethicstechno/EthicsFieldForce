import { useEffect, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faDownload, faXmark } from "@fortawesome/free-solid-svg-icons";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

const DISMISS_KEY = "ff_pwa_install_dismissed";

function isStandaloneMode(): boolean {
  if (typeof window === "undefined") return false;
  return (
    window.matchMedia?.("(display-mode: standalone)").matches === true ||
    Boolean((window.navigator as { standalone?: boolean }).standalone)
  );
}

export default function InstallAppPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (isStandaloneMode()) return;
    if (typeof sessionStorage !== "undefined" && sessionStorage.getItem(DISMISS_KEY) === "1") {
      return;
    }

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      setVisible(true);
    };

    const onAppInstalled = () => {
      setDeferredPrompt(null);
      setVisible(false);
    };

    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    window.addEventListener("appinstalled", onAppInstalled);

    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener("appinstalled", onAppInstalled);
    };
  }, []);

  const handleDismiss = () => {
    setVisible(false);
    try {
      sessionStorage.setItem(DISMISS_KEY, "1");
    } catch {
      // ignore storage errors
    }
  };

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    const choice = await deferredPrompt.userChoice;
    if (choice.outcome === "accepted") {
      setVisible(false);
    }
    setDeferredPrompt(null);
  };

  if (!visible || !deferredPrompt) return null;

  return (
    <div className="fixed inset-x-3 bottom-4 z-[9999] sm:left-auto sm:right-4 sm:w-96 animate-page-enter">
      <div className="bg-white dark:bg-slate-900 border border-line dark:border-slate-700 rounded-2xl shadow-2xl p-2 flex items-start gap-3">
        <img
          src="/icon-192.png"
          alt="Ethics Field Force"
          className="w-12 h-12 rounded-xl border border-line dark:border-slate-700 object-contain bg-white shrink-0"
        />
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-secondary dark:text-white leading-tight">
                Ethics Field Force
              </h3>
              <p className="text-[11px] text-secondary-sub dark:text-slate-400 mt-0.5">
                Install app on your home screen for quick access.
              </p>
            </div>
            <button
              type="button"
              onClick={handleDismiss}
              aria-label="Close install prompt"
              className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1"
            >
              <FontAwesomeIcon icon={faXmark} />
            </button>
          </div>

          <div className="mt-3 flex items-center gap-2">
            <button
              type="button"
              onClick={() => void handleInstallClick()}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-primary hover:bg-primary-hover text-white text-xs font-semibold shadow-xs transition"
            >
              <FontAwesomeIcon icon={faDownload} />
              <span>Download / Install App</span>
            </button>
            <button
              type="button"
              onClick={handleDismiss}
              className="px-3 py-2 rounded-xl border border-line dark:border-slate-700 text-xs font-medium text-secondary-body dark:text-slate-300"
            >
              Later
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
