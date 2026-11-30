// ─── Section 1: Imports ────────────────────────────────────────────────────────
import { useState, useEffect, useMemo, useCallback } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSearch, faFileLines } from "@fortawesome/free-solid-svg-icons";
import DashboardChartCard, { CardBadge } from "./DashboardChartCard";
import { getDashboardWidgetData, extractWidgetRows } from "../services/DashboardService";
import { exportToExcel, exportToPDF } from "../utils/exportUtils";

// ─── Section 2: Types, Interfaces & Top-Level Constants/Helpers ───────────────
interface EmbeddedReportWidgetProps {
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

const EXCLUDED_COLS = new Set(["isdeleted", "createdby", "createddate", "modifiedby", "modifieddate", "clientid"]);

// ─── Section 3: Component Function + State & Hook Declarations ────────────────
export default function EmbeddedReportWidget({
    className = "",
    title = "Embedded Report",
    height = 360,
    componentId,
    isExcel,
    isPdf,
    filterParams,
    controlName,
}: EmbeddedReportWidgetProps) {
    const [searchTerm, setSearchTerm] = useState("");
    const [rows, setRows] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);

    // ─── Section 4: useEffect Hooks ─────────────────────────────────────────────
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

    // ─── Section 5: Handler Functions & Data Preparation ────────────────────────
    const dynamicCols = useMemo(() => {
        if (!rows || rows.length === 0) return [];
        return Object.keys(rows[0]).filter((col) => !EXCLUDED_COLS.has(col.toLowerCase()));
    }, [rows]);

    const filteredRows = useMemo(() => {
        if (!rows || rows.length === 0) return [];
        if (!searchTerm.trim()) return rows;
        const q = searchTerm.toLowerCase();
        return rows.filter((r) =>
            Object.values(r).some((v) => String(v ?? "").toLowerCase().includes(q))
        );
    }, [rows, searchTerm]);

    const handleExportExcel = useCallback(() => {
        exportToExcel(`${title.replace(/\s+/g, "_")}_Report`, filteredRows);
    }, [filteredRows, title]);

    const handleExportPdf = useCallback(async () => {
        const element = document.getElementById(`widget-card-container-${componentId || "embedded-report"}`);
        if (!element) return;
        await exportToPDF(element, title);
    }, [componentId, title]);

    // ─── Section 6: Dynamic Layout & JSX Return ─────────────────────────────────
    return (
        <DashboardChartCard
            id={`widget-card-container-${componentId || "embedded-report"}`}
            title={title}
            headerAction={
                <div className="flex items-center gap-2">
                    <div className="relative">
                        <input
                            type="text"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            placeholder="Search report..."
                            className="px-2 py-0.5 pl-6 text-[11px] rounded-lg border border-slate-200 bg-slate-50 text-slate-700 focus:outline-none focus:bg-white w-28 md:w-36 transition-all"
                        />
                        <FontAwesomeIcon icon={faSearch} className="w-2.5 h-2.5 text-slate-400 absolute left-2 top-2" />
                    </div>
                    <CardBadge variant="info">
                        <span className="flex items-center gap-1">
                            <FontAwesomeIcon icon={faFileLines} className="text-[10px]" />
                            Report
                        </span>
                    </CardBadge>
                </div>
            }
            onExportExcel={isExcel ? handleExportExcel : undefined}
            onExportPdf={isPdf ? handleExportPdf : undefined}
            className={className}
            bodyMaxHeight={height}
        >
            {loading ? (
                <div className="h-44 flex items-center justify-center text-xs text-slate-400">
                    Loading report data...
                </div>
            ) : (
                <div className="w-full bg-white select-none p-1">
                    <div className="border border-slate-200/90 rounded-xl overflow-hidden shadow-xs">
                        <div className="overflow-x-auto max-h-[300px]">
                            <table className="w-full text-[11px] text-left border-collapse">
                                <thead className="bg-slate-50/90 text-slate-700 font-bold border-b border-slate-200 sticky top-0 z-10 backdrop-blur-xs">
                                    <tr>
                                        {dynamicCols.map((col) => (
                                            <th key={col} className="py-2 px-3 font-semibold text-slate-700 whitespace-nowrap">
                                                {col.replace(/([A-Z])/g, " $1").trim()}
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 bg-white">
                                    {filteredRows.length === 0 ? (
                                        <tr>
                                            <td colSpan={Math.max(dynamicCols.length, 1)} className="py-8 text-center text-slate-400">
                                                No report data available
                                            </td>
                                        </tr>
                                    ) : (
                                        filteredRows.map((row, idx) => (
                                            <tr key={idx} className="hover:bg-slate-50/70 transition-colors">
                                                {dynamicCols.map((col) => {
                                                    const val = row[col];
                                                    const strVal = String(val ?? "");
                                                    const lowerVal = strVal.toLowerCase();
                                                    const isStatus = col.toLowerCase().includes("status") || col.toLowerCase().includes("stage");

                                                    if (isStatus) {
                                                        const isClosed = lowerVal.includes("close") || lowerVal.includes("done") || lowerVal.includes("resolved");
                                                        const isPending = lowerVal.includes("pend") || lowerVal.includes("wait");
                                                        const badgeStyle = isClosed
                                                            ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                                            : isPending
                                                                ? "bg-amber-50 text-amber-700 border-amber-200"
                                                                : "bg-blue-50 text-blue-700 border-blue-200";

                                                        return (
                                                            <td key={col} className="py-2 px-3 whitespace-nowrap">
                                                                <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold border ${badgeStyle}`}>
                                                                    {strVal}
                                                                </span>
                                                            </td>
                                                        );
                                                    }

                                                    return (
                                                        <td key={col} className="py-2 px-3 text-slate-700 whitespace-nowrap">
                                                            {strVal}
                                                        </td>
                                                    );
                                                })}
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                        <div className="flex items-center justify-between px-3 py-1.5 bg-slate-50/80 border-t border-slate-200/80 text-[10px] text-slate-500 font-medium">
                            <span>Showing {filteredRows.length} report {filteredRows.length === 1 ? "entry" : "entries"}</span>
                            <span className="font-mono text-slate-400">Analytics Tabular Format</span>
                        </div>
                    </div>
                </div>
            )}
        </DashboardChartCard>
    );
}
