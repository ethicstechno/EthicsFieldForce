import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faChartPie,
  faEllipsis,
  faHouse,
  faMagnifyingGlass,
  faXmark,
} from "@fortawesome/free-solid-svg-icons";
import { useMenu } from "../../../menucontext";
import { useAuth } from "../../../common/hooks/useAuth";
import { userRolesGetById } from "../../users/roles/services/UserRolesService";
import type { WebMenuItem } from "../../../api/services/menuService";
import { resolveMenuPath } from "../../../common/utils/menuRouteMap";
import {
  MenuIcon,
  filterMenuTree,
  getMenuIconStyle,
} from "../../../common/utils/menuIconUtils";

interface LeafRouteItem {
  item: WebMenuItem;
  path: string;
}

function collectLeafItems(items: WebMenuItem[]): LeafRouteItem[] {
  const result: LeafRouteItem[] = [];
  const seen = new Set<string>();

  const walk = (nodes: WebMenuItem[]) => {
    for (const node of nodes) {
      if (node.children && node.children.length > 0) {
        walk(node.children);
      } else {
        const path = resolveMenuPath(node);
        if (path && !seen.has(path)) {
          seen.add(path);
          result.push({ item: node, path });
        }
      }
    }
  };

  walk(items);
  return result;
}

function parseFavIds(raw: string | null | undefined): number[] {
  return String(raw ?? "")
    .split(",")
    .map((s) => Number(s.trim()))
    .filter((n) => n > 0)
    .slice(0, 2);
}

