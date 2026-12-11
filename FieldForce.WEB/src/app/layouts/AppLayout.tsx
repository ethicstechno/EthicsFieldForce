import { Suspense, useEffect, useState } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import Sidebar from "../../modules/dashboard/components/Sidebar";
import Header from "../../modules/dashboard/components/Header";
import MobileBottomNav from "../../modules/dashboard/components/MobileBottomNav";
import { useBackgroundGpsSync } from "../../common/hooks/useBackgroundGpsSync";
import { useMenu } from "../../menucontext";
import { findFirstPermittedRoute, isRoutePermitted } from "../../common/utils/menuRouteMap";

export default function AppLayout() {
  useBackgroundGpsSync();
  const location = useLocation();
  const navigate = useNavigate();
  const { menuItems, menusLoaded } = useMenu();
  const [collapsed, setCollapsed] = useState(() => {
    if (typeof window !== "undefined") {
      return window.innerWidth <= 1280;
    }
    return false;
  });
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth <= 1280) setCollapsed(true);
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  return (
    <div
      className="flex h-full min-h-full overflow-hidden w-full bg-page dark:bg-[#060a12]"
    >
      <Sidebar
        collapsed={collapsed}
        onToggle={() => setCollapsed((prev) => !prev)}
        mobileOpen={mobileOpen}
        onMobileClose={() => setMobileOpen(false)}
      />

      <div className="flex-1 flex flex-col overflow-hidden min-w-0">
        <Header onMobileMenuToggle={() => setMobileOpen(true)} />
        <main className="flex-1 overflow-y-auto scroll-smooth p-2 pb-24 lg:pb-2">
          <Suspense
            fallback={
              <div className="flex items-center justify-center h-full min-h-[60vh]">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
              </div>
            }
          >
            <div key={location.pathname} className="animate-page-enter">
              {!menusLoaded ? (
                <div className="flex items-center justify-center h-full min-h-[60vh]">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
                </div>
              ) : isRoutePermitted(menuItems, location.pathname, location.search) ? (
                <Outlet />
              ) : (
                <div className="flex flex-col items-center justify-center min-h-[60vh] p-6 text-center">
                  <div className="bg-white dark:bg-slate-900 border border-line dark:border-slate-800 rounded-2xl p-6 max-w-md shadow-sm space-y-3">
                    <h2 className="text-base font-bold text-slate-900 dark:text-white">
                      Access Denied
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      You do not have permission to view this page for your current role.
                    </p>
                    <button
                      type="button"
                      onClick={() => navigate(findFirstPermittedRoute(menuItems), { replace: true })}
                      className="px-4 py-2 rounded-lg bg-primary hover:bg-primary-hover text-white text-xs font-semibold transition"
                    >
                      Go to Allowed Page
                    </button>
                  </div>
                </div>
              )}
            </div>
          </Suspense>
        </main>
        <MobileBottomNav />
      </div>
    </div>
  );
}
