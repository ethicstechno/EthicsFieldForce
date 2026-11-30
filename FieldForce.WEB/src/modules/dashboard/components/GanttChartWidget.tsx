import { useCallback, useEffect, useMemo, useState } from "react";
import DashboardChartCard, { CardBadge } from "./DashboardChartCard";
import { exportToExcel, exportToPDF } from "../utils/exportUtils";
import { extractWidgetRows, getDashboardWidgetData } from "../services/DashboardService";

interface GanttTask {
    id: string;
    name: string;
    owner: string;
    status: string;
    progress: number;
    color: string;
    startPct: number;
    widthPct: number;
}

interface GanttChartWidgetProps {
    className?: string;
    title?: string;
    height?: number;
    componentId?: number;
    isExcel?: boolean;
    isPdf?: boolean;
    filterParams?: Record<string, any>;
    formId?: number;
    controlName?: string;
}

const STATUS_COLORS: Record<string, string> = {
    completed: "bg-emerald-500",
    "in progress": "bg-blue-500",
    inprogress: "bg-blue-500",
    scheduled: "bg-amber-500",
    planned: "bg-indigo-500",
};

function getInitials(raw: unknown): string {
    const s = String(raw ?? "").trim();
    if (!s) return "FF";
    if (s.length <= 2) return s.toUpperCase();
    return s
        .split(/\s+/)
        .map((p) => p[0])
        .join("")
        .slice(0, 2)
        .toUpperCase();
}

