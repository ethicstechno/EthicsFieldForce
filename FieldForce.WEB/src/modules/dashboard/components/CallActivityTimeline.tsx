import { useState, useEffect, useCallback, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import DashboardChartCard from "./DashboardChartCard";
import { getDashboardWidgetData, extractWidgetRows } from "../services/DashboardService";
import Modal from "../../../common/components/Modal";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faChevronLeft, faChevronRight, faClock, faEllipsisV, faLayerGroup } from "@fortawesome/free-solid-svg-icons";
import { findMenuItemByFormId } from "../../../common/components/forms/RedirectButton";
import { encrypt } from "../../../common/utils/crypto";

interface CallActivityTimelineProps {
    className?: string;
    title?: string;
    height?: number;
    componentId?: number;
    isExcel?: boolean;
    isPdf?: boolean;
    filterParams?: Record<string, any>;
    formId?: number;
}

interface CalendarEvent {
    id: string | number;
    activityTaskDetail: string;
    startTime: Date;
    endTime: Date;
    status: string;
    avatars: string;
    statusDotColor?: string;
    statusBgColor?: string;
    statusBorderColor?: string;
    statusTextColor?: string;
    sourceType?: string;
    sourceLabel?: string;
    sourceBadgeBgColor?: string;
    sourceBadgeTextColor?: string;
    sourceId?: number;
    sourceFormId?: number;
    referenceName?: string;
}

const HOUR_HEIGHT = 70; // Height of each hour slot in pixels
const START_HOUR = 0;   // Start showing at 00:00 (All 24 hours)
const END_HOUR = 23;    // End showing at 23:00
const HOURS = Array.from({ length: END_HOUR - START_HOUR + 1 }).map((_, i) => START_HOUR + i);
const CARD_WIDTH = 210; // Fixed width for event columns in desktop/laptop view
const MIN_VISUAL_DURATION_MS = 45 * 60 * 1000; // 45 minutes minimum visual slot to prevent vertical card overlap

const getStartOfWeek = (date: Date) => {
    const d = new Date(date);
    const day = d.getDay();
    const diff = d.getDate() - day + (day === 0 ? -6 : 1); // Monday is start of the week
    return new Date(d.setDate(diff));
};

const formatDateString = (d: Date) => {
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
};

interface PositionedEvent extends CalendarEvent {
    colIndex: number;
    totalCols: number;
    clusterIndex: number;
    clusterTotal: number;
    clusterEvents: CalendarEvent[];
}

/**
 * Computes side-by-side column placement for overlapping events (Google Calendar style).
 */
function computeEventPositions(events: CalendarEvent[]): PositionedEvent[] {
    if (events.length === 0) return [];

    const getVisualEndTime = (e: CalendarEvent) => {
        return Math.max(e.endTime.getTime(), e.startTime.getTime() + MIN_VISUAL_DURATION_MS);
    };

    const sorted = [...events].sort((a, b) => {
        const diff = a.startTime.getTime() - b.startTime.getTime();
        if (diff !== 0) return diff;
        return (b.endTime.getTime() - b.startTime.getTime()) - (a.endTime.getTime() - a.startTime.getTime());
    });

    const clusters: CalendarEvent[][] = [];
    let currentCluster: CalendarEvent[] = [];
    let clusterEnd = 0;

    for (const evt of sorted) {
        const start = evt.startTime.getTime();
        const end = getVisualEndTime(evt);

        if (currentCluster.length === 0 || start < clusterEnd) {
            currentCluster.push(evt);
            clusterEnd = Math.max(clusterEnd, end);
        } else {
            clusters.push(currentCluster);
            currentCluster = [evt];
            clusterEnd = end;
        }
    }
    if (currentCluster.length > 0) {
        clusters.push(currentCluster);
    }

    const result: PositionedEvent[] = [];

    for (const cluster of clusters) {
        const columns: CalendarEvent[][] = [];

        for (const evt of cluster) {
            let placed = false;
            for (let c = 0; c < columns.length; c++) {
                const lastInCol = columns[c][columns[c].length - 1];
                const lastVisualEnd = getVisualEndTime(lastInCol);
                if (lastVisualEnd <= evt.startTime.getTime()) {
                    columns[c].push(evt);
                    (evt as any)._colIndex = c;
                    placed = true;
                    break;
                }
            }
            if (!placed) {
                columns.push([evt]);
                (evt as any)._colIndex = columns.length - 1;
            }
        }

        const totalCols = columns.length;
        cluster.forEach((evt, idx) => {
            result.push({
                ...evt,
                colIndex: (evt as any)._colIndex ?? 0,
                totalCols,
                clusterIndex: idx,
                clusterTotal: cluster.length,
                clusterEvents: cluster,
            });
        });
    }

    return result;
}

