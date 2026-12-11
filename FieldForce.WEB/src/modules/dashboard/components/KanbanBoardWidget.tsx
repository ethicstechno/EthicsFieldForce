import { useState, useEffect, useMemo, useCallback } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSearch } from "@fortawesome/free-solid-svg-icons";
import DashboardChartCard, { CardBadge } from "./DashboardChartCard";
import { getDashboardWidgetData, extractWidgetRows } from "../services/DashboardService";
import { exportToExcel, exportToPDF } from "../utils/exportUtils";

interface KanbanCard {
    id: string;
    title: string;
    category?: string;
    priority: "Urgent" | "High" | "Medium" | "Low" | "Done";
    priorityColor: string;
    owner: string;
    due: string;
    stage: string;
}

interface KanbanBoardWidgetProps {
    className?: string;
    title?: string;
    height?: number;
    componentId?: number;
    isExcel?: boolean;
    isPdf?: boolean;
    filterParams?: Record<string, any>;
    formId?: number;
    controlName?: string;
    drilldownStoreProcedure?: string;
    componentTypeId?: number;
}

export default function KanbanBoardWidget({
    className = "",
    title = "Kanban Board",
    height = 360,
    componentId,
    isExcel,
    isPdf,
    filterParams,
    controlName,
}: KanbanBoardWidgetProps) {
    const [searchTerm, setSearchTerm] = useState("");
    const [rows, setRows] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);

    // Fetch live data if componentId or controlName exists
    useEffect(() => {
        if (!componentId && !controlName) return;
        setLoading(true);

        if (componentId && componentId > 0) {
            getDashboardWidgetData(componentId, filterParams)
                .then((res) => {
                    setRows(res?.code === 200 ? extractWidgetRows(res.data) : []);
                })
                .catch(() => setRows([]))
                .finally(() => setLoading(false));
        } else {
            setRows([]);
            setLoading(false);
        }
    }, [componentId, controlName, filterParams]);

    // Parse cards dynamically from DB rows
    const cards = useMemo<KanbanCard[]>(() => {
        if (!rows || rows.length === 0) return [];

        // If rows contain ticket/task details
        const isDetailRows = rows.some((r) => r.TicketNumber || r.ticketNumber || r.Title || r.title || r.Subject || r.subject);
        if (isDetailRows) {
            return rows.map((r, i) => {
                const id = r.TicketNumber || r.ticketNumber || r.Code || r.code || `#SR-${1000 + i}`;
                const titleStr = r.Title || r.title || r.Subject || r.subject || r.Description || r.description || `Task item ${i + 1}`;
                const rawStage = (r.Stage || r.stage || r.Status || r.status || "In Progress").toLowerCase();
                let stage = "In Progress";
                if (rawStage.includes("backlog") || rawStage.includes("new") || rawStage.includes("open") || rawStage.includes("pending")) {
                    stage = "Backlog";
                } else if (rawStage.includes("review") || rawStage.includes("verify") || rawStage.includes("testing")) {
                    stage = "In Review";
                } else if (rawStage.includes("done") || rawStage.includes("closed") || rawStage.includes("resolved") || rawStage.includes("complete")) {
                    stage = "Done";
                }

                const rawPriority = (r.Priority || r.priority || "Medium").toLowerCase();
                let priority: KanbanCard["priority"] = "Medium";
                let priorityColor = "bg-amber-50 text-amber-600 border-amber-200";
                if (rawPriority.includes("urg") || rawPriority.includes("crit")) {
                    priority = "Urgent";
                    priorityColor = "bg-rose-50 text-rose-600 border-rose-200";
                } else if (rawPriority.includes("high")) {
                    priority = "High";
                    priorityColor = "bg-red-50 text-red-600 border-red-200";
                } else if (rawPriority.includes("low")) {
                    priority = "Low";
                    priorityColor = "bg-slate-50 text-slate-600 border-slate-200";
                } else if (stage === "Done") {
                    priority = "Done";
                    priorityColor = "bg-emerald-50 text-emerald-600 border-emerald-200";
                }

                const owner = r.AssignedTo || r.assignedTo || r.Owner || r.owner || r.UserName || r.userName || "Admin";
                const ownerInitials = String(owner).split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase() || "EC";
                const due = r.DueDate || r.dueDate || r.ExpectedDate || r.expectedDate || "Active";

                return {
                    id: String(id),
                    title: String(titleStr),
                    priority,
                    priorityColor,
                    owner: ownerInitials,
                    due: String(due),
                    stage,
                };
            });
        }

        // If rows are aggregated status counts (e.g., Closure status / Service counts from DBT_TotalCallsPIEChart)
        const aggregatedCards: KanbanCard[] = [];
        rows.forEach((r, idx) => {
            const labelKey = Object.keys(r).find((k) => k.toLowerCase().includes("label") || k.toLowerCase().includes("status") || k.toLowerCase().includes("name"));
            const countKey = Object.keys(r).find((k) => k.toLowerCase().includes("count") || k.toLowerCase().includes("value") || typeof r[k] === "number");
            const label = labelKey ? String(r[labelKey]) : `Category ${idx + 1}`;
            const count = countKey ? Number(r[countKey]) || 0 : 1;

            if (label.toLowerCase() === "total") return; // Skip grand total row

            const lower = label.toLowerCase();
            let stage = "In Progress";
            let priority: KanbanCard["priority"] = "Medium";
            let priorityColor = "bg-amber-50 text-amber-600 border-amber-200";

            if (lower.includes("within 24") || lower.includes("resolved") || lower.includes("closed")) {
                stage = "Done";
                priority = "Done";
                priorityColor = "bg-emerald-50 text-emerald-600 border-emerald-200";
            } else if (lower.includes("beyond") || lower.includes("> 5") || lower.includes("critical")) {
                stage = "Backlog";
                priority = "Urgent";
                priorityColor = "bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-300 border-rose-200 dark:border-rose-800";
            } else if (lower.includes("pending") || lower.includes("24 - 48")) {
                stage = "In Review";
                priority = "High";
                priorityColor = "bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-300 border-red-200 dark:border-red-800";
            }

            aggregatedCards.push({
                id: `#CALL-${101 + idx}`,
                title: `${label} (${count} calls)`,
                priority,
                priorityColor,
                owner: "SRV",
                due: `${count} total cases`,
                stage,
            });
        });

        return aggregatedCards;
    }, [rows]);

    const filteredCards = useMemo(() => {
        if (!searchTerm.trim()) return cards;
        const q = searchTerm.toLowerCase();
        return cards.filter((c) => c.title.toLowerCase().includes(q) || c.id.toLowerCase().includes(q) || c.owner.toLowerCase().includes(q));
    }, [cards, searchTerm]);

    const columns = useMemo(() => {
        const cols = [
            { name: "Backlog", badge: "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700", dot: "bg-slate-400" },
            { name: "In Progress", badge: "bg-blue-100 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800", dot: "bg-blue-500" },
            { name: "In Review", badge: "bg-amber-100 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800", dot: "bg-amber-500" },
            { name: "Done", badge: "bg-emerald-100 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800", dot: "bg-emerald-500" },
        ];

        return cols.map((col) => {
            const colCards = filteredCards.filter((c) => c.stage === col.name);
            return {
                ...col,
                count: colCards.length,
                cards: colCards,
            };
        });
    }, [filteredCards]);

    const handleExportExcel = useCallback(() => {
        const exportData = filteredCards.map((c) => ({
            "Card ID": c.id,
            "Title": c.title,
            "Stage": c.stage,
            "Priority": c.priority,
            "Owner": c.owner,
            "Due Date": c.due,
        }));
        exportToExcel(`${title.replace(/\s+/g, "_")}_Kanban`, exportData);
    }, [filteredCards, title]);

    const handleExportPdf = useCallback(async () => {
        const element = document.getElementById(`widget-card-container-${componentId || "kanban"}`);
        if (!element) return;
        await exportToPDF(element, title);
    }, [componentId, title]);

    return (
        <DashboardChartCard
            id={`widget-card-container-${componentId || "kanban"}`}
            title={title}
            headerAction={
                <div className="flex items-center gap-2">
                    <div className="relative">
                        <input
                            type="text"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            placeholder="Search board..."
                            className="px-2 py-0.5 pl-6 text-[11px] rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 focus:outline-none focus:bg-white dark:focus:bg-slate-900 w-28 md:w-36 transition-all"
                        />
                        <FontAwesomeIcon icon={faSearch} className="w-2.5 h-2.5 text-slate-400 absolute left-2 top-2" />
                    </div>
                    <CardBadge variant="info">Kanban Board</CardBadge>
                </div>
            }
            onExportExcel={isExcel ? handleExportExcel : undefined}
            onExportPdf={isPdf ? handleExportPdf : undefined}
            className={className}
            bodyMaxHeight={height}
        >
            {loading ? (
                <div className="h-44 flex items-center justify-center text-xs text-slate-400">Loading board data...</div>
            ) : cards.length === 0 ? (
                <div className="h-44 flex flex-col items-center justify-center text-center text-slate-400 dark:text-slate-500 py-10">
                    <p className="text-xs font-semibold">No data available</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 p-1 select-none">
                    {columns.map((col) => (
                        <div
                            key={col.name}
                            className="bg-slate-50/70 dark:bg-slate-800/50 rounded-xl p-2.5 border border-slate-200/70 dark:border-slate-700/70 flex flex-col min-h-[220px]"
                        >
                            {/* Column Header */}
                            <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-200/60 dark:border-slate-700/60">
                                <div className="flex items-center gap-1.5 min-w-0">
                                    <span className={`w-2 h-2 rounded-full ${col.dot}`} />
                                    <span className="text-[11px] font-bold text-slate-700 dark:text-slate-200 truncate">{col.name}</span>
                                </div>
                                <span className={`text-[10px] font-bold px-1.5 py-0.2 rounded-full border ${col.badge}`}>
                                    {col.count}
                                </span>
                            </div>

                            {/* Cards Stack */}
                            <div className="space-y-2 flex-1 overflow-y-auto max-h-[300px] pr-0.5">
                                {col.cards.length === 0 ? (
                                    <div className="h-24 flex items-center justify-center text-[10px] text-slate-400 italic">
                                        No cards in {col.name}
                                    </div>
                                ) : (
                                    col.cards.map((card) => (
                                        <div
                                            key={card.id}
                                            className="bg-white dark:bg-slate-900 rounded-lg p-2.5 border border-slate-200/80 dark:border-slate-700 shadow-xs hover:shadow-sm hover:border-primary/40 transition-all cursor-pointer"
                                        >
                                            <div className="flex items-center justify-between mb-1.5">
                                                <span className="text-[10px] font-mono font-bold text-slate-400">{card.id}</span>
                                                <span className={`text-[9px] font-bold px-1.5 py-0.2 rounded-full border ${card.priorityColor}`}>
                                                    {card.priority}
                                                </span>
                                            </div>
                                            <p className="text-[11px] font-medium text-slate-800 dark:text-slate-200 leading-snug line-clamp-2">
                                                {card.title}
                                            </p>
                                            <div className="flex items-center justify-between mt-2 pt-1.5 border-t border-slate-100 dark:border-slate-800">
                                                <span className="text-[9px] text-slate-400 font-medium">{card.due}</span>
                                                <span className="w-4 h-4 rounded-full bg-primary/10 dark:bg-blue-500/20 text-primary dark:text-blue-300 text-[9px] font-bold flex items-center justify-center">
                                                    {card.owner}
                                                </span>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </DashboardChartCard>
    );
}