export default function GanttChartWidget({
    className = "",
    title = "Gantt Timeline Schedule",
    height = 360,
    componentId,
    isExcel,
    isPdf,
    filterParams,
}: GanttChartWidgetProps) {
    const [rawRows, setRawRows] = useState<Record<string, unknown>[]>([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (!componentId) {
            setRawRows([]);
            return;
        }
        let cancelled = false;
        setLoading(true);
        getDashboardWidgetData(componentId, filterParams || {})
            .then((res) => {
                if (cancelled) return;
                const rows = extractWidgetRows(res?.data ?? (res as any)?.Data ?? res);
                setRawRows(Array.isArray(rows) ? rows : []);
            })
            .catch(() => {
                if (!cancelled) setRawRows([]);
            })
            .finally(() => {
                if (!cancelled) setLoading(false);
            });
        return () => {
            cancelled = true;
        };
    }, [componentId, filterParams]);

    const { months, tasks } = useMemo(() => {
        const defaultMonths = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"];
        if (!rawRows.length) {
            return { months: defaultMonths, tasks: [] as GanttTask[] };
        }

        const parsedDates = rawRows
            .map((r) => {
                const s = r.startDate ?? r.StartDate ?? r.fromDate ?? r.FromDate;
                const e = r.endDate ?? r.EndDate ?? r.toDate ?? r.ToDate;
                const st = s ? new Date(String(s)).getTime() : NaN;
                const en = e ? new Date(String(e)).getTime() : NaN;
                return { st, en };
            })
            .filter((d) => !Number.isNaN(d.st) && !Number.isNaN(d.en));

        const minDate = parsedDates.length ? Math.min(...parsedDates.map((d) => d.st)) : 0;
        const maxDate = parsedDates.length ? Math.max(...parsedDates.map((d) => d.en)) : 0;
        const totalSpan = Math.max(1, maxDate - minDate);

        let timelineMonths = defaultMonths;
        if (parsedDates.length && maxDate > minDate) {
            timelineMonths = Array.from({ length: 6 }, (_, i) => {
                const t = new Date(minDate + (totalSpan * i) / 5);
                return t.toLocaleDateString("en-US", { month: "short", day: "numeric" });
            });
        }

        const mapped: GanttTask[] = rawRows.map((row, idx) => {
            const status = String(row.status ?? row.Status ?? row.statusName ?? "Planned");
            const statusKey = status.trim().toLowerCase();
            const progress = Math.min(100, Math.max(0, Number(row.progress ?? row.Progress ?? row.progressPct ?? 0) || 0));

            let startPct = Number(row.startPct ?? row.StartPct);
            let widthPct = Number(row.widthPct ?? row.WidthPct);

            if (Number.isNaN(startPct) || Number.isNaN(widthPct)) {
                const s = row.startDate ?? row.StartDate ?? row.fromDate ?? row.FromDate;
                const e = row.endDate ?? row.EndDate ?? row.toDate ?? row.ToDate;
                const st = s ? new Date(String(s)).getTime() : NaN;
                const en = e ? new Date(String(e)).getTime() : NaN;
                if (!Number.isNaN(st) && !Number.isNaN(en) && maxDate > minDate) {
                    startPct = ((st - minDate) / totalSpan) * 100;
                    widthPct = Math.max(8, ((en - st) / totalSpan) * 100);
                } else {
                    startPct = (idx * 12) % 70;
                    widthPct = 28;
                }
            }

            startPct = Math.min(92, Math.max(0, startPct));
            widthPct = Math.min(100 - startPct, Math.max(6, widthPct));

            return {
                id: String(row.id ?? row.Id ?? row.taskId ?? row.TaskId ?? idx + 1),
                name: String(row.name ?? row.Name ?? row.taskName ?? row.TaskName ?? row.title ?? row.Title ?? `Task ${idx + 1}`),
                owner: getInitials(row.owner ?? row.Owner ?? row.userName ?? row.UserName ?? "FF"),
                status,
                progress,
                color: String(row.color ?? row.Color ?? STATUS_COLORS[statusKey] ?? "bg-indigo-500"),
                startPct,
                widthPct,
            };
        });

        return { months: timelineMonths, tasks: mapped };
    }, [rawRows]);

    const handleExportExcel = useCallback(() => {
        const exportData = tasks.map((t) => ({
            "Task ID": t.id,
            "Task Name": t.name,
            "Owner": t.owner,
            "Status": t.status,
            "Progress (%)": t.progress,
        }));
        exportToExcel(`${title.replace(/\s+/g, "_")}_Gantt`, exportData);
    }, [tasks, title]);

    const handleExportPdf = useCallback(async () => {
        const element = document.getElementById(`widget-card-container-${componentId || "gantt"}`);
        if (!element) return;
        await exportToPDF(element, title);
    }, [componentId, title]);

    return (
        <DashboardChartCard
            id={`widget-card-container-${componentId || "gantt"}`}
            title={title}
            headerAction={<CardBadge variant="info">Gantt Chart</CardBadge>}
            onExportExcel={isExcel ? handleExportExcel : undefined}
            onExportPdf={isPdf ? handleExportPdf : undefined}
            className={className}
            bodyMaxHeight={height}
        >
            {loading ? (
                <div className="h-44 flex flex-col items-center justify-center text-center text-slate-400 dark:text-slate-500 py-10">
                    <p className="text-xs font-semibold">Loading...</p>
                </div>
            ) : tasks.length === 0 ? (
                <div className="h-44 flex flex-col items-center justify-center text-center text-slate-400 dark:text-slate-500 py-10">
                    <p className="text-xs font-semibold">No data available</p>
                </div>
            ) : (
                <div className="w-full bg-white dark:bg-slate-900 select-none p-1">
                    <div className="border border-slate-200/80 dark:border-slate-700 rounded-xl overflow-hidden bg-slate-50/40 dark:bg-slate-800/40">
                        <div className="grid grid-cols-12 text-[10px] font-semibold text-slate-500 dark:text-slate-300 bg-slate-100/90 dark:bg-slate-800 border-b border-slate-200/80 dark:border-slate-700 py-2 px-3">
                            <div className="col-span-5 text-slate-700 dark:text-slate-200">Task Name / Milestone</div>
                            <div className="col-span-7 grid grid-cols-6 text-center">
                                {months.map((m) => (
                                    <span key={m} className="border-l border-slate-200/60 dark:border-slate-700 first:border-0 truncate px-0.5">{m}</span>
                                ))}
                            </div>
                        </div>

                        <div className="divide-y divide-slate-100 dark:divide-slate-800">
                            {tasks.map((t) => (
                                <div key={t.id} className="grid grid-cols-12 items-center px-3 py-2.5 hover:bg-white dark:hover:bg-slate-800/60 transition-colors text-[11px]">
                                    <div className="col-span-5 flex items-center justify-between pr-3">
                                        <div className="flex items-center gap-2 min-w-0">
                                            <span className="w-5 h-5 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 text-[9px] font-bold flex items-center justify-center shrink-0">
                                                {t.owner}
                                            </span>
                                            <span className="font-medium text-slate-800 dark:text-slate-100 truncate" title={t.name}>{t.name}</span>
                                        </div>
                                        <span className="text-[10px] font-bold text-slate-400 shrink-0">{t.progress}%</span>
                                    </div>
                                    <div className="col-span-7 relative h-5 flex items-center px-1">
                                        <div className="absolute inset-0 grid grid-cols-6 pointer-events-none">
                                            {months.map((m) => (
                                                <div key={m} className="border-l border-slate-200/40 dark:border-slate-700/40 first:border-0 h-full" />
                                            ))}
                                        </div>
                                        <div
                                            className={`h-3.5 rounded-full shadow-xs relative overflow-hidden transition-all duration-300 ${t.color}`}
                                            style={{ left: `${t.startPct}%`, width: `${t.widthPct}%` }}
                                            title={`${t.name} (${t.status} - ${t.progress}%)`}
                                        >
                                            <div
                                                className="h-full bg-white/30 rounded-l-full"
                                                style={{ width: `${t.progress}%` }}
                                            />
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </DashboardChartCard>
    );
}