export default function MobileBottomNav() {
  const { menuItems } = useMenu();
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const userRoleId = Number(
    (user as Record<string, unknown> | null)?.userRoleId ??
    (user as Record<string, unknown> | null)?.roleId ??
    0
  );

  const [moreOpen, setMoreOpen] = useState(false);
  const [reportsOpen, setReportsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [favIds, setFavIds] = useState<number[]>(() => {
    if (!userRoleId || typeof localStorage === "undefined") return [];
    return parseFavIds(localStorage.getItem(`ff_role_fav_menus_${userRoleId}`));
  });

  useEffect(() => {
    if (!userRoleId) {
      setFavIds([]);
      return;
    }
    try {
      const cached = localStorage.getItem(`ff_role_fav_menus_${userRoleId}`);
      if (cached !== null) setFavIds(parseFavIds(cached));
    } catch {
      // ignore storage errors
    }

    let cancelled = false;
    userRolesGetById(userRoleId)
      .then((res) => {
        if (cancelled) return;
        const data = (
          res && typeof res === "object" && "data" in res
            ? (res as { data?: Record<string, unknown> }).data
            : res
        ) as Record<string, unknown> | undefined;
        if (data && "mobileFavoriteMenuIds" in data) {
          const favStr = String(data.mobileFavoriteMenuIds ?? "");
          setFavIds(parseFavIds(favStr));
          try {
            localStorage.setItem(`ff_role_fav_menus_${userRoleId}`, favStr);
          } catch {
            // ignore
          }
        }
      })
      .catch(() => { });

    const onUpdated = (ev: Event) => {
      const detail = (ev as CustomEvent<{ roleId?: number; ids?: string }>).detail;
      if (detail && Number(detail.roleId) === userRoleId) {
        setFavIds(parseFavIds(detail.ids));
      }
    };
    window.addEventListener("ff_favorite_menus_updated", onUpdated);
    return () => {
      cancelled = true;
      window.removeEventListener("ff_favorite_menus_updated", onUpdated);
    };
  }, [userRoleId]);

  const leafItems = useMemo(() => collectLeafItems(menuItems), [menuItems]);

  const reportsGroup = useMemo(
    () =>
      menuItems.find(
        (m) => Number(m.formId) === 215 || m.menuText.trim().toLowerCase() === "reports"
      ) ?? null,
    [menuItems]
  );

  // Pick 2 left quick-access items around the center Home button (Role Favorites -> Attendance/Trip fallback)
  const { leftTabs } = useMemo(() => {
    const nonDashboard = leafItems.filter(
      (entry) => !entry.path.startsWith("/dashboard")
    );
    const specs: {
      matcher: (p: string, t: string) => boolean;
      fallback: LeafRouteItem;
    }[] = [
        {
          matcher: (p, t) => p === "/attendance" || t.includes("attendance"),
          fallback: {
            path: "/attendance",
            item: { menuId: -1, menuText: "Attendance", controllerName: "Attendance", actionName: "Index", menuIcon: "" } as unknown as WebMenuItem,
          },
        },
        {
          matcher: (p, t) => p === "/trips" || t.includes("trip"),
          fallback: {
            path: "/trips",
            item: { menuId: -2, menuText: "Trip", controllerName: "Trip", actionName: "Index", menuIcon: "" } as unknown as WebMenuItem,
          },
        },
        {
          matcher: (p, t) =>
            p === "/reports" ||
            ((t.includes("report") || p.includes("report")) &&
              !p.includes("map-route") &&
              !p.includes("live-location")),
          fallback: {
            path: "/reports",
            item: { menuId: -3, menuText: "Report", controllerName: "Reports", actionName: "Index", menuIcon: "" } as unknown as WebMenuItem,
          },
        },
      ];

    const pickedLeft: LeafRouteItem[] = [];
    const usedPaths = new Set<string>();

    // First fill left tabs with Role-wise Mobile Favorites (up to 2)
    for (const fId of favIds) {
      if (pickedLeft.length >= 2) break;
      const favMatch = leafItems.find(
        (entry) => Number(entry.item.formId) === fId && !usedPaths.has(entry.path)
      );
      if (favMatch) {
        pickedLeft.push(favMatch);
        usedPaths.add(favMatch.path);
      }
    }

    // Fill any remaining left slots with default Attendance / Trip fallbacks
    for (const spec of specs.slice(0, 2)) {
      if (pickedLeft.length >= 2) break;
      const match = nonDashboard.find(
        (entry) =>
          !usedPaths.has(entry.path) &&
          spec.matcher(entry.path.toLowerCase(), entry.item.menuText.toLowerCase())
      );
      const chosen = match ?? spec.fallback;
      if (!usedPaths.has(chosen.path)) {
        pickedLeft.push(chosen);
        usedPaths.add(chosen.path);
      }
    }

    return {
      leftTabs: pickedLeft.slice(0, 2),
    };
  }, [leafItems, favIds]);

  const sheetOpen = moreOpen || reportsOpen;

  const filteredMenuGroups = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const source = reportsOpen ? (reportsGroup ? [reportsGroup] : []) : menuItems;
    return filterMenuTree(source, q);
  }, [menuItems, reportsGroup, reportsOpen, searchQuery]);

  const handleNavigate = (path: string) => {
    setMoreOpen(false);
    setReportsOpen(false);
    setSearchQuery("");
    navigate(path);
  };

  const isDashboardActive =
    !sheetOpen &&
    (location.pathname === "/" || location.pathname.startsWith("/dashboard"));

  const renderBottomTab = (entry: LeafRouteItem) => {
    const active = !sheetOpen && location.pathname === entry.path;
    const { icon } = getMenuIconStyle(entry.item.menuText);
    return (
      <button
        key={entry.path}
        type="button"
        onClick={() => handleNavigate(entry.path)}
        className={`flex-1 min-w-0 flex flex-col items-center justify-center gap-0.5 py-1 px-1 rounded-xl transition ${active ? "text-white" : "text-blue-100/85 hover:text-white"
          }`}
      >
        <div
          className={`w-7 h-7 rounded-lg flex items-center justify-center transition ${active ? "bg-white/20" : ""
            }`}
        >
          <MenuIcon
            item={entry.item}
            icon={icon}
            color="text-white"
            faClassName="text-sm"
            imgClassName="w-4 h-4 brightness-0 invert"
          />
        </div>
        <span className="text-[10px] font-medium leading-[1.15] line-clamp-2 text-center break-words max-w-[72px]">
          {entry.item.menuText}
        </span>
      </button>
    );
  };

  return (
    <div className="lg:hidden">
      {/* "More" / "Reports" Full-Screen Sheet Overlay */}
      {sheetOpen && (
        <div className="fixed inset-x-0 top-14 bottom-0 z-30 bg-slate-100/95 dark:bg-[#060a12]/95 backdrop-blur-sm overflow-y-auto px-3 pt-3 pb-24 animate-slide-up-sheet">
          <div className="max-w-3xl mx-auto space-y-2">
            {/* Search Menus / Reports Input */}
            <div className="sticky top-0 z-10 pb-1">
              <div className="relative">
                <FontAwesomeIcon
                  icon={faMagnifyingGlass}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs"
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={reportsOpen ? "Search reports..." : "Search menus..."}
                  className="w-full pl-9 pr-9 py-2 rounded-full border border-line dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-secondary dark:text-white placeholder:text-secondary-hint shadow-xs focus:outline-none focus:ring-2 focus:ring-primary/25"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    aria-label="Clear search"
                  >
                    <FontAwesomeIcon icon={faXmark} className="text-xs" />
                  </button>
                )}
              </div>
            </div>

            {filteredMenuGroups.length === 0 ? (
              <div className="bg-white dark:bg-slate-900 rounded-2xl border border-line dark:border-slate-800 p-8 text-center text-xs text-secondary-hint">
                {reportsOpen ? "No matching reports found." : "No matching menus found."}
              </div>
            ) : (
              filteredMenuGroups.map((group) => {
                const { icon: groupIcon, color: groupColor } = getMenuIconStyle(group.menuText);
                const children =
                  group.children && group.children.length > 0 ? group.children : [group];

                return (
                  <div
                    key={`${group.formId}-${group.menuText}`}
                    className={`rounded-2xl p-2 shadow-xs space-y-1 border ${reportsOpen
                      ? "bg-sky-50/80 dark:bg-slate-900 border-sky-100 dark:border-slate-800"
                      : "bg-white/90 dark:bg-slate-900 border-line/80 dark:border-slate-800"
                      }`}
                  >
                    <div className="flex items-center gap-2 px-1">
                      <div className="w-7 h-7 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center shrink-0">
                        <MenuIcon
                          item={group}
                          icon={groupIcon}
                          color={groupColor}
                          faClassName="text-xs"
                          imgClassName="w-4 h-4"
                        />
                      </div>
                      <h3 className="text-xs font-bold text-secondary dark:text-white">
                        {group.menuText}
                      </h3>
                    </div>

                    <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-6 gap-2">
                      {children.map((child) => {
                        const childPath = resolveMenuPath(child);
                        const { icon: childIcon, color: childColor } = getMenuIconStyle(
                          child.menuText
                        );
                        const isActive = location.pathname === childPath;

                        return (
                          <button
                            key={`${child.formId}-${child.menuText}`}
                            type="button"
                            onClick={() => handleNavigate(childPath)}
                            className={`rounded-xl border p-2.5 flex flex-col items-center justify-center gap-1.5 text-center transition ${isActive
                              ? "bg-primary/5 border-primary/50 text-primary dark:bg-sky-950/40 dark:text-sky-300"
                              : "bg-white dark:bg-slate-800/80 border-line/70 dark:border-slate-700/80 text-secondary dark:text-slate-200 hover:border-primary/40 hover:shadow-xs"
                              }`}
                          >
                            <div className="w-8 h-8 flex items-center justify-center">
                              <MenuIcon
                                item={child}
                                icon={childIcon}
                                color={childColor}
                                faClassName="text-xl"
                                imgClassName="w-7 h-7"
                              />
                            </div>
                            <span className="text-[11px] font-medium leading-tight line-clamp-2">
                              {child.menuText}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* Docked Mobile / Tablet Bottom Navigation Bar */}
      <nav
        aria-label="Mobile Navigation"
        className="fixed bottom-2 left-2 right-2 z-40 min-h-[68px] py-1 rounded-[28px] bg-[#004c9e] dark:bg-slate-900 border border-[#004c9e] dark:border-slate-700 shadow-xl flex items-center justify-around px-2"
      >
        {/* Left 2 Quick Items */}
        {leftTabs.map(renderBottomTab)}

        {/* Center Floating Home Button */}
        <div className="flex-none px-1.5 flex items-center justify-center">
          <button
            type="button"
            onClick={() => handleNavigate("/dashboard")}
            aria-label="Dashboard Home"
            className={`-mt-7 w-14 h-14 rounded-full border-4 border-[#004c9e] dark:border-slate-700 shadow-lg flex items-center justify-center transition ${isDashboardActive
              ? "bg-white text-[#004c9e] scale-105"
              : "bg-white text-[#004c9e] hover:scale-105"
              }`}
          >
            <FontAwesomeIcon icon={faHouse} className="text-xl" />
          </button>
        </div>

        {/* Reports Button (FormId = 215 Group) */}
        <button
          type="button"
          onClick={() => {
            setMoreOpen(false);
            setSearchQuery("");
            setReportsOpen((prev) => !prev);
          }}
          className={`flex-1 min-w-0 flex flex-col items-center justify-center gap-0.5 py-1 px-1 rounded-xl transition ${reportsOpen || (!moreOpen && location.pathname.startsWith("/report"))
            ? "text-white"
            : "text-blue-100/85 hover:text-white"
            }`}
        >
          <div
            className={`w-7 h-7 rounded-lg flex items-center justify-center transition ${reportsOpen || (!moreOpen && location.pathname.startsWith("/report"))
              ? "bg-white/20"
              : ""
              }`}
          >
            <FontAwesomeIcon
              icon={reportsOpen ? faXmark : faChartPie}
              className="text-base"
            />
          </div>
          <span className="text-[10px] font-semibold leading-tight">
            {reportsOpen ? "Close" : "Reports"}
          </span>
        </button>

        {/* More ("All Menus") Button */}
        <button
          type="button"
          onClick={() => {
            setReportsOpen(false);
            setSearchQuery("");
            setMoreOpen((prev) => !prev);
          }}
          className={`flex-1 min-w-0 flex flex-col items-center justify-center gap-0.5 py-1 px-1 rounded-xl transition ${moreOpen ? "text-white" : "text-blue-100/85 hover:text-white"
            }`}
        >
          <div
            className={`w-7 h-7 rounded-lg flex items-center justify-center transition ${moreOpen ? "bg-white/20" : ""
              }`}
          >
            <FontAwesomeIcon icon={moreOpen ? faXmark : faEllipsis} className="text-base" />
          </div>
          <span className="text-[10px] font-semibold leading-tight">
            {moreOpen ? "Close" : "More"}
          </span>
        </button>
      </nav>
    </div>
  );
}
