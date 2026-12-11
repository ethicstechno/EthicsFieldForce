// ─── Section 1: Imports ────────────────────────────────────────────────────────
import { useState, useEffect, useMemo, useCallback } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSearch, faListCheck } from "@fortawesome/free-solid-svg-icons";
import DashboardChartCard, { CardBadge } from "./DashboardChartCard";
import { exportToExcel, exportToPDF } from "../utils/exportUtils";
import { extractWidgetRows, getDashboardWidgetData } from "../services/DashboardService";

// ─── Section 2: Types, Interfaces & Top-Level Constants/Helpers ───────────────
interface TaskItem {
    id: string;
    text: string;
    done: boolean;
    priority: "Urgent" | "High" | "Medium" | "Low";
    priorityColor: string;
    due: string;
    owner: string;
}

interface TaskListWidgetProps {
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

export default function TaskListWidget({
    className = "",
    title = "Task List",
    height = 360,
    componentId,
    isExcel,
    isPdf,
    filterParams,
}: TaskListWidgetProps) {
    const [tasks, setTasks] = useState<TaskItem[]>([]);
    const [searchTerm, setSearchTerm] = useState("");

    // ─── Section 4: useEffect Hooks ─────────────────────────────────────────────
    useEffect(() => {
        if (!componentId) {
            setTasks([]);
            return;
        }
        let cancelled = false;
        getDashboardWidgetData(componentId, filterParams || {})
            .then((res) => {
                if (cancelled) return;
                const rows = extractWidgetRows(res?.data ?? (res as any)?.Data ?? res);
                const mapped: TaskItem[] = (Array.isArray(rows) ? rows : []).map((r: any, idx: number) => {
                    const rawPriority = String(r.priority ?? r.Priority ?? "Medium").toLowerCase();
                    let priority: TaskItem["priority"] = "Medium";
                    let priorityColor = "bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-300 border-amber-200 dark:border-amber-800";
                    if (rawPriority.includes("urg")) {
                        priority = "Urgent";
                        priorityColor = "bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-300 border-rose-200 dark:border-rose-800";
                    } else if (rawPriority.includes("high")) {
                        priority = "High";
                        priorityColor = "bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-300 border-red-200 dark:border-red-800";
                    } else if (rawPriority.includes("low")) {
                        priority = "Low";
                        priorityColor = "bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700";
                    }
                    const doneVal = r.done ?? r.Done ?? r.isCompleted ?? r.IsCompleted;
                    return {
                        id: String(r.id ?? r.Id ?? r.taskId ?? idx + 1),
                        text: String(r.text ?? r.Text ?? r.title ?? r.Title ?? r.description ?? `Task ${idx + 1}`),
                        done: doneVal === true || doneVal === 1 || String(doneVal).toLowerCase() === "completed",
                        priority,
                        priorityColor,
                        due: String(r.due ?? r.Due ?? r.dueDate ?? r.DueDate ?? "-"),
                        owner: String(r.owner ?? r.Owner ?? r.assignedTo ?? r.AssignedTo ?? "FF"),
                    };
                });
                setTasks(mapped);
            })
            .catch(() => {
                if (!cancelled) setTasks([]);
            });
        return () => {
            cancelled = true;
        };
    }, [componentId, filterParams]);

    // ─── Section 5: Handler Functions & Data Preparation ────────────────────────
    const toggleTask = useCallback((id: string) => {
        setTasks((prev) =>
            prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t))
        );
    }, []);

    const filteredTasks = useMemo(() => {
        if (!searchTerm.trim()) return tasks;
        const q = searchTerm.toLowerCase();
        return tasks.filter(
            (t) =>
                t.text.toLowerCase().includes(q) ||
                t.owner.toLowerCase().includes(q) ||
                t.priority.toLowerCase().includes(q)
        );
    }, [tasks, searchTerm]);

    const handleExportExcel = useCallback(() => {
        const exportData = filteredTasks.map((t) => ({
            "Task ID": t.id,
            "Description": t.text,
            "Completed": t.done ? "Yes" : "No",
            "Priority": t.priority,
            "Due Date": t.due,
            "Owner": t.owner,
        }));
        exportToExcel(`${title.replace(/\s+/g, "_")}_Tasks`, exportData);
    }, [filteredTasks, title]);

    const handleExportPdf = useCallback(async () => {
        const element = document.getElementById(`widget-card-container-${componentId || "task-list"}`);
        if (!element) return;
        await exportToPDF(element, title);
    }, [componentId, title]);

    // ─── Section 6: Dynamic Layout & JSX Return ─────────────────────────────────
    return (
        <DashboardChartCard
            id={`widget-card-container-${componentId || "task-list"}`}
            title={title}
            headerAction={
                <div className="flex items-center gap-2">
                    <div className="relative">
                        <input
                            type="text"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            placeholder="Search tasks..."
                            className="px-2 py-0.5 pl-6 text-[11px] rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 focus:outline-none focus:bg-white dark:focus:bg-slate-900 w-28 md:w-36 transition-all"
                        />
                        <FontAwesomeIcon icon={faSearch} className="w-2.5 h-2.5 text-slate-400 absolute left-2 top-2" />
                    </div>
                    <CardBadge variant="info">
                        <span className="flex items-center gap-1">
                            <FontAwesomeIcon icon={faListCheck} className="text-[10px]" />
                            Task List
                        </span>
                    </CardBadge>
                </div>
            }
            onExportExcel={isExcel ? handleExportExcel : undefined}
            onExportPdf={isPdf ? handleExportPdf : undefined}
            className={className}
            bodyMaxHeight={height}
        >
            <div className="w-full bg-white dark:bg-slate-900 select-none p-1">
                {tasks.length === 0 ? (
                    <div className="py-10 flex flex-col items-center justify-center text-center text-xs text-slate-400 dark:text-slate-500 font-semibold">
                        No data available
                    </div>
                ) : (
                    <div className="space-y-2 overflow-y-auto max-h-[300px] pr-1">
                        {filteredTasks.length === 0 ? (
                            <div className="py-8 text-center text-xs text-slate-400 italic">No tasks matching search</div>
                        ) : (
                            filteredTasks.map((task) => (
                                <div
                                    key={task.id}
                                    onClick={() => toggleTask(task.id)}
                                    className={`flex items-center justify-between p-2.5 rounded-xl border transition-all cursor-pointer ${task.done
                                            ? "bg-slate-50/70 dark:bg-slate-800/50 border-slate-200/60 dark:border-slate-700/60 opacity-80"
                                            : "bg-white dark:bg-slate-900 border-slate-200/90 dark:border-slate-800 shadow-xs hover:border-primary/40 hover:bg-slate-50/30 dark:hover:bg-slate-800/70"
                                        }`}
                                >
                                    <div className="flex items-center gap-2.5 min-w-0">
                                        <input
                                            type="checkbox"
                                            checked={task.done}
                                            onChange={() => toggleTask(task.id)}
                                            onClick={(e) => e.stopPropagation()}
                                            className="w-4 h-4 rounded text-primary focus:ring-0 cursor-pointer"
                                        />
                                        <span
                                            className={`text-xs font-medium truncate ${task.done ? "line-through text-slate-400" : "text-slate-800 dark:text-slate-200"
                                                }`}
                                        >
                                            {task.text}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-2 shrink-0">
                                        <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full border ${task.priorityColor}`}>
                                            {task.priority}
                                        </span>
                                        <span className="text-[10px] text-slate-400 font-medium">{task.due}</span>
                                        <span className="w-5 h-5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-[9px] font-bold flex items-center justify-center">
                                            {task.owner}
                                        </span>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                )}
            </div>
        </DashboardChartCard>
    );
}
