import { useEffect, useMemo, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faAnglesLeft,
  faAnglesRight,
  faBoxOpen,
  faBuilding,
  faBullseye,
  faCalendarCheck,
  faCalendarMinus,
  faCar,
  faChartPie,
  faChevronRight,
  faFileInvoiceDollar,
  faGear,
  faGlobe,
  faIdBadge,
  faLayerGroup,
  faLocationDot,
  faMagnifyingGlass,
  faMapLocationDot,
  faPhotoFilm,
  faReceipt,
  faRoute,
  faShieldHalved,
  faShoppingCart,
  faStore,
  faTableCellsLarge,
  faUserShield,
  faUsers,
  faWrench,
  faXmark,
  type IconDefinition,
} from "@fortawesome/free-solid-svg-icons";
import { useMenu } from "../../../menucontext";
import type { WebMenuItem } from "../../../api/services/menuService";
import { resolveMenuPath } from "../../../common/utils/menuRouteMap";

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
  mobileOpen: boolean;
  onMobileClose: () => void;
}

function getMenuIconStyle(label: string): { icon: IconDefinition; color: string } {
  const t = (label || "").toLowerCase();
  if (t.includes("dashboard")) return { icon: faTableCellsLarge, color: "text-sky-600" };
  if (t.includes("master") && !t.includes("party")) return { icon: faLayerGroup, color: "text-purple-600" };
  if (t.includes("country")) return { icon: faGlobe, color: "text-blue-600" };
  if (t.includes("state") || t.includes("city") || t.includes("zone")) return { icon: faMapLocationDot, color: "text-teal-600" };
  if (t.includes("department")) return { icon: faBuilding, color: "text-indigo-600" };
  if (t.includes("designation") || t.includes("grade")) return { icon: faIdBadge, color: "text-purple-600" };
  if (t.includes("vehicle")) return { icon: faCar, color: "text-orange-500" };
  if (t.includes("control")) return { icon: faWrench, color: "text-amber-600" };
  if (t.includes("product")) return { icon: faBoxOpen, color: "text-amber-600" };
  if (t.includes("media") || t.includes("gallery")) return { icon: faPhotoFilm, color: "text-pink-600" };
  if (t.includes("expense")) return { icon: faReceipt, color: "text-emerald-600" };
  if (t.includes("transaction") || t.includes("order") || t.includes("sales")) return { icon: faShoppingCart, color: "text-blue-600" };
  if (t.includes("quotation")) return { icon: faFileInvoiceDollar, color: "text-teal-600" };
  if (t.includes("inquiry") || t.includes("lead")) return { icon: faBullseye, color: "text-cyan-600" };
  if (t.includes("party") || t.includes("dealer")) return { icon: faStore, color: "text-violet-600" };
  if (t.includes("visit")) return { icon: faLocationDot, color: "text-rose-500" };
  if (t.includes("attendance")) return { icon: faCalendarCheck, color: "text-green-600" };
  if (t.includes("trip") || t.includes("tour") || t.includes("route")) return { icon: faRoute, color: "text-orange-500" };
  if (t.includes("leave")) return { icon: faCalendarMinus, color: "text-amber-600" };
  if (t.includes("authorization") || t.includes("approval")) return { icon: faShieldHalved, color: "text-emerald-600" };
  if (t.includes("role")) return { icon: faUserShield, color: "text-indigo-600" };
  if (t.includes("user")) return { icon: faUsers, color: "text-blue-600" };
  if (t.includes("report") || t.includes("location")) return { icon: faChartPie, color: "text-amber-500" };
  if (t.includes("setting")) return { icon: faGear, color: "text-slate-600" };
  return { icon: faLayerGroup, color: "text-[#004c9e]" };
}

function filterMenuTree(items: WebMenuItem[], query: string): WebMenuItem[] {
  if (!query) return items;
  return items
    .map((item) => {
      const selfMatches = item.menuText.toLowerCase().includes(query);
      const filteredChildren = filterMenuTree(item.children || [], query);
      if (selfMatches || filteredChildren.length > 0) {
        return {
          ...item,
          children: selfMatches ? item.children || [] : filteredChildren,
        };
      }
      return null;
    })
    .filter((x): x is WebMenuItem => x !== null);
}

function hasActiveDescendant(item: WebMenuItem, currentPath: string): boolean {
  if (!item.children || item.children.length === 0) {
    return resolveMenuPath(item).split("?")[0].toLowerCase() === currentPath.toLowerCase();
  }
  return item.children.some((c) => hasActiveDescendant(c, currentPath));
}

