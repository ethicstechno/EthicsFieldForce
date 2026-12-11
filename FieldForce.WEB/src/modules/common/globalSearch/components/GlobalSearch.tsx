import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowRight,
  faCompass,
  faDatabase,
  faFileLines,
  faMagnifyingGlass,
  faSpinner,
  faXmark,
} from "@fortawesome/free-solid-svg-icons";
import { useMenu } from "../../../../menucontext";
import { resolveMenuPath } from "../../../../common/utils/menuRouteMap";
import type { WebMenuItem } from "../../../../api/services/menuService";
import { useGlobalSearch } from "../hooks/useGlobalSearch";
import type {
  GlobalSearchResult,
  MenuSearchResult,
  SearchFilterTab,
} from "../types/GlobalSearch.types";

function findMenuByFormId(items: WebMenuItem[], formId: number): WebMenuItem | null {
  for (const item of items) {
    if (Number(item.formId) === formId) return item;
    if (item.children?.length) {
      const found = findMenuByFormId(item.children, formId);
      if (found) return found;
    }
  }
  return null;
}

type FlatActionItem =
  | { kind: "page"; item: MenuSearchResult }
  | { kind: "record"; item: GlobalSearchResult };

export default function GlobalSearch() {
  const navigate = useNavigate();
  const { menuItems } = useMenu();
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<SearchFilterTab>("all");
  const [activeIndex, setActiveIndex] = useState(0);

  const { records, pages, quickMenus, loading } = useGlobalSearch(query);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        inputRef.current?.focus();
        setOpen(true);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const showPages = activeTab === "all" || activeTab === "pages";
  const showRecords = activeTab === "all" || activeTab === "records";

  const visiblePages = useMemo(() => (showPages ? pages : []), [showPages, pages]);
  const visibleRecords = useMemo(() => (showRecords ? records : []), [showRecords, records]);

  const groupedRecords = useMemo(() => {
    const map = new Map<string, GlobalSearchResult[]>();
    for (const r of visibleRecords) {
      const key = (r.module || r.pageName || "Records").toUpperCase();
      const list = map.get(key) ?? [];
      list.push(r);
      map.set(key, list);
    }
    return Array.from(map.entries());
  }, [visibleRecords]);

  const flatItems: FlatActionItem[] = useMemo(() => {
    const list: FlatActionItem[] = [];
    visibleRecords.forEach((item) => list.push({ kind: "record", item }));
    visiblePages.forEach((item) => list.push({ kind: "page", item }));
    return list;
  }, [visibleRecords, visiblePages]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query, activeTab]);

  const openPage = (path: string) => {
    setOpen(false);
    navigate(path);
  };

  const openRecord = (rec: GlobalSearchResult) => {
    setOpen(false);
    const matchedMenu = rec.formId ? findMenuByFormId(menuItems, Number(rec.formId)) : null;
    const basePath = matchedMenu
      ? resolveMenuPath(matchedMenu)
      : rec.navigationPath || "/dashboard";
    const sep = basePath.includes("?") ? "&" : "?";
    navigate(`${basePath}${sep}id=${encodeURIComponent(rec.id)}`);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Escape") {
      setOpen(false);
      inputRef.current?.blur();
      return;
    }

    if (query.trim().length < 2) {
      if (e.key === "ArrowDown" && quickMenus.length > 0) {
        e.preventDefault();
        setActiveIndex((prev) => (prev + 1) % quickMenus.length);
      } else if (e.key === "ArrowUp" && quickMenus.length > 0) {
        e.preventDefault();
        setActiveIndex((prev) => (prev - 1 + quickMenus.length) % quickMenus.length);
      } else if (e.key === "Enter" && quickMenus[activeIndex]) {
        e.preventDefault();
        openPage(quickMenus[activeIndex].path);
      }
      return;
    }

    if (e.key === "Tab") {
      e.preventDefault();
      const order: SearchFilterTab[] = ["all", "records", "pages"];
      const next = order[(order.indexOf(activeTab) + 1) % order.length];
      setActiveTab(next);
      return;
    }

    if (flatItems.length === 0) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % flatItems.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((prev) => (prev - 1 + flatItems.length) % flatItems.length);
    } else if (e.key === "Enter") {
      e.preventDefault();
      const target = flatItems[activeIndex];
      if (!target) return;
      if (target.kind === "record") openRecord(target.item);
      else openPage(target.item.path);
    }
  };

  const totalCount = records.length + pages.length;
  const hasQuery = query.trim().length >= 2;

  return (
    <div ref={containerRef} className="relative hidden sm:block w-full max-w-md">
      <div className="relative">
        <FontAwesomeIcon
          icon={loading ? faSpinner : faMagnifyingGlass}
          className={`absolute left-3.5 top-1/2 -translate-y-1/2 text-secondary-hint text-xs ${loading ? "animate-spin text-[#004c9e]" : ""
            }`}
        />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onKeyDown={handleKeyDown}
          placeholder="Search anything (e.g. Department, Visit, Expense, Order)..."
          className="w-full pl-9 pr-8 py-1.5 rounded-pill border border-line dark:border-slate-700 bg-surface-hover dark:bg-slate-800 text-xs text-secondary-input dark:text-slate-100 placeholder:text-secondary-ph auth-input focus:outline-none focus:ring-2 focus:ring-[#004c9e]/25"
        />
        {query && (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              inputRef.current?.focus();
            }}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5"
            aria-label="Clear search"
          >
            <FontAwesomeIcon icon={faXmark} className="text-xs" />
          </button>
        )}
      </div>

      {open && (
        <div className="absolute left-0 right-0 sm:w-[480px] mt-2 bg-white dark:bg-slate-900 border border-line dark:border-slate-800 rounded-2xl shadow-2xl overflow-hidden z-[10050]">
          {!hasQuery ? (
            <>
              <div className="px-4 py-2.5 border-b border-line dark:border-slate-800 flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-200">
                <FontAwesomeIcon icon={faCompass} className="text-[#004c9e]" />
                <span>Quick Navigator &amp; Recents</span>
              </div>

              <div className="p-3">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-1 mb-2">
                  Frequently Used Menus
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {quickMenus.map((m, idx) => (
                    <button
                      key={m.formId}
                      type="button"
                      onClick={() => openPage(m.path)}
                      className={`flex items-center gap-2.5 p-2.5 rounded-xl border text-left transition ${idx === activeIndex
                          ? "border-[#004c9e] bg-sky-50/70 dark:bg-sky-950/30"
                          : "border-line dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/60"
                        }`}
                    >
                      <span className="w-7 h-7 rounded-lg bg-sky-50 dark:bg-slate-800 text-[#004c9e] flex items-center justify-center shrink-0">
                        <FontAwesomeIcon icon={faFileLines} className="text-xs" />
                      </span>
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-slate-800 dark:text-slate-100 truncate">
                          {m.title}
                        </div>
                        <div className="text-[10px] text-slate-400 truncate">{m.category}</div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="px-4 py-2 bg-slate-50 dark:bg-slate-800/60 border-t border-line dark:border-slate-800 flex items-center justify-between text-[10px] text-slate-400">
                <div className="flex items-center gap-3">
                  <span>↑↓ Navigate</span>
                  <span>↵ Open</span>
                </div>
                <span>ESC Close</span>
              </div>
            </>
          ) : (
            <>
              {/* Results Header & Filter Tabs */}
              <div className="px-4 py-2.5 border-b border-line dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <FontAwesomeIcon icon={faMagnifyingGlass} className="text-slate-400 text-xs" />
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                    Results for &ldquo;{query.trim()}&rdquo;
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                    {totalCount} found
                  </span>
                </div>

                <div className="flex items-center gap-1">
                  {(
                    [
                      { key: "all", label: `All (${totalCount})` },
                      { key: "records", label: `Records (${records.length})` },
                      { key: "pages", label: `Pages (${pages.length})` },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => setActiveTab(tab.key)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition ${activeTab === tab.key
                          ? "bg-[#004c9e] text-white"
                          : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                        }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Grouped Results */}
              <div className="max-h-[380px] overflow-y-auto p-3 space-y-2">
                {loading && totalCount === 0 ? (
                  <div className="py-8 text-center text-xs text-slate-400">
                    Searching across records and pages...
                  </div>
                ) : flatItems.length === 0 ? (
                  <div className="py-8 text-center text-xs text-slate-400">
                    No matching records or pages found.
                  </div>
                ) : (
                  <>
                    {groupedRecords.map(([moduleName, group]) => (
                      <div key={moduleName} className="space-y-1">
                        <div className="px-2 flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-400">
                          <span className="flex items-center gap-1.5">
                            <FontAwesomeIcon icon={faDatabase} className="text-[9px]" />
                            {moduleName}
                          </span>
                          <span>{group.length} RECORDS</span>
                        </div>
                        {group.map((rec) => {
                          const flatIdx = flatItems.findIndex(
                            (x) =>
                              x.kind === "record" &&
                              x.item.id === rec.id &&
                              x.item.module === rec.module
                          );
                          const isActive = flatIdx === activeIndex;
                          return (
                            <div
                              key={`${rec.module}-${rec.id}`}
                              onClick={() => openRecord(rec)}
                              className={`flex items-center justify-between gap-3 px-2.5 py-2 rounded-xl cursor-pointer transition ${isActive
                                  ? "bg-sky-50 dark:bg-sky-950/40"
                                  : "hover:bg-slate-50 dark:hover:bg-slate-800/60"
                                }`}
                            >
                              <div className="min-w-0">
                                <div className="text-xs font-semibold text-slate-800 dark:text-slate-100 truncate">
                                  {rec.title}
                                </div>
                                {rec.subtitle && (
                                  <div className="text-[11px] text-slate-400 truncate">
                                    {rec.subtitle}
                                  </div>
                                )}
                              </div>
                              <button
                                type="button"
                                className="px-2.5 py-1 rounded-lg border border-line dark:border-slate-700 text-[11px] font-semibold text-[#004c9e] dark:text-sky-400 hover:bg-white dark:hover:bg-slate-800 shrink-0 inline-flex items-center gap-1"
                              >
                                <span>View</span>
                                <FontAwesomeIcon icon={faArrowRight} className="text-[9px]" />
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    ))}

                    {visiblePages.length > 0 && (
                      <div className="space-y-1">
                        <div className="px-2 flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-400">
                          <span className="flex items-center gap-1.5">
                            <FontAwesomeIcon icon={faFileLines} className="text-[9px]" />
                            PAGES &amp; MENUS
                          </span>
                          <span>{visiblePages.length} PAGES</span>
                        </div>
                        {visiblePages.map((pg) => {
                          const flatIdx = flatItems.findIndex(
                            (x) => x.kind === "page" && x.item.formId === pg.formId
                          );
                          const isActive = flatIdx === activeIndex;
                          return (
                            <div
                              key={pg.formId}
                              onClick={() => openPage(pg.path)}
                              className={`flex items-center justify-between gap-3 px-2.5 py-2 rounded-xl cursor-pointer transition ${isActive
                                  ? "bg-sky-50 dark:bg-sky-950/40"
                                  : "hover:bg-slate-50 dark:hover:bg-slate-800/60"
                                }`}
                            >
                              <div className="min-w-0">
                                <div className="text-xs font-semibold text-slate-800 dark:text-slate-100 truncate">
                                  {pg.title}
                                </div>
                                <div className="text-[11px] text-slate-400 truncate">
                                  {pg.category}
                                </div>
                              </div>
                              <button
                                type="button"
                                className="px-2.5 py-1 rounded-lg border border-line dark:border-slate-700 text-[11px] font-semibold text-[#004c9e] dark:text-sky-400 hover:bg-white dark:hover:bg-slate-800 shrink-0 inline-flex items-center gap-1"
                              >
                                <span>Open</span>
                                <FontAwesomeIcon icon={faArrowRight} className="text-[9px]" />
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </>
                )}
              </div>

              <div className="px-4 py-2 bg-slate-50 dark:bg-slate-800/60 border-t border-line dark:border-slate-800 flex items-center justify-between text-[10px] text-slate-400">
                <div className="flex items-center gap-3">
                  <span>↑↓ Navigate</span>
                  <span>↵ Open</span>
                  <span>Tab Filter</span>
                </div>
                <span>ESC Close</span>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
