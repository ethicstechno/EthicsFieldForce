// ─── Section 1: Imports ────────────────────────────────────────────────────────
import { useState, useEffect, useMemo, useCallback } from "react";
import DashboardChartCard, { CardBadge } from "./DashboardChartCard";
import { getDashboardWidgetData, hasCachedWidgetData, extractWidgetRows } from "../services/DashboardService";
import { exportToExcel, exportToPDF } from "../utils/exportUtils";

// ─── Section 2: Types, Interfaces & Top-Level Constants/Helpers ───────────────
interface KpiItem {
    label: string;
    val: string | number;
    trend: string;
    isUp: boolean;
    color: string;
    bg: string;
}

interface KpiGroupWidgetProps {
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

export default function KpiGroupWidget({
    className = "",
    title = "KPI Group Widget",
    height = 200,
    componentId,
    isExcel,
    isPdf,
    filterParams,
    controlName,
}: KpiGroupWidgetProps) {
    const [rows, setRows] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);

    // ─── Section 4: useEffect Hooks ─────────────────────────────────────────────
    useEffect(() => {
        if (!componentId && !controlName) return;
        if (!hasCachedWidgetData(componentId || 0, filterParams)) {
            setLoading(true);
        }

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

    // ─── Section 5: Handler Functions & Data Preparation ────────────────────────
    const kpis = useMemo<KpiItem[]>(() => {
        if (!rows || rows.length === 0) return [];

        // Try extracting multiple columns from single row or multiple rows
        const themeColors = [
            { color: "text-blue-600 dark:text-blue-400", bg: "bg-blue-50/70 border-blue-200/70 dark:bg-blue-950/25 dark:border-blue-900/40" },
            { color: "text-emerald-600 dark:text-emerald-400", bg: "bg-emerald-50/70 border-emerald-200/70 dark:bg-emerald-950/25 dark:border-emerald-900/40" },
            { color: "text-indigo-600 dark:text-indigo-400", bg: "bg-indigo-50/70 border-indigo-200/70 dark:bg-indigo-950/25 dark:border-indigo-900/40" },
            { color: "text-amber-600 dark:text-amber-400", bg: "bg-amber-50/70 border-amber-200/70 dark:bg-amber-950/25 dark:border-amber-900/40" },
            { color: "text-purple-600 dark:text-purple-400", bg: "bg-purple-50/70 border-purple-200/70 dark:bg-purple-950/25 dark:border-purple-900/40" },
            { color: "text-rose-600 dark:text-rose-400", bg: "bg-rose-50/70 border-rose-200/70 dark:bg-rose-950/25 dark:border-rose-900/40" },
        ];

        // If multiple rows with Label & Value
        const labelKey = Object.keys(rows[0]).find((k) => k.toLowerCase().includes("label") || k.toLowerCase().includes("status") || k.toLowerCase().includes("name"));
        const valueKey = Object.keys(rows[0]).find((k) => k.toLowerCase().includes("value") || k.toLowerCase().includes("count") || k.toLowerCase().includes("amount") || typeof rows[0][k] === "number");

        if (labelKey && valueKey) {
            return rows.slice(0, 6).map((r, i) => {
                const theme = themeColors[i % themeColors.length];
                return {
                    label: String(r[labelKey] || `Metric ${i + 1}`),
                    val: r[valueKey] ?? 0,
                    trend: "+0%",
                    isUp: true,
                    ...theme,
                };
            });
        }

        // Single row with multiple metric columns
        const cols = Object.keys(rows[0]).filter((k) => !["isdeleted", "clientid", "id"].includes(k.toLowerCase()));
        if (cols.length > 1) {
            return cols.slice(0, 6).map((col, i) => {
                const theme = themeColors[i % themeColors.length];
                return {
                    label: col.replace(/([A-Z])/g, " $1").trim(),
                    val: rows[0][col] ?? 0,
                    trend: "+0%",
                    isUp: true,
                    ...theme,
                };
            });
        }

        return [];
    }, [rows]);

    const handleExportExcel = useCallback(() => {
        const exportData = kpis.map((k) => ({
            "Metric": k.label,
            "Value": k.val,
            "Trend": k.trend,
        }));
        exportToExcel(`${title.replace(/\s+/g, "_")}_KPIs`, exportData);
    }, [kpis, title]);

    const handleExportPdf = useCallback(async () => {
        const element = document.getElementById(`widget-card-container-${componentId || "kpi-group"}`);
        if (!element) return;
        await exportToPDF(element, title);
    }, [componentId, title]);

    // ─── Section 6: Dynamic Layout & JSX Return ─────────────────────────────────
    return (
        <DashboardChartCard
            id={`widget-card-container-${componentId || "kpi-group"}`}
            title={title}
            headerAction={<CardBadge variant="info">KPI Group</CardBadge>}
            onExportExcel={isExcel ? handleExportExcel : undefined}
            onExportPdf={isPdf ? handleExportPdf : undefined}
            className={className}
            bodyMaxHeight={height}
        >
            {loading ? (
                <div className="h-28 flex items-center justify-center text-xs text-slate-400">Loading KPI metrics...</div>
            ) : kpis.length === 0 ? (
                <div className="h-28 flex flex-col items-center justify-center text-center text-slate-400 dark:text-slate-500 py-6">
                    <p className="text-xs font-semibold">No data available</p>
                </div>
            ) : (
                <div className="w-full bg-white dark:bg-slate-900 select-none p-1">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5">
                        {kpis.map((kpi, idx) => (
                            <div key={idx} className={`p-3 rounded-xl border ${kpi.bg} flex flex-col justify-between shadow-2xs hover:shadow-xs transition-all`}>
                                <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 truncate">{kpi.label}</span>
                                <div className="flex items-baseline justify-between mt-2">
                                    <span className="text-xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                                        {typeof kpi.val === "number" ? kpi.val.toLocaleString() : kpi.val}
                                    </span>
                                    <span className={`text-[10px] font-bold px-1.5 py-0.2 rounded-full ${kpi.color} bg-white/90 dark:bg-slate-800/90 border border-transparent dark:border-slate-700/60 shadow-2xs`}>
                                        {kpi.trend}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </DashboardChartCard>
    );
}