export default function Sidebar({
  collapsed,
  onToggle,
  mobileOpen,
  onMobileClose,
}: SidebarProps) {
  const { menuItems } = useMenu();
  const location = useLocation();
  const [openGroupId, setOpenGroupId] = useState<number | null>(() => {
    const active = menuItems.find(
      (item) => (item.children?.length ?? 0) > 0 && hasActiveDescendant(item, location.pathname)
    );
    return active ? active.formId : null;
  });
  const [sidebarSearch, setSidebarSearch] = useState("");

  useEffect(() => {
    const active = menuItems.find(
      (item) => (item.children?.length ?? 0) > 0 && hasActiveDescendant(item, location.pathname)
    );
    if (active) {
      setOpenGroupId(active.formId);
    }
  }, [location.pathname, menuItems]);

  const filteredMenus = useMemo(
    () => filterMenuTree(menuItems, sidebarSearch.trim().toLowerCase()),
    [menuItems, sidebarSearch]
  );

  const toggleGroup = (formId: number) => {
    setOpenGroupId((prev) => (prev === formId ? null : formId));
  };

  const renderNodes = (items: WebMenuItem[], depth = 0, isMobile = false) =>
    items.map((item) => {
      const hasChildren = (item.children?.length ?? 0) > 0;
      const isGroupActive = hasChildren && hasActiveDescendant(item, location.pathname);
      const isExpanded = sidebarSearch.trim()
        ? true
        : depth === 0
        ? openGroupId === item.formId
        : isGroupActive;
      const { icon, color } = getMenuIconStyle(item.menuText);

      if (collapsed && !isMobile) {
        const targetPath = hasChildren
          ? resolveMenuPath(item.children[0])
          : resolveMenuPath(item);
        return (
          <NavLink
            key={item.formId}
            to={targetPath}
            title={item.menuText}
            className="flex flex-col items-center gap-1 py-1.5 group"
          >
            {({ isActive }) => {
              const active = isActive || isGroupActive;
              return (
                <>
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                      active
                        ? "bg-white dark:bg-slate-800 border-2 border-[#004c9e] shadow-sm"
                        : "bg-slate-100/90 dark:bg-slate-800/80 group-hover:bg-slate-200/70 dark:group-hover:bg-slate-700"
                    }`}
                  >
                    <FontAwesomeIcon icon={icon} className={`text-sm ${color}`} />
                  </div>
                  <span
                    className={`text-[10px] leading-tight text-center max-w-[64px] break-words ${
                      active
                        ? "font-bold text-secondary dark:text-white"
                        : "font-medium text-secondary-sub dark:text-slate-400"
                    }`}
                  >
                    {item.menuText}
                  </span>
                </>
              );
            }}
          </NavLink>
        );
      }

      if (!hasChildren) {
        return (
          <NavLink
            key={item.formId}
            to={resolveMenuPath(item)}
            onClick={() => isMobile && onMobileClose()}
            className={({ isActive }) =>
              `flex items-center gap-2.5 px-3 py-2 rounded-full text-[13px] transition-all ${
                isActive
                  ? depth === 0
                    ? "bg-[#004c9e] text-white font-semibold shadow-sm"
                    : "bg-slate-100/90 dark:bg-slate-800 text-secondary dark:text-white font-bold rounded-xl"
                  : "text-secondary-body dark:text-slate-300 hover:bg-slate-100/70 dark:hover:bg-slate-800/60 rounded-xl"
              }`
            }
          >
            {({ isActive }) => (
              <>
                {isActive && depth === 0 ? (
                  <span className="w-6 h-6 rounded-full bg-white flex items-center justify-center shrink-0">
                    <FontAwesomeIcon icon={icon} className={`text-xs ${color}`} />
                  </span>
                ) : (
                  <FontAwesomeIcon icon={icon} className={`text-xs w-4 text-center shrink-0 ${color}`} />
                )}
                <span className="truncate">{item.menuText}</span>
              </>
            )}
          </NavLink>
        );
      }

      const isActivePill = (isGroupActive || isExpanded) && depth === 0;

      return (
        <div key={item.formId} className="pt-0.5">
          <button
            type="button"
            onClick={() => toggleGroup(item.formId)}
            className={`w-full flex items-center justify-between px-2.5 py-1.5 text-[13px] transition-all ${
              isActivePill
                ? "bg-[#004c9e] text-white rounded-full font-semibold shadow-sm"
                : isGroupActive || isExpanded
                  ? "bg-slate-100 dark:bg-slate-800 text-secondary dark:text-white rounded-xl font-semibold"
                  : "text-secondary-body dark:text-slate-200 hover:bg-slate-100/70 dark:hover:bg-slate-800/70 rounded-xl font-medium"
            }`}
          >
            <span className="flex items-center gap-2.5 truncate">
              {isActivePill ? (
                <span className="w-7 h-7 rounded-full bg-white flex items-center justify-center shrink-0 shadow-xs">
                  <FontAwesomeIcon icon={icon} className={`text-xs ${color}`} />
                </span>
              ) : (
                <FontAwesomeIcon icon={icon} className={`text-sm w-5 text-center shrink-0 ${color}`} />
              )}
              <span className="truncate">{item.menuText}</span>
            </span>
            <FontAwesomeIcon
              icon={faChevronRight}
              className={`text-[10px] shrink-0 mr-1 transition-transform duration-200 ${
                isExpanded ? "rotate-90" : ""
              } ${isActivePill ? "text-white/90" : "text-slate-400"}`}
            />
          </button>

          <div
            className={`grid transition-[grid-template-rows,opacity] duration-200 ease-in-out ${
              isExpanded ? "grid-rows-[1fr] opacity-100 mt-1" : "grid-rows-[0fr] opacity-0"
            }`}
          >
            <div className="overflow-hidden">
              <div className="space-y-0.5 pl-4">
                {renderNodes(item.children, depth + 1, isMobile)}
              </div>
            </div>
          </div>
        </div>
      );
    });

  const SidebarBody = ({ isMobile = false }: { isMobile?: boolean }) => (
    <div className="relative h-full flex flex-col bg-white dark:bg-slate-900 border-r border-line dark:border-slate-800">
      <div className="h-14 px-4 flex items-center justify-between border-b border-line dark:border-slate-800 shrink-0">
        {collapsed && !isMobile ? (
          <div className="w-9 h-9 mx-auto rounded-xl bg-[#004c9e] text-white flex items-center justify-center font-bold text-xs shadow-sm">
            FF
          </div>
        ) : (
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-[#004c9e] text-white flex items-center justify-center font-bold text-xs shadow-sm shrink-0">
              FF
            </div>
            <div className="truncate">
              <div className="text-sm font-bold text-[#004c9e] dark:text-sky-400 leading-tight truncate">
                FieldForceConnect
              </div>
              <div className="text-[10px] text-secondary-hint leading-tight">
                Trusted Field Suite
              </div>
            </div>
          </div>
        )}

        {isMobile ? (
          <button
            type="button"
            onClick={onMobileClose}
            className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <FontAwesomeIcon icon={faXmark} />
          </button>
        ) : (
          <button
            type="button"
            onClick={onToggle}
            className={`${
              collapsed
                ? "absolute -right-3.5 top-3.5 z-20 w-7 h-7 rounded-full bg-white dark:bg-slate-800 border border-line dark:border-slate-700 shadow-sm flex items-center justify-center"
                : "p-1.5 rounded-lg"
            } text-slate-500 hover:text-primary hover:bg-slate-100 dark:hover:bg-slate-800 transition`}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            <FontAwesomeIcon icon={collapsed ? faAnglesRight : faAnglesLeft} className="text-xs" />
          </button>
        )}
      </div>

      {(!collapsed || isMobile) && (
        <div className="p-3 shrink-0">
          <div className="relative">
            <FontAwesomeIcon
              icon={faMagnifyingGlass}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-secondary-hint text-xs"
            />
            <input
              type="text"
              value={sidebarSearch}
              onChange={(e) => setSidebarSearch(e.target.value)}
              placeholder="Search menu..."
              className="w-full h-8 pl-8 pr-3 bg-slate-100/70 dark:bg-slate-800/80 border border-slate-200/70 dark:border-slate-700/60 rounded-xl text-[12px] font-medium outline-none focus:border-primary focus:bg-white dark:focus:bg-slate-800 focus:ring-2 focus:ring-primary/10 transition-all text-slate-800 dark:text-slate-100 placeholder:text-gray-400 dark:placeholder:text-slate-500"
            />
          </div>
        </div>
      )}

      <nav className="flex-1 px-2.5 pb-2 space-y-1 overflow-y-auto">
        {renderNodes(filteredMenus, 0, isMobile)}
      </nav>

      <div className="px-2 py-2 border-t border-line dark:border-slate-800 text-[10px] text-secondary-hint text-center">
        v1.0.0
      </div>
    </div>
  );

  return (
    <>
      <aside
        className={`hidden lg:block shrink-0 transition-all duration-200 ${
          collapsed ? "w-[72px]" : "w-[250px]"
        }`}
      >
        <SidebarBody />
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-slate-950/50" onClick={onMobileClose} />
          <aside className="relative z-10 w-[260px] h-full">
            <SidebarBody isMobile />
          </aside>
        </div>
      )}
    </>
  );
}
