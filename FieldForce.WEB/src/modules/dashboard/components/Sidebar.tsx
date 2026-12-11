import { useEffect, useMemo, useRef, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import ethicsLogo from "../../../assets/ethics-logo.png";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faAnglesLeft,
  faAnglesRight,
  faChevronRight,
  faMagnifyingGlass,
  faXmark,
} from "@fortawesome/free-solid-svg-icons";
import { useMenu } from "../../../menucontext";
import type { WebMenuItem } from "../../../api/services/menuService";
import { resolveMenuPath } from "../../../common/utils/menuRouteMap";
import {
  MenuIcon,
  filterMenuTree,
  getMenuIconStyle,
} from "../../../common/utils/menuIconUtils";

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
  mobileOpen: boolean;
  onMobileClose: () => void;
}

function isLeafActive(item: WebMenuItem, currentPath: string, currentSearch: string): boolean {
  const resolved = resolveMenuPath(item);
  const [resolvedPath, resolvedQs = ""] = resolved.split("?");
  if (resolvedPath.toLowerCase() !== currentPath.toLowerCase()) return false;

  const targetParams = new URLSearchParams(currentSearch);
  const itemParams = new URLSearchParams(resolvedQs);
  const targetF = targetParams.get("f") || targetParams.get("formId");
  const itemF = itemParams.get("f") || itemParams.get("formId");
  if (targetF && itemF) return targetF === itemF;
  return true;
}

function hasActiveDescendant(item: WebMenuItem, currentPath: string, currentSearch: string): boolean {
  if (!item.children || item.children.length === 0) {
    return isLeafActive(item, currentPath, currentSearch);
  }
  return item.children.some((c) => hasActiveDescendant(c, currentPath, currentSearch));
}

