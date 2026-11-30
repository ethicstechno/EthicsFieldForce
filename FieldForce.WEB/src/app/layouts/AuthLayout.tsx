import { Suspense } from "react";
import { Outlet } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSun, faMoon } from "@fortawesome/free-solid-svg-icons";
import { useTheme } from "../../contexts/ThemeContext";

export default function AuthLayout() {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";

  return (
    <div className="w-full min-h-[100dvh] h-[100dvh] sm:h-screen sm:max-h-screen overflow-y-auto sm:overflow-hidden flex items-stretch sm:items-center justify-center font-sans p-0 sm:p-4 lg:p-6 bg-white dark:bg-slate-950 sm:bg-gradient-to-br sm:from-[#e4f1fd] sm:via-[#ebf5fe] sm:to-[#d8ecfd] sm:dark:from-[#060a12] sm:dark:via-[#0b1324] sm:dark:to-[#050810] transition-colors duration-300 relative">
      <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50">
        <button
          type="button"
          onClick={toggleTheme}
          className="flex items-center justify-center gap-2 px-3.5 py-2 rounded-pill bg-white/85 dark:bg-slate-900/85 backdrop-blur-md border border-line dark:border-slate-700 shadow-md hover:scale-[1.02] transition text-slate-700 dark:text-slate-200"
          title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
        >
          <FontAwesomeIcon
            icon={isDark ? faSun : faMoon}
            className={isDark ? "text-amber-400" : "text-primary"}
          />
          <span className="hidden sm:inline text-xs font-semibold">
            {isDark ? "Light" : "Dark"}
          </span>
        </button>
      </div>

      <div className="relative z-10 w-full h-full flex items-stretch sm:items-center justify-center">
        <Suspense
          fallback={
            <div className="flex items-center justify-center h-screen w-full">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
            </div>
          }
        >
          <Outlet />
        </Suspense>
      </div>
    </div>
  );
}
