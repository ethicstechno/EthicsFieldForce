import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faBars,
  faSun,
  faMoon,
  faRightFromBracket,
  faMagnifyingGlass,
  faBell,
  faCheckDouble,
} from "@fortawesome/free-solid-svg-icons";
import { useAuth } from "../../../common/hooks/useAuth";
import { useTheme } from "../../../contexts/ThemeContext";
import {
  notificationCountGet,
  notificationReadUpdate,
  notificationsList,
  type NotificationItem,
} from "../../notifications/services/NotificationsService";

interface HeaderProps {
  onMobileMenuToggle: () => void;
}

export default function Header({ onMobileMenuToggle }: HeaderProps) {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notifItems, setNotifItems] = useState<NotificationItem[]>([]);
  const [notifLoading, setNotifLoading] = useState(false);

  const userId = Number((user as Record<string, unknown> | null)?.userID ?? (user as Record<string, unknown> | null)?.userId ?? 0);

  const refreshUnreadCount = useCallback(async () => {
    if (!userId) return;
    try {
      const res = await notificationCountGet(userId);
      setUnreadCount(Number(res?.unreadCount ?? 0));
    } catch {
      // ignore polling errors
    }
  }, [userId]);

  const loadNotificationsDropdown = useCallback(async () => {
    if (!userId) return;
    setNotifLoading(true);
    try {
      const list = await notificationsList(userId);
      setNotifItems(Array.isArray(list) ? list.slice(0, 10) : []);
    } catch {
      setNotifItems([]);
    } finally {
      setNotifLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    void refreshUnreadCount();
    const timer = setInterval(() => {
      void refreshUnreadCount();
    }, 60000);
    const onUpdated = () => {
      void refreshUnreadCount();
      if (notifOpen) void loadNotificationsDropdown();
    };
    window.addEventListener("notifications-updated", onUpdated);
    return () => {
      clearInterval(timer);
      window.removeEventListener("notifications-updated", onUpdated);
    };
  }, [refreshUnreadCount, notifOpen, loadNotificationsDropdown]);

  const handleToggleNotif = () => {
    const next = !notifOpen;
    setNotifOpen(next);
    setMenuOpen(false);
    if (next) {
      void loadNotificationsDropdown();
    }
  };

  const handleMarkRead = async (notificationDetailsId: number) => {
    if (!userId || !notificationDetailsId) return;
    try {
      await notificationReadUpdate(userId, notificationDetailsId, 0);
      await refreshUnreadCount();
      await loadNotificationsDropdown();
      window.dispatchEvent(new CustomEvent("notifications-updated"));
    } catch {
      // ignore
    }
  };

  const handleMarkAllRead = async () => {
    if (!userId) return;
    try {
      await notificationReadUpdate(userId, 0, 1);
      setUnreadCount(0);
      setNotifItems([]);
      window.dispatchEvent(new CustomEvent("notifications-updated"));
    } catch {
      // ignore
    }
  };

  const displayName = String(
    user?.userName ||
      [user?.firstName, user?.lastName].filter(Boolean).join(" ") ||
      user?.userEmailId ||
      "Admin"
  );

  const initials = displayName
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const handleLogout = () => {
    setMenuOpen(false);
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <header className="h-14 bg-white dark:bg-slate-900 border-b border-line dark:border-slate-800 px-4 sm:px-5 flex items-center justify-between gap-4 shrink-0 relative z-40">
      <div className="flex items-center gap-3 flex-1 min-w-0">
        <button
          type="button"
          onClick={onMobileMenuToggle}
          className="lg:hidden p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
          aria-label="Open menu"
        >
          <FontAwesomeIcon icon={faBars} />
        </button>

        <div className="relative hidden sm:block w-full max-w-sm">
          <FontAwesomeIcon
            icon={faMagnifyingGlass}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-secondary-hint text-xs"
          />
          <input
            type="text"
            placeholder="Search anything (e.g. Department, Visit, Expense, Order)..."
            className="w-full pl-9 pr-4 py-1.5 rounded-pill border border-line dark:border-slate-700 bg-surface-hover dark:bg-slate-800 text-xs text-secondary-input dark:text-slate-100 placeholder:text-secondary-ph auth-input"
          />
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={toggleTheme}
          className="w-8 h-8 rounded-pill border border-line dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-200 hover:border-primary/40 flex items-center justify-center transition"
          title={theme === "light" ? "Switch to Dark Mode" : "Switch to Light Mode"}
        >
          <FontAwesomeIcon icon={theme === "light" ? faMoon : faSun} className="text-xs" />
        </button>

        <div className="relative">
          <button
            type="button"
            onClick={handleToggleNotif}
            className="relative w-8 h-8 rounded-pill border border-line dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-200 hover:border-primary/40 flex items-center justify-center transition"
            title="Notifications"
          >
            <FontAwesomeIcon icon={faBell} className="text-xs" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center">
                {unreadCount > 99 ? "99+" : unreadCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div
              className="absolute right-0 mt-2 w-80 rounded-2xl bg-white dark:bg-slate-900 border border-line dark:border-slate-800 shadow-xl z-[60] overflow-hidden"
              onMouseLeave={() => setNotifOpen(false)}
            >
              <div className="px-3.5 py-2.5 border-b border-line dark:border-slate-800 flex items-center justify-between">
                <span className="text-xs font-semibold text-secondary dark:text-white">
                  Notifications ({unreadCount})
                </span>
                {notifItems.length > 0 && (
                  <button
                    type="button"
                    onClick={() => void handleMarkAllRead()}
                    className="text-[11px] text-primary hover:underline inline-flex items-center gap-1"
                  >
                    <FontAwesomeIcon icon={faCheckDouble} />
                    <span>Mark all read</span>
                  </button>
                )}
              </div>

              <div className="max-h-72 overflow-y-auto divide-y divide-line dark:divide-slate-800">
                {notifLoading ? (
                  <div className="py-6 text-center text-xs text-secondary-sub">Loading...</div>
                ) : notifItems.length === 0 ? (
                  <div className="py-6 text-center text-xs text-secondary-sub">No unread notifications</div>
                ) : (
                  notifItems.map((item, idx) => (
                    <button
                      key={item.notificationDetailsId || item.notificationId || idx}
                      type="button"
                      onClick={() => void handleMarkRead(Number(item.notificationDetailsId ?? 0))}
                      className="w-full text-left px-3.5 py-2.5 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-xs font-semibold text-secondary dark:text-white line-clamp-1">
                          {item.notificationTitle || "Notification"}
                        </span>
                        <span className="text-[10px] text-secondary-hint shrink-0">
                          {item.sentDateTime || ""}
                        </span>
                      </div>
                      <p className="text-[11px] text-secondary-body dark:text-slate-300 line-clamp-2 mt-0.5">
                        {item.notificationMessage || ""}
                      </p>
                      {item.fromUserName && (
                        <span className="text-[10px] text-secondary-hint mt-0.5 block">
                          From: {item.fromUserName}
                        </span>
                      )}
                    </button>
                  ))
                )}
              </div>

              <div className="px-3.5 py-2 border-t border-line dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 text-center">
                <button
                  type="button"
                  onClick={() => {
                    setNotifOpen(false);
                    navigate("/notifications");
                  }}
                  className="text-xs font-semibold text-primary hover:underline"
                >
                  View All Notifications
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setMenuOpen((prev) => !prev);
              setNotifOpen(false);
            }}
            className="w-8 h-8 rounded-full bg-primary text-white text-xs font-bold flex items-center justify-center shadow-sm hover:bg-primary-hover transition"
            title={displayName}
          >
            {initials || "FF"}
          </button>

          {menuOpen && (
            <div
              className="absolute right-0 mt-2 w-52 rounded-2xl bg-white dark:bg-slate-900 border border-line dark:border-slate-800 shadow-xl py-1.5 z-50"
              onMouseLeave={() => setMenuOpen(false)}
            >
              <div className="px-3.5 py-2 border-b border-line dark:border-slate-800">
                <div className="text-xs font-semibold text-secondary dark:text-white truncate">
                  {displayName}
                </div>
                <div className="text-[11px] text-secondary-hint truncate">
                  {String(user?.roleName || "Administrator")}
                </div>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40"
              >
                <FontAwesomeIcon icon={faRightFromBracket} />
                <span>Sign Out</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