function flattenLeaves(items: WebMenuItem[]): WebMenuItem[] {
  const result: WebMenuItem[] = [];
  for (const item of items) {
    if (item.children && item.children.length > 0) {
      result.push(...flattenLeaves(item.children));
    } else {
      result.push(item);
    }
  }
  return result;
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
      (item) => (item.children?.length ?? 0) > 0 && hasActiveDescendant(item, location.pathname, location.search)
    );
    return active ? active.formId : null;
  });
  const [sidebarSearch, setSidebarSearch] = useState("");
  const [hoveredGroup, setHoveredGroup] = useState<{ item: WebMenuItem; top: number; left: number } | null>(null);
  const [submenuSearch, setSubmenuSearch] = useState("");
  const hoverCloseTimer = useRef<number | null>(null);

  const clearHoverTimer = () => {
    if (hoverCloseTimer.current !== null) {
      window.clearTimeout(hoverCloseTimer.current);
      hoverCloseTimer.current = null;
    }
  };

  const scheduleHoverClose = () => {
    clearHoverTimer();
    hoverCloseTimer.current = window.setTimeout(() => {
      setHoveredGroup(null);
      setSubmenuSearch("");
    }, 150);
  };

  useEffect(() => {
    setHoveredGroup(null);
    setSubmenuSearch("");
  }, [collapsed, location.pathname, location.search]);

  useEffect(() => () => clearHoverTimer(), []);

  useEffect(() => {
    const active = menuItems.find(
      (item) => (item.children?.length ?? 0) > 0 && hasActiveDescendant(item, location.pathname, location.search)
    );
    if (active) {
      setOpenGroupId(active.formId);
    } else if (location.pathname.toLowerCase() === "/dashboard") {
      const dash = menuItems.find((item) => item.menuText.trim().toLowerCase() === "dashboard");
      setOpenGroupId(dash ? dash.formId : null);
    } else {
      setOpenGroupId(null);
    }
  }, [location.pathname, location.search, menuItems]);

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
      const isGroupActive = hasChildren && hasActiveDescendant(item, location.pathname, location.search);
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
        const isHovered = hoveredGroup?.item.formId === item.formId;
        return (
          <div
            key={item.formId}
            onMouseEnter={(e) => {
              clearHoverTimer();
              if (hasChildren) {
                const rect = e.currentTarget.getBoundingClientRect();
                const maxTop = Math.max(12, window.innerHeight - 520);
                setHoveredGroup({
                  item,
                  top: Math.max(12, Math.min(rect.top, maxTop)),
                  left: rect.right + 8,
                });
                if (!isHovered) setSubmenuSearch("");
              } else {
                setHoveredGroup(null);
              }
            }}
            onMouseLeave={() => {
              if (hasChildren) scheduleHoverClose();
            }}
          >
            <NavLink
              to={targetPath}
              title={hasChildren ? undefined : item.menuText}
              className="flex flex-col items-center gap-1 py-1.5 group"
            >
              {({ isActive }) => {
                const active = isActive || isGroupActive || isHovered;
                return (
                  <>
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                        active
                          ? "bg-white dark:bg-slate-800 border-2 border-[#004c9e] shadow-sm"
                          : "bg-slate-100/90 dark:bg-slate-800/80 group-hover:bg-slate-200/70 dark:group-hover:bg-slate-700"
                      }`}
                    >
                      <MenuIcon
                        item={item}
                        icon={icon}
                        color={color}
                        faClassName="text-sm"
                        imgClassName="w-5 h-5"
                      />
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
          </div>
        );
      }

      if (!hasChildren) {
        const leafActive = isLeafActive(item, location.pathname, location.search);
        return (
          <NavLink
            key={item.formId}
            to={resolveMenuPath(item)}
            onClick={() => isMobile && onMobileClose()}
            className={() =>
              `flex items-center gap-2.5 px-3 py-2 rounded-full text-[13px] transition-all ${
                leafActive
                  ? depth === 0
                    ? "bg-[#004c9e] text-white font-semibold shadow-sm"
                    : "bg-slate-100/90 dark:bg-slate-800 text-secondary dark:text-white font-bold rounded-xl"
                  : "text-secondary-body dark:text-slate-300 hover:bg-slate-100/70 dark:hover:bg-slate-800/60 rounded-xl"
              }`
            }
          >
            {() => (
              <>
                {leafActive && depth === 0 ? (
                  <span className="w-6 h-6 rounded-full bg-white flex items-center justify-center shrink-0">
                    <MenuIcon
                      item={item}
                      icon={icon}
                      color={color}
                      faClassName="text-xs"
                      imgClassName="w-4 h-4"
                    />
                  </span>
                ) : (
                  <MenuIcon
                    item={item}
                    icon={icon}
                    color={color}
                    faClassName="text-xs w-4 text-center shrink-0"
                    imgClassName="w-4 h-4"
                  />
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
                  <MenuIcon
                    item={item}
                    icon={icon}
                    color={color}
                    faClassName="text-xs"
                    imgClassName="w-4 h-4"
                  />
                </span>
              ) : (
                <MenuIcon
                  item={item}
                  icon={icon}
                  color={color}
                  faClassName="text-sm w-5 text-center shrink-0"
                  imgClassName="w-4 h-4"
                />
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

  const renderSidebarBody = (isMobile = false) => (
    <div className="relative h-full flex flex-col bg-white dark:bg-slate-900 border-r border-line dark:border-slate-800">
      <div className="h-14 px-4 flex items-center justify-between border-b border-line dark:border-slate-800 shrink-0">
        {collapsed && !isMobile ? (
          <div className="w-9 h-9 mx-auto rounded-xl bg-white dark:bg-slate-800 border border-line/60 dark:border-slate-700 flex items-center justify-center overflow-hidden p-1 shadow-xs">
            <img
              src={ethicsLogo}
              alt="Ethics Techno Solutions"
              className="h-7 w-7 object-cover object-left"
            />
          </div>
        ) : (
          <div className="flex items-center min-w-0">
            <img
              src={ethicsLogo}
              alt="Ethics Techno Solutions"
              className="h-9 w-auto max-w-[175px] object-contain dark:bg-white/95 dark:px-2 dark:py-1 dark:rounded-lg"
            />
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

      {collapsed && !isMobile && hoveredGroup && (() => {
        const allLeaves = flattenLeaves(hoveredGroup.item.children ?? []);
        const q = submenuSearch.trim().toLowerCase();
        const visibleLeaves = q
          ? allLeaves.filter((c) => c.menuText.toLowerCase().includes(q))
          : allLeaves;

        return (
          <div
            style={{
              top: hoveredGroup.top,
              left: hoveredGroup.left,
              maxHeight: `calc(100vh - ${hoveredGroup.top + 12}px)`,
            }}
            onMouseEnter={clearHoverTimer}
            onMouseLeave={scheduleHoverClose}
            className="fixed z-50 w-[308px] flex flex-col rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-700/80 shadow-2xl overflow-hidden animate-fade-in"
          >
            <div className="px-3.5 pt-3 pb-2.5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
              <span className="text-[13px] font-semibold text-slate-800 dark:text-slate-100 truncate">
                {hoveredGroup.item.menuText}
              </span>
              <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200/70 dark:border-slate-700 shrink-0">
                {allLeaves.length}
              </span>
            </div>

            <div className="px-3 pt-2.5 pb-2">
              <div className="relative">
                <FontAwesomeIcon
                  icon={faMagnifyingGlass}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs"
                />
                <input
                  type="text"
                  value={submenuSearch}
                  onChange={(e) => setSubmenuSearch(e.target.value)}
                  placeholder="Search submenu..."
                  className="w-full h-8 pl-8 pr-7 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-100 placeholder:text-slate-400 outline-none focus:border-[#004c9e] focus:ring-2 focus:ring-[#004c9e]/15 transition-all"
                />
                {submenuSearch && (
                  <button
                    type="button"
                    onClick={() => setSubmenuSearch("")}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-0.5"
                  >
                    <FontAwesomeIcon icon={faXmark} className="text-[11px]" />
                  </button>
                )}
              </div>
            </div>

            <div className="px-2.5 pb-3 flex-1 min-h-0 overflow-y-auto">
              {visibleLeaves.length === 0 ? (
                <div className="py-6 text-center text-xs text-slate-400">
                  No matching items
                </div>
              ) : (
                <div className="grid grid-cols-3 gap-1.5">
                  {visibleLeaves.map((child) => {
                    const childStyle = getMenuIconStyle(child.menuText);
                    const active = isLeafActive(child, location.pathname, location.search);
                    return (
                      <NavLink
                        key={child.formId}
                        to={resolveMenuPath(child)}
                        onClick={() => {
                          setHoveredGroup(null);
                          setSubmenuSearch("");
                        }}
                        className={`flex flex-col items-center justify-start gap-1.5 p-2 rounded-xl transition-all text-center group/tile ${
                          active
                            ? "bg-blue-50/90 dark:bg-slate-800 ring-1 ring-[#004c9e]/30"
                            : "hover:bg-slate-100/80 dark:hover:bg-slate-800/70"
                        }`}
                      >
                        <div className="w-9 h-9 rounded-xl bg-slate-50 dark:bg-slate-800/90 group-hover/tile:bg-white dark:group-hover/tile:bg-slate-700 flex items-center justify-center shadow-2xs transition-colors">
                          <MenuIcon
                            item={child}
                            icon={childStyle.icon}
                            color={childStyle.color}
                            faClassName="text-base"
                            imgClassName="w-5 h-5"
                          />
                        </div>
                        <span
                          className={`text-[11px] leading-tight line-clamp-2 break-words ${
                            active
                              ? "font-semibold text-[#004c9e] dark:text-blue-400"
                              : "font-medium text-slate-700 dark:text-slate-300"
                          }`}
                        >
                          {child.menuText}
                        </span>
                      </NavLink>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        );
      })()}
    </div>
  );

  return (
    <>
      <aside
        className={`hidden lg:block shrink-0 transition-[width] duration-200 ease-out will-change-[width] ${
          collapsed ? "w-[72px]" : "w-[250px]"
        }`}
      >
        {renderSidebarBody(false)}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-slate-950/50 animate-fade-in" onClick={onMobileClose} />
          <aside className="relative z-10 w-[260px] h-full animate-slide-in-left">
            {renderSidebarBody(true)}
          </aside>
        </div>
      )}
    </>
  );
}