export default function CallActivityTimeline({
    className = "",
    title = "Call Activity Timeline",
    height = 350,
    componentId,
    filterParams,
}: CallActivityTimelineProps) {
    const [activeView, setActiveView] = useState<"D" | "W" | "M" | "Y">("W");
    const [currentDate, setCurrentDate] = useState(() => {
        // Default to the current system date so that active database events in the current week show up automatically
        return new Date();
    });
    const [rows, setRows] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);

    const navigate = useNavigate();

    // Document Redirection Helper for Lead, Opportunity, Quotation
    const navigateToDocument = useCallback((refFormId: number, refId: number, mode: "view" | "edit" = "view") => {
        if (!refFormId || !refId) return;

        let menuItem: any = null;
        try {
            const cachedMenu = sessionStorage.getItem("ec_menu");
            if (cachedMenu) {
                const parsed = JSON.parse(cachedMenu);
                menuItem = findMenuItemByFormId(parsed, Number(refFormId));
            }
        } catch (e) {
            console.error("Failed to parse ec_menu in navigateToDocument:", e);
        }

        const navUrl = menuItem?.navigationUrl;
        const caption = menuItem?.menuCaption || "";
        const description = menuItem?.menuDescription || "";

        if (navUrl) {
            const fEnc = encrypt(refFormId);
            const pnEnc = encrypt(caption);
            const pdEnc = encrypt(description);
            navigate(`${navUrl}?f=${fEnc}&pn=${pnEnc}&pd=${pdEnc}&id=${refId}&mode=${mode}`);
        } else {
            const fallbackPath = refFormId || `/dashboard?formId=${refFormId}`;
            navigate(`${fallbackPath}?id=${refId}&mode=${mode}`);
        }
    }, [navigate]);

    // Dynamic Drawer Edit States
    const [selectedActivityId, setSelectedActivityId] = useState<number | null>(null);
    const [activityInitialData, setActivityInitialData] = useState<any>(undefined);
    const [isActivityOpen, setIsActivityOpen] = useState(false);
    const [activityFormId, setActivityFormId] = useState<number>(167);

    const [selectedTaskId, setSelectedTaskId] = useState<number | null>(null);
    const [isTaskOpen, setIsTaskOpen] = useState(false);
    const [taskFormId, setTaskFormId] = useState<number>(168);
    void selectedActivityId; void activityInitialData; void activityFormId; void selectedTaskId; void taskFormId;

    // Responsive Mobile Detection
    const [isMobile, setIsMobile] = useState(() => {
        if (typeof window !== "undefined") {
            return window.innerWidth < 768;
        }
        return false;
    });

    useEffect(() => {
        const handleResize = () => {
            setIsMobile(window.innerWidth < 768);
        };
        window.addEventListener("resize", handleResize);
        return () => window.removeEventListener("resize", handleResize);
    }, []);

    // Full View Modal for Stacked Events on Mobile
    const [stackedModalEvents, setStackedModalEvents] = useState<CalendarEvent[] | null>(null);

    const handleEventClick = useCallback((evt: CalendarEvent) => {
        if (!evt.sourceId) return;
        const type = (evt.sourceType || "").toUpperCase();
        if (type === "TASK") {
            setSelectedTaskId(evt.sourceId);
            if (evt.sourceFormId) setTaskFormId(evt.sourceFormId);
            setIsTaskOpen(true);
        } else if (type === "ACTIVITY") {
            setSelectedActivityId(evt.sourceId);
            setActivityInitialData(undefined);
            if (evt.sourceFormId) setActivityFormId(evt.sourceFormId);
            setIsActivityOpen(true);
        } else {
            // Pending Follow-up from Lead, Opportunity, Quotation -> Redirect directly to document!
            navigateToDocument(Number(evt.sourceFormId), Number(evt.sourceId), "view");
        }
    }, [navigateToDocument]);

    // Calculate start and end range for the current view and merge with filterParams
    const viewFilterParams = useMemo(() => {
        let start = new Date(currentDate);
        let end = new Date(currentDate);

        if (activeView === "D") {
            start = new Date(currentDate);
            end = new Date(currentDate);
        } else if (activeView === "W") {
            start = getStartOfWeek(currentDate);
            end = new Date(start);
            end.setDate(start.getDate() + 6);
        } else if (activeView === "M") {
            start = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
            end = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);
        } else if (activeView === "Y") {
            start = new Date(currentDate.getFullYear(), 0, 1);
            end = new Date(currentDate.getFullYear(), 11, 31);
        }

        const startStr = formatDateString(start);
        const endStr = formatDateString(end);

        let existingObj: Record<string, any> = {};
        if (filterParams?.filterCriteria) {
            try {
                if (typeof filterParams.filterCriteria === "object") {
                    existingObj = { ...filterParams.filterCriteria };
                } else if (typeof filterParams.filterCriteria === "string" && filterParams.filterCriteria.trim().startsWith("{")) {
                    existingObj = JSON.parse(filterParams.filterCriteria);
                }
            } catch { }
        }

        const filterCriteriaPayload = JSON.stringify({
            ...existingObj,
            fromDate: startStr,
            toDate: endStr,
        });

        return {
            ...filterParams,
            fromDate: startStr,
            toDate: endStr,
            filterCriteria: filterCriteriaPayload,
        };
    }, [currentDate, activeView, filterParams]);

    // Fetch call activities from Stored Procedure
    const fetchActivities = useCallback(() => {
        if (!componentId) return;
        setLoading(true);
        getDashboardWidgetData(componentId, viewFilterParams)
            .then((res) => {
                if (res?.code === 200 && res.data) {
                    setRows(extractWidgetRows(res.data));
                }
            })
            .catch((err) => {
                console.error("Error fetching call activities:", err);
            })
            .finally(() => {
                setLoading(false);
            });
    }, [componentId, viewFilterParams]);

    useEffect(() => {
        fetchActivities();
    }, [fetchActivities]);

    // Calculate dates of current week (Monday to Sunday)
    const weekDays = useMemo(() => {
        const start = getStartOfWeek(currentDate);
        return Array.from({ length: 7 }).map((_, idx) => {
            const d = new Date(start);
            d.setDate(start.getDate() + idx);
            return d;
        });
    }, [currentDate]);

    // Get days to display based on activeView
    const displayedDays = useMemo(() => {
        if (activeView === "D") {
            return [currentDate];
        }
        return weekDays;
    }, [activeView, currentDate, weekDays]);

    // Format header date range label, e.g., "May 12 – 18, 2045"
    const formattedDateRange = useMemo(() => {
        if (activeView === "D") {
            return currentDate.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
        }
        if (activeView === "M") {
            return currentDate.toLocaleDateString("en-US", { month: "long", year: "numeric" });
        }
        if (activeView === "Y") {
            return String(currentDate.getFullYear());
        }

        // Week view formatting
        if (weekDays.length === 0) return "";
        const first = weekDays[0];
        const last = weekDays[6];
        const year = first.getFullYear();
        if (first.getMonth() === last.getMonth()) {
            return `${first.toLocaleDateString("en-US", { month: "short" })} ${first.getDate()} – ${last.getDate()}, ${year}`;
        } else {
            return `${first.toLocaleDateString("en-US", { month: "short", day: "numeric" })} – ${last.toLocaleDateString("en-US", { month: "short", day: "numeric" })}, ${year}`;
        }
    }, [weekDays, currentDate, activeView]);

    // Map API events based on active view range
    const allEvents = useMemo<CalendarEvent[]>(() => {
        const rawEvents = rows.length > 0 ? rows.map((r, idx) => {
            const start = new Date(r.StartTime || r.startTime);
            const end = new Date(r.EndTime || r.endTime || r.StartTime || r.startTime);
            return {
                id: r.EventId || r.eventId || idx,
                activityTaskDetail: r.ActivityTaskDetail || r.activityTaskDetail || "",
                startTime: start,
                endTime: end,
                status: r.Status || r.status || "",
                avatars: r.Avatars || r.avatars || "",
                statusDotColor: r.StatusDotColor || r.statusDotColor || "",
                statusBgColor: r.StatusBgColor || r.statusBgColor || "",
                statusBorderColor: r.StatusBorderColor || r.statusBorderColor || "",
                statusTextColor: r.StatusTextColor || r.statusTextColor || "",
                sourceType: r.SourceType || r.sourceType || "",
                sourceLabel: r.SourceLabel || r.sourceLabel || "",
                sourceBadgeBgColor: r.SourceBadgeBgColor || r.sourceBadgeBgColor || "",
                sourceBadgeTextColor: r.SourceBadgeTextColor || r.sourceBadgeTextColor || "",
                sourceId: r.SourceId != null ? Number(r.SourceId) : (r.sourceId != null ? Number(r.sourceId) : undefined),
                sourceFormId: r.SourceFormId != null ? Number(r.SourceFormId) : (r.sourceFormId != null ? Number(r.sourceFormId) : undefined),
                referenceName: r.ReferenceName || r.referenceName || "",
            };
        }) : [];

        const startOfWeek = getStartOfWeek(currentDate);
        startOfWeek.setHours(0, 0, 0, 0);
        const endOfWeek = new Date(startOfWeek);
        endOfWeek.setDate(startOfWeek.getDate() + 7);

        return (rawEvents as CalendarEvent[]).filter(e => {
            if (activeView === "D") {
                return e.startTime.getDate() === currentDate.getDate() &&
                    e.startTime.getMonth() === currentDate.getMonth() &&
                    e.startTime.getFullYear() === currentDate.getFullYear();
            }
            if (activeView === "W") {
                return e.startTime >= startOfWeek && e.startTime < endOfWeek;
            }
            if (activeView === "M") {
                return e.startTime.getMonth() === currentDate.getMonth() &&
                    e.startTime.getFullYear() === currentDate.getFullYear();
            }
            if (activeView === "Y") {
                return e.startTime.getFullYear() === currentDate.getFullYear();
            }
            return true;
        });
    }, [rows, currentDate, activeView]);

    // Calculate maximum overlapping columns for each displayed day to fix card width & scroll in laptop view
    const dayMaxColsMap = useMemo(() => {
        const map = new Map<number, number>();
        displayedDays.forEach((day, idx) => {
            const dayEvents = allEvents.filter(
                (e) =>
                    e.startTime.getDate() === day.getDate() &&
                    e.startTime.getMonth() === day.getMonth() &&
                    e.startTime.getFullYear() === day.getFullYear()
            );
            const positioned = computeEventPositions(dayEvents);
            const maxCols = positioned.reduce((max, e) => Math.max(max, e.totalCols || 1), 1);
            map.set(idx, maxCols);
        });
        return map;
    }, [displayedDays, allEvents]);

    // Dynamic grid template columns for day/week columns
    const gridTemplateCols = useMemo(() => {
        if (activeView === "D") {
            const maxCols = dayMaxColsMap.get(0) || 1;
            return !isMobile && maxCols > 1 ? `minmax(${maxCols * CARD_WIDTH}px, 1fr)` : "minmax(0, 1fr)";
        }
        // Week view: 7 equal uniform columns so the design stays intact
        return `repeat(${displayedDays.length}, minmax(115px, 1fr))`;
    }, [displayedDays, dayMaxColsMap, activeView, isMobile]);

    // Timeline container min-width for horizontal scrolling when cards exceed container
    const timelineMinWidth = useMemo(() => {
        if (activeView === "D") {
            if (isMobile) return "100%";
            const maxCols = dayMaxColsMap.get(0) || 1;
            return maxCols > 1 ? `${60 + maxCols * CARD_WIDTH}px` : "100%";
        }
        // Week view uniform min-width (7 days * ~115px + 60px hour column)
        return "865px";
    }, [isMobile, activeView, dayMaxColsMap]);

    // Navigation functions based on active view range
    const handlePrev = () => {
        const next = new Date(currentDate);
        if (activeView === "D") {
            next.setDate(currentDate.getDate() - 1);
        } else if (activeView === "W") {
            next.setDate(currentDate.getDate() - 7);
        } else if (activeView === "M") {
            next.setMonth(currentDate.getMonth() - 1);
        } else if (activeView === "Y") {
            next.setFullYear(currentDate.getFullYear() - 1);
        }
        setCurrentDate(next);
    };

    const handleNext = () => {
        const next = new Date(currentDate);
        if (activeView === "D") {
            next.setDate(currentDate.getDate() + 1);
        } else if (activeView === "W") {
            next.setDate(currentDate.getDate() + 7);
        } else if (activeView === "M") {
            next.setMonth(currentDate.getMonth() + 1);
        } else if (activeView === "Y") {
            next.setFullYear(currentDate.getFullYear() + 1);
        }
        setCurrentDate(next);
    };

    // Render Month view grid
    const renderMonthView = () => {
        const year = currentDate.getFullYear();
        const month = currentDate.getMonth();
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        const startDayIdx = new Date(year, month, 1).getDay();

        const dayLabels = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

        return (
            <div className="p-4 flex flex-col h-full bg-white dark:bg-slate-900 select-none min-w-[600px]">
                {/* Day Labels */}
                <div className="grid grid-cols-7 gap-1.5 text-center text-[10px] font-bold text-gray-400 mb-3">
                    {dayLabels.map(l => <span key={l}>{l}</span>)}
                </div>

                {/* Calendar Days */}
                <div className="grid grid-cols-7 gap-2 flex-1">
                    {/* Empty cells before month start */}
                    {Array.from({ length: startDayIdx }).map((_, idx) => (
                        <div key={`empty-${idx}`} className="h-14 bg-gray-50/20 dark:bg-slate-800/30 rounded-xl" />
                    ))}

                    {/* Month Day Cells */}
                    {Array.from({ length: daysInMonth }).map((_, idx) => {
                        const dayNum = idx + 1;
                        const thisDate = new Date(year, month, dayNum);
                        const isSelected =
                            currentDate.getDate() === dayNum &&
                            currentDate.getMonth() === month &&
                            currentDate.getFullYear() === year;

                        const isToday =
                            new Date().getDate() === dayNum &&
                            new Date().getMonth() === month &&
                            new Date().getFullYear() === year;

                        const dayEvents = allEvents.filter(
                            e => e.startTime.getDate() === dayNum &&
                                e.startTime.getMonth() === month &&
                                e.startTime.getFullYear() === year
                        );

                        return (
                            <div
                                key={dayNum}
                                onClick={() => {
                                    setCurrentDate(thisDate);
                                    setActiveView("D");
                                }}
                                className={`h-14 flex flex-col items-center justify-between p-2 rounded-2xl border cursor-pointer transition-all hover:scale-[1.02] relative ${isSelected
                                    ? "bg-primary text-white border-primary shadow-sm font-bold"
                                    : isToday
                                        ? "bg-primary/5 text-primary border-primary/20 hover:bg-primary/10"
                                        : "bg-white dark:bg-slate-900 border-gray-100 dark:border-slate-800 text-gray-700 dark:text-slate-300 hover:bg-gray-50/70 dark:hover:bg-slate-800"
                                    }`}
                            >
                                <span className="text-[11px] font-semibold leading-none">{dayNum}</span>

                                {/* Event Dots */}
                                <div className="flex gap-0.5 justify-center mt-1.5 max-w-full overflow-hidden">
                                    {dayEvents.slice(0, 3).map(evt => (
                                        <span
                                            key={evt.id}
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                handleEventClick(evt);
                                            }}
                                            style={{
                                                backgroundColor: evt.statusDotColor || "#3b82f6",
                                            }}
                                            data-tooltip={`${evt.sourceLabel ? `[${evt.sourceLabel}] ` : ""}${evt.activityTaskDetail || ""}${evt.status ? ` (${evt.status})` : ""}`.trim()}
                                            className="w-1.5 h-1.5 rounded-full border border-white cursor-pointer hover:scale-150 transition-transform"
                                        />
                                    ))}
                                    {dayEvents.length > 3 && (
                                        <span className="text-[8px] leading-none opacity-80">+</span>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        );
    };

    // Render Year View mini-months list
    const renderYearView = () => {
        const year = currentDate.getFullYear();
        const months = [
            "January", "February", "March", "April", "May", "June",
            "July", "August", "September", "October", "November", "December"
        ];

        return (
            <div className="p-4 grid grid-cols-2 md:grid-cols-4 gap-3.5 h-full bg-white dark:bg-slate-900 select-none min-w-[600px]">
                {months.map((m, idx) => {
                    const daysInMonth = new Date(year, idx + 1, 0).getDate();
                    const isCurrentMonth =
                        new Date().getMonth() === idx &&
                        new Date().getFullYear() === year;

                    const monthEventsCount = allEvents.filter(
                        e => e.startTime.getMonth() === idx && e.startTime.getFullYear() === year
                    ).length;

                    return (
                        <div
                            key={m}
                            onClick={() => {
                                const newDate = new Date(currentDate);
                                newDate.setMonth(idx);
                                setCurrentDate(newDate);
                                setActiveView("M");
                            }}
                            className={`p-3 rounded-2xl border cursor-pointer transition-all flex flex-col justify-between h-20 hover:scale-[1.02] hover:shadow-sm ${isCurrentMonth
                                ? "bg-primary/5 border-primary/20 text-primary"
                                : "bg-white dark:bg-slate-900 border-gray-100 dark:border-slate-800 hover:bg-gray-50 dark:hover:bg-slate-800 text-gray-700 dark:text-slate-300"
                                }`}
                        >
                            <div>
                                <h5 className="text-[11px] font-bold tracking-wide">{m}</h5>
                                <span className="text-[9px] text-gray-400 font-mono">
                                    {daysInMonth} days
                                </span>
                            </div>

                            {monthEventsCount > 0 && (
                                <div className="mt-1 text-right">
                                    <span className="inline-flex items-center justify-center px-1.5 py-0.5 rounded-full bg-primary text-white text-[9px] font-bold">
                                        {monthEventsCount} {monthEventsCount === 1 ? "event" : "events"}
                                    </span>
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>
        );
    };

    // Card Header Action controls
    const headerControls = (
        <div className="flex flex-wrap items-center justify-between gap-4 w-full sm:w-auto">
            {/* View Switcher: D W M Y */}
            <div className="flex items-center gap-0.5 bg-gray-100 dark:bg-slate-800 rounded-lg p-0.5">
                {(["D", "W", "M", "Y"] as const).map((v) => (
                    <button
                        key={v}
                        onClick={() => setActiveView(v)}
                        className={`px-3 py-1 rounded-md text-[11px] font-bold transition-all ${activeView === v
                            ? "bg-white dark:bg-slate-900 text-gray-800 dark:text-slate-100 shadow-sm"
                            : "text-gray-400 hover:text-gray-600 dark:hover:text-slate-200"
                            }`}
                    >
                        {v}
                    </button>
                ))}
            </div>

            {/* Date Navigation */}
            <div className="flex items-center gap-2">
                <button
                    onClick={handlePrev}
                    className="w-6 h-6 rounded-full bg-gray-50 dark:bg-slate-800 border border-gray-100 dark:border-slate-700 hover:bg-gray-100 dark:hover:bg-slate-700 text-gray-500 dark:text-slate-300 hover:text-gray-700 flex items-center justify-center transition-colors"
                >
                    <FontAwesomeIcon icon={faChevronLeft} className="text-[10px]" />
                </button>
                <span className="text-xs font-semibold text-gray-700 dark:text-slate-200 font-mono">
                    {formattedDateRange}
                </span>
                <button
                    onClick={handleNext}
                    className="w-6 h-6 rounded-full bg-gray-50 dark:bg-slate-800 border border-gray-100 dark:border-slate-700 hover:bg-gray-100 dark:hover:bg-slate-700 text-gray-500 dark:text-slate-300 hover:text-gray-700 flex items-center justify-center transition-colors"
                >
                    <FontAwesomeIcon icon={faChevronRight} className="text-[10px]" />
                </button>
            </div>

            {/* Action Menu */}
            <button className="w-7 h-7 rounded-full flex items-center justify-center text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-800 hover:text-gray-600 dark:hover:text-slate-200 transition-colors">
                <FontAwesomeIcon icon={faEllipsisV} className="w-3.5 h-3.5" />
            </button>
        </div>
    );

    return (
        <>
            <DashboardChartCard
                title={title}
                headerAction={headerControls}
                className={className}
                bodyMaxHeight={height}
                showMenu={false}
            >
                <div className="relative border border-gray-100 dark:border-slate-800 rounded-2xl bg-white dark:bg-slate-900 shadow-sm overflow-hidden flex flex-col">
                    {loading && (
                        <div className="absolute inset-0 bg-white/60 dark:bg-slate-950/70 backdrop-blur-[1px] z-50 flex items-center justify-center">
                            <span className="text-xs text-slate-500 dark:text-slate-300 font-medium">Loading timeline...</span>
                        </div>
                    )}
                    {/* Scroll Container */}
                    <div
                        className="overflow-x-auto overflow-y-auto scrollbar-thin"
                        style={{ maxHeight: `${height}px` }}
                    >
                        {activeView === "M" ? (
                            renderMonthView()
                        ) : activeView === "Y" ? (
                            renderYearView()
                        ) : (
                            // Day ("D") or Week ("W") Grid view
                            <div
                                className="flex flex-col relative select-none"
                                style={{ minWidth: timelineMinWidth }}
                            >
                                {/* Sticky Header Row */}
                                <div className="sticky top-0 z-30 bg-white dark:bg-slate-900 flex border-b border-gray-100 dark:border-slate-800 py-3 pr-2">
                                    {/* Left clock icon cell (Sticky in 2D) */}
                                    <div className="w-[60px] flex-shrink-0 flex items-center justify-center sticky left-0 z-40 bg-white dark:bg-slate-900">
                                        <div className="w-8 h-8 rounded-full border border-gray-100 dark:border-slate-700 flex items-center justify-center text-gray-400 bg-gray-50 dark:bg-slate-800 shadow-inner">
                                            <FontAwesomeIcon icon={faClock} className="w-3.5 h-3.5" />
                                        </div>
                                    </div>
                                    {/* Days Headers */}
                                    <div className="flex-1 grid gap-2" style={{ gridTemplateColumns: gridTemplateCols }}>
                                        {displayedDays.map((day, idx) => {
                                            const isSelected =
                                                currentDate.getDate() === day.getDate() &&
                                                currentDate.getMonth() === day.getMonth() &&
                                                currentDate.getFullYear() === day.getFullYear();

                                            const isToday =
                                                new Date().getDate() === day.getDate() &&
                                                new Date().getMonth() === day.getMonth() &&
                                                new Date().getFullYear() === day.getFullYear();

                                            return (
                                                <button
                                                    key={idx}
                                                    onClick={() => {
                                                        setCurrentDate(day);
                                                        setActiveView("D");
                                                    }}
                                                    className={`flex items-center justify-center py-1.5 px-3 rounded-full border text-center text-xs font-semibold tracking-wide transition-all cursor-pointer active:scale-95 ${isSelected
                                                        ? "bg-primary text-white border-primary shadow-sm font-bold scale-[1.02]"
                                                        : isToday
                                                            ? "bg-primary/5 text-primary border-primary/30 hover:bg-primary/10"
                                                            : "bg-gray-50/70 dark:bg-slate-800 border-gray-100 dark:border-slate-700 text-gray-500 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-700"
                                                        }`}
                                                >
                                                    {day.toLocaleDateString("en-US", { weekday: "long" })}{" "}
                                                    {day.getDate()}
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>

                                {/* Timeline Body (Hour Slots + Event Cards) */}
                                <div className="flex relative" style={{ height: `${HOURS.length * HOUR_HEIGHT}px` }}>
                                    {/* Left Column Hour labels (Sticky in horizontal scroll) */}
                                    <div className="w-[60px] flex-shrink-0 flex flex-col sticky left-0 z-20 bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm border-r border-gray-100 dark:border-slate-800 shadow-[2px_0_6px_-2px_rgba(0,0,0,0.06)]">
                                        {HOURS.map((hr) => (
                                            <div
                                                key={hr}
                                                className="h-[70px] flex items-start justify-center pt-2 text-xs font-bold text-gray-400 font-mono"
                                                style={{ height: `${HOUR_HEIGHT}px` }}
                                            >
                                                {String(hr).padStart(2, "0")}
                                            </div>
                                        ))}
                                    </div>

                                    {/* Columns for event placement */}
                                    <div className="flex-1 grid gap-2 relative" style={{ gridTemplateColumns: gridTemplateCols }}>
                                        {/* Horizontal grid line backdrop */}
                                        <div className="absolute inset-0 flex flex-col pointer-events-none z-0">
                                            {HOURS.map((hr) => (
                                                <div
                                                    key={hr}
                                                    className="w-full border-b border-gray-100/60"
                                                    style={{ height: `${HOUR_HEIGHT}px` }}
                                                />
                                            ))}
                                        </div>

                                        {/* Event positioning per day column */}
                                        {displayedDays.map((day, dayIdx) => {
                                            const isSelected =
                                                currentDate.getDate() === day.getDate() &&
                                                currentDate.getMonth() === day.getMonth() &&
                                                currentDate.getFullYear() === day.getFullYear();

                                            const dayEvents = allEvents.filter(
                                                (e) =>
                                                    e.startTime.getDate() === day.getDate() &&
                                                    e.startTime.getMonth() === day.getMonth() &&
                                                    e.startTime.getFullYear() === day.getFullYear()
                                            );

                                            const positionedEvents = computeEventPositions(dayEvents);
                                            const isStackedView = activeView === "W" || isMobile;
                                            const eventsToRender = isStackedView
                                                ? positionedEvents.filter((e) => e.clusterIndex === 0)
                                                : positionedEvents;

                                            return (
                                                <div
                                                    key={dayIdx}
                                                    className={`relative h-full z-10 transition-colors rounded-2xl ${isSelected
                                                        ? "bg-primary/[0.03] border border-primary/5 shadow-inner"
                                                        : ""
                                                        }`}
                                                >
                                                    {eventsToRender.map((evt) => {
                                                        const isStacked = isStackedView && evt.clusterTotal > 1;

                                                        // Calculate time range & slot position (for stacked, span earliest start to latest end)
                                                        const clusterEventsList = evt.clusterEvents && evt.clusterEvents.length > 0 ? evt.clusterEvents : [evt];
                                                        const clusterStart = isStacked
                                                            ? new Date(Math.min(...clusterEventsList.map((e) => e.startTime.getTime())))
                                                            : evt.startTime;
                                                        const clusterEnd = isStacked
                                                            ? new Date(Math.max(...clusterEventsList.map((e) => e.endTime.getTime())))
                                                            : evt.endTime;

                                                        const startHourDecimal =
                                                            clusterStart.getHours() + clusterStart.getMinutes() / 60;
                                                        const endHourDecimal =
                                                            clusterEnd.getHours() + clusterEnd.getMinutes() / 60;

                                                        // Calculate top position and height
                                                        const topOffset = Math.max(
                                                            0,
                                                            (startHourDecimal - START_HOUR) * HOUR_HEIGHT
                                                        );
                                                        const cardHeight = Math.max(
                                                            60,
                                                            (endHourDecimal - startHourDecimal) * HOUR_HEIGHT
                                                        );

                                                        // Collect unique avatars across cluster if stacked
                                                        const allAvatars = isStacked
                                                            ? Array.from(
                                                                new Set(
                                                                    clusterEventsList
                                                                        .flatMap((e) => (e.avatars ? e.avatars.split(",") : []))
                                                                        .map((a) => a.trim())
                                                                        .filter(Boolean)
                                                                )
                                                            )
                                                            : evt.avatars
                                                                ? evt.avatars.split(",").map((a) => a.trim()).filter(Boolean)
                                                                : [];

                                                        // Format event time label
                                                        const formatTime = (d: Date) => {
                                                            return d.toLocaleTimeString("en-US", {
                                                                hour: "numeric",
                                                                minute: "2-digit",
                                                                hour12: false,
                                                            });
                                                        };

                                                        const timeRange = `${formatTime(clusterStart)}${clusterEnd ? ` - ${formatTime(clusterEnd)}` : ""}`;

                                                        const colIndex = evt.colIndex || 0;

                                                        let cardLeft = "0px";
                                                        let cardWidth = "100%";
                                                        let cardZIndex = 15;

                                                        if (isStacked) {
                                                            cardLeft = "0px";
                                                            cardWidth = "calc(100% - 8px)"; // leave room for clean stack shadow
                                                        } else if (activeView === "D" && !isMobile) {
                                                            // Laptop / Desktop Day view: ALWAYS fixed card width (CARD_WIDTH) so single cards never stretch
                                                            cardLeft = `${colIndex * CARD_WIDTH}px`;
                                                            cardWidth = `${CARD_WIDTH - 6}px`;
                                                        } else {
                                                            // Single event in mobile or week view fills column width
                                                            cardLeft = "0px";
                                                            cardWidth = "100%";
                                                        }

                                                        const tooltipText = [
                                                            isStacked ? `[${evt.clusterTotal} Overlapping Events] Click to view all` : "",
                                                            evt.sourceLabel ? `[${evt.sourceLabel}]` : "",
                                                            evt.activityTaskDetail || "",
                                                            evt.referenceName ? `Ref: ${evt.referenceName}` : "",
                                                            timeRange ? `Time: ${timeRange}` : "",
                                                            evt.status ? `Status: ${evt.status}` : "",
                                                        ].filter(Boolean).join("\n");

                                                        return (
                                                            <div
                                                                key={evt.id}
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    if (isStacked) {
                                                                        setStackedModalEvents(clusterEventsList);
                                                                    } else {
                                                                        handleEventClick(evt);
                                                                    }
                                                                }}
                                                                data-tooltip={tooltipText}
                                                                className={`absolute rounded-xl border px-2.5 py-1.5 flex flex-col justify-between cursor-pointer transition-all overflow-hidden ${isStacked
                                                                    ? "hover:scale-[1.01]"
                                                                    : "shadow-sm hover:shadow-md hover:scale-[1.01]"
                                                                    }`}
                                                                style={{
                                                                    top: `${topOffset}px`,
                                                                    height: `${cardHeight - 4}px`, // Subtract gap space
                                                                    left: cardLeft,
                                                                    width: cardWidth,
                                                                    zIndex: cardZIndex,
                                                                    backgroundColor: evt.statusBgColor || "#ffffff",
                                                                    borderColor: evt.statusBorderColor || "#e2e8f0",
                                                                    color: evt.statusTextColor || "#1e293b",
                                                                    boxShadow: isStacked
                                                                        ? (evt.clusterTotal > 2
                                                                            ? "0 3px 6px -1px rgba(0,0,0,0.08), 3px 3px 0 0 #ffffff, 3px 3px 0 1px #cbd5e1, 6px 6px 0 0 #f8fafc, 6px 6px 0 1px #94a3b8"
                                                                            : "0 2px 4px -1px rgba(0,0,0,0.06), 3px 3px 0 0 #ffffff, 3px 3px 0 1px #cbd5e1")
                                                                        : undefined,
                                                                }}
                                                            >
                                                                <div>
                                                                    {/* Row 1: Time range & Stack Counter Badge */}
                                                                    <div className="flex items-center justify-between gap-1 mb-1">
                                                                        <div className="flex items-center gap-1.5 min-w-0">
                                                                            {evt.statusDotColor && (
                                                                                <span
                                                                                    className="w-2 h-2 rounded-full shrink-0"
                                                                                    style={{
                                                                                        backgroundColor: evt.statusDotColor,
                                                                                    }}
                                                                                />
                                                                            )}
                                                                            <span className="text-[10px] font-bold font-mono tracking-tight text-gray-800 truncate">
                                                                                {timeRange}
                                                                            </span>
                                                                        </div>
                                                                        {isStacked && (
                                                                            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-indigo-600 text-white text-[8px] font-black uppercase tracking-tight shadow-sm shrink-0">
                                                                                <FontAwesomeIcon icon={faLayerGroup} className="text-[7px]" />
                                                                                {evt.clusterTotal}
                                                                            </span>
                                                                        )}
                                                                    </div>

                                                                    {/* Row 2: Entity Badge + Stack Hint */}
                                                                    <div className="flex items-center justify-between gap-1 mb-1">
                                                                        {evt.sourceLabel ? (
                                                                            <span
                                                                                className="text-[8.5px] font-bold px-1.5 py-0.2 rounded uppercase tracking-wider shrink-0 border"
                                                                                style={{
                                                                                    backgroundColor: evt.sourceBadgeBgColor || undefined,
                                                                                    color: evt.sourceBadgeTextColor || undefined,
                                                                                    borderColor: evt.sourceBadgeTextColor ? `${evt.sourceBadgeTextColor}33` : undefined,
                                                                                }}
                                                                            >
                                                                                {evt.sourceLabel}
                                                                            </span>
                                                                        ) : <span />}
                                                                        {isStacked && (
                                                                            <span className="text-[8.5px] font-bold text-indigo-700 bg-indigo-50/80 px-1 py-0.2 rounded shrink-0">
                                                                                +{evt.clusterTotal - 1} more
                                                                            </span>
                                                                        )}
                                                                    </div>

                                                                    {/* Row 3: Event Title / Detail */}
                                                                    {evt.activityTaskDetail && (
                                                                        <h4 className="text-[10.5px] font-extrabold leading-snug line-clamp-2 break-words">
                                                                            {evt.activityTaskDetail}
                                                                        </h4>
                                                                    )}
                                                                </div>

                                                                {/* Footer: Avatars + Action Click Hint */}
                                                                <div className="flex items-center justify-between mt-1 pt-1 border-t border-black/5">
                                                                    {allAvatars.length > 0 ? (
                                                                        <div className="flex -space-x-1.5 overflow-hidden">
                                                                            {allAvatars.slice(0, 3).map((av: string, avIdx: number) => (
                                                                                <div
                                                                                    key={avIdx}
                                                                                    className="inline-flex h-4.5 w-4.5 rounded-full items-center justify-center bg-white border border-gray-100 text-[8px] font-black text-gray-700 shadow-sm leading-none flex-shrink-0"
                                                                                    style={{ height: "18px", width: "18px" }}
                                                                                    data-tooltip={av}
                                                                                >
                                                                                    {av.substring(0, 2).toUpperCase()}
                                                                                </div>
                                                                            ))}
                                                                            {allAvatars.length > 3 && (
                                                                                <div
                                                                                    className="inline-flex h-4.5 w-4.5 rounded-full items-center justify-center bg-gray-100 border border-gray-200 text-[8px] font-bold text-gray-600 shadow-sm leading-none flex-shrink-0"
                                                                                    style={{ height: "18px", width: "18px" }}
                                                                                >
                                                                                    +{allAvatars.length - 3}
                                                                                </div>
                                                                            )}
                                                                        </div>
                                                                    ) : <span />}

                                                                    {isStacked ? (
                                                                        <span className="text-[8.5px] font-bold text-indigo-700 hover:text-indigo-900 underline tracking-tight">
                                                                            View all ({evt.clusterTotal})
                                                                        </span>
                                                                    ) : evt.status ? (
                                                                        <span className="text-[8.5px] font-medium opacity-70">
                                                                            {evt.status}
                                                                        </span>
                                                                    ) : null}
                                                                </div>
                                                            </div>
                                                        );
                                                    })}
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </DashboardChartCard>

            {/* Common Modal for Stacked Events */}
            <Modal
                isOpen={Boolean(stackedModalEvents)}
                onClose={() => setStackedModalEvents(null)}
                title={`Timeline Activities (${stackedModalEvents?.length || 0})`}
                size="md"
                bodyClassName="p-4 space-y-2 max-h-[75vh]"
                headerActions={
                    stackedModalEvents && stackedModalEvents[0] ? (
                        <button
                            onClick={() => {
                                setCurrentDate(stackedModalEvents[0].startTime);
                                setActiveView("D");
                                setStackedModalEvents(null);
                            }}
                            className="px-2.5 py-1 rounded-lg bg-primary/10 hover:bg-primary/20 text-primary text-[11px] font-bold transition-colors flex items-center gap-1.5"
                            title="View full day timeline"
                        >
                            <span>Day View</span>
                            <FontAwesomeIcon icon={faChevronRight} className="text-[9px]" />
                        </button>
                    ) : undefined
                }
                footer={
                    <div className="flex justify-end">
                        <button
                            onClick={() => setStackedModalEvents(null)}
                            className="px-4 py-1.5 rounded-xl text-xs font-semibold text-gray-600 hover:bg-gray-200/60 transition-colors"
                        >
                            Close
                        </button>
                    </div>
                }
            >
                {stackedModalEvents?.map((evt) => {
                    const avatars = evt.avatars ? evt.avatars.split(",").filter(Boolean) : [];
                    const formatTime = (d: Date) => d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: false });
                    const timeRange = `${formatTime(evt.startTime)}${evt.endTime ? ` - ${formatTime(evt.endTime)}` : ""}`;

                    return (
                        <div
                            key={evt.id}
                            onClick={() => {
                                setStackedModalEvents(null);
                                handleEventClick(evt);
                            }}
                            className="p-3.5 rounded-2xl border transition-all cursor-pointer hover:shadow-md hover:scale-[1.01] active:scale-[0.99] flex flex-col gap-2 relative"
                            style={{
                                backgroundColor: evt.statusBgColor || "#ffffff",
                                borderColor: evt.statusBorderColor || "#e2e8f0",
                                color: evt.statusTextColor || "#1e293b",
                            }}
                        >
                            {/* Top row: Time + Status Dot + Source Badge */}
                            <div className="flex items-center justify-between gap-2">
                                <div className="flex items-center gap-1.5 text-xs font-bold font-mono tracking-wider">
                                    {evt.statusDotColor && (
                                        <span
                                            className="w-2 h-2 rounded-full shrink-0"
                                            style={{ backgroundColor: evt.statusDotColor }}
                                        />
                                    )}
                                    <span>{timeRange}</span>
                                </div>
                                {evt.sourceLabel && (
                                    <span
                                        className="text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider shrink-0 border"
                                        style={{
                                            backgroundColor: evt.sourceBadgeBgColor || undefined,
                                            color: evt.sourceBadgeTextColor || undefined,
                                            borderColor: evt.sourceBadgeTextColor ? `${evt.sourceBadgeTextColor}33` : undefined,
                                        }}
                                    >
                                        {evt.sourceLabel}
                                    </span>
                                )}
                            </div>

                            {/* Event Title / Detail - Full view without line-clamping */}
                            <div>
                                {evt.activityTaskDetail && (
                                    <h4 className="text-xs font-bold leading-relaxed break-words">
                                        {evt.activityTaskDetail}
                                    </h4>
                                )}
                                {evt.referenceName && (
                                    <p className="text-[10px] opacity-75 mt-0.5 font-medium">
                                        Ref: {evt.referenceName}
                                    </p>
                                )}
                            </div>

                            {/* Bottom row: Status & Avatars */}
                            {(evt.status || avatars.length > 0) && (
                                <div className="flex items-center justify-between pt-2 border-t border-black/5 mt-0.5">
                                    {evt.status ? (
                                        <span className="text-[10px] font-semibold opacity-80">
                                            Status: {evt.status}
                                        </span>
                                    ) : <span />}
                                    {avatars.length > 0 && (
                                        <div className="flex -space-x-1.5 overflow-hidden">
                                            {avatars.map((av: string, avIdx: number) => (
                                                <div
                                                    key={avIdx}
                                                    className="inline-flex h-5 w-5 rounded-full items-center justify-center bg-white border border-gray-100 text-[8px] font-black text-gray-700 shadow-sm leading-none flex-shrink-0"
                                                    data-tooltip={av}
                                                >
                                                    {av.substring(0, 2).toUpperCase()}
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    );
                })}
            </Modal>

            {/* Dynamic Activity & Task Drawers */}
            {(isActivityOpen || isTaskOpen) && null}
        </>
    );
}
