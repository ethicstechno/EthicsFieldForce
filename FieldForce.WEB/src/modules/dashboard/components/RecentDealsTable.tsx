import { useState, useEffect, useCallback, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useMenu } from "../../../menucontext";
import DashboardChartCard from "./DashboardChartCard";
import { getDashboardWidgetData, hasCachedWidgetData, extractWidgetRows } from "../services/DashboardService";
import { exportToExcel, exportToPDF, stripHtml } from "../utils/exportUtils";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faFilter } from "@fortawesome/free-solid-svg-icons";
import DataTableFilter from "../../../common/components/table/DataTableFilter";
import { useDashboardWidgetFilters } from "../hooks/useDashboardWidgetFilters";
import type { DashboardComponentFilter } from "../types/DashboardConfig.types";
import DataTable, { type DataTableColumn } from "../../../common/components/table/DataTable";
import { FormSelect } from "../../../common/components/Forms";

interface RecentProspectsTableProps {
    className?: string;
    title?: string;
    height?: number;
    componentId?: number;
    isExcel?: boolean;
    isPdf?: boolean;
    filterParams?: Record<string, any>;
    isFilterEnabled?: boolean;
    componentFilters?: DashboardComponentFilter[];
    formId?: number;
    drilldownStoreProcedure?: string | null;
}

const RecentProspectsTable = ({
    className = "",
    title = "Recent Prospects",
    height,
    componentId,
    isExcel,
    isPdf,
    isFilterEnabled,
    componentFilters,
    formId,
    filterParams,
    drilldownStoreProcedure,
}: RecentProspectsTableProps) => {

    const navigate = useNavigate();
    const { menuItems } = useMenu();

    const [rows, setRows] = useState<any[]>([]);

    const [searchText, setSearchText] = useState("");
    const [debouncedSearch, setDebouncedSearch] = useState("");
    const [sortField, setSortField] = useState("");
    const [sortDir, setSortDir] = useState<"ASC" | "DESC">("ASC");
    const [pageIndex, setPageIndex] = useState<number>(1);
    const [pageSize, setPageSize] = useState<number>(10);
    const [totalCount, setTotalCount] = useState<number>(0);
    const [loading, setLoading] = useState<boolean>(false);

    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearch(searchText);
        }, 350);
        return () => clearTimeout(timer);
    }, [searchText]);

    const isRowClickable = useCallback((row: any) => {
        if (!row) return false;
        const isDrill =
            row.IsDrilldownEnable === 1 ||
            row.IsDrilldownEnable === "1" ||
            row.isDrilldownEnable === 1 ||
            row.isDrilldownEnable === "1" ||
            row.IsDrilldownEnable === true ||
            row.isDrilldownEnable === true;

        const isRedirect =
            row.IsRedirectEnable === 1 ||
            row.IsRedirectEnable === "1" ||
            row.isRedirectEnable === 1 ||
            row.isRedirectEnable === "1" ||
            row.IsRedirectEnable === true ||
            row.isRedirectEnable === true;

        return (isDrill && !!drilldownStoreProcedure) || (isRedirect && !!(row.RedirectFormId || row.redirectFormId));
    }, [drilldownStoreProcedure]);

    const handleRowClick = (row: any) => {
        if (!row) return;
        const isDrill =
            row.IsDrilldownEnable === 1 ||
            row.IsDrilldownEnable === "1" ||
            row.isDrilldownEnable === 1 ||
            row.isDrilldownEnable === "1" ||
            row.IsDrilldownEnable === true ||
            row.isDrilldownEnable === true;

        const isRedirect =
            row.IsRedirectEnable === 1 ||
            row.IsRedirectEnable === "1" ||
            row.isRedirectEnable === 1 ||
            row.isRedirectEnable === "1" ||
            row.IsRedirectEnable === true ||
            row.isRedirectEnable === true;

        const redirectFormId = Number(row.RedirectFormId || row.redirectFormId || 0);
        const redirectRefId = String(
            row.RedirectRefrenceId ||
            row.redirectRefrenceId ||
            row.RedirectReferenceId ||
            row.redirectReferenceId ||
            ""
        );

        let handled = false;
        if (isDrill && drilldownStoreProcedure) {
            handled = true;
            const nextParams = new URLSearchParams();
            nextParams.append("componentId", String(componentId));
            nextParams.append("drilldownStoreProcedure", drilldownStoreProcedure);

            const rowTitleKey = Object.keys(row).find(
                (k) => k.toLowerCase() === "title"
            );
            const finalTitle = rowTitleKey && row[rowTitleKey]
                ? `${title || "Drilldown"} - ${row[rowTitleKey]}`
                : (title || "Drilldown Details");

            nextParams.append("title", finalTitle);
            nextParams.append("componentTitle", title || "");
            if (formId) {
                nextParams.append("formId", String(formId));
            }

            // Append row values as parameters
            const METADATA_KEYS = [
                "isdrilldownenable",
                "isredirectenable",
                "redirectformid",
                "redirectrefrenceid",
                "redirectreferenceid",
                "totalcount",
                "groupby",
                "othercritarea",
                "othercriteria",
                "title",
                "drilldowncritarea"
            ];

            Object.entries(row).forEach(([k, val]) => {
                const lowerKey = k.toLowerCase();
                const isAllowedMetadata =
                    lowerKey === "groupby" ||
                    lowerKey === "othercriteria" ||
                    lowerKey === "othercritarea" ||
                    lowerKey === "drilldowncritarea" ||
                    lowerKey === "drilldowncriteria";
                if (
                    (!METADATA_KEYS.includes(lowerKey) || isAllowedMetadata) &&
                    val !== null &&
                    val !== undefined &&
                    val !== ""
                ) {
                    if (lowerKey === "groupby") {
                        nextParams.set("groupBy", String(val));
                    } else if (lowerKey === "othercriteria" || lowerKey === "othercritarea") {
                        nextParams.set("otherCriteria", String(val));
                    } else if (lowerKey === "drilldowncritarea" || lowerKey === "drilldowncriteria") {
                        nextParams.set("drilldownCritarea", String(val));
                    } else {
                        nextParams.set(k, String(val));
                    }
                }
            });

            navigate(`/dashboard/drilldown?${nextParams.toString()}`);
        }

        if (!handled && isRedirect && redirectFormId) {
            const findPathByFormId = (items: any[], targetFormId: number): string | null => {
                for (const item of items) {
                    if (Number(item.formId) === targetFormId && item.navigationUrl) {
                        return item.navigationUrl;
                    }
                    if (item.subItems && item.subItems.length > 0) {
                        const p = findPathByFormId(item.subItems, targetFormId);
                        if (p) return p;
                    }
                }
                return null;
            };

            const path = findPathByFormId(menuItems, redirectFormId);
            if (path) {
                const separator = path.includes("?") ? "&" : "?";
                if (redirectRefId === "0" || redirectRefId === "") {
                    navigate(`${path}${separator}formId=${redirectFormId}&fromDrilldown=true`, {
                        state: { fromDrilldown: true },
                    });
                } else {
                    navigate(`${path}${separator}id=${redirectRefId}&formId=${redirectFormId}&fromDrilldown=true`, {
                        state: { fromDrilldown: true },
                    });
                }
            } else {
                // console.warn(`Could not find navigation URL for FormId ${redirectFormId}`);
            }
        }
    };

    const {
        showFilterPanel,
        setShowFilterPanel,
        appliedFilters,
        filtersConfig,
        widgetGroupByFilter,
        cleanGroupByOptions,
        combinedFilterParams: baseCombinedFilterParams,
        missingMandatoryFilters,
        activeFiltersCount,
        handleApplyFilters,
        handleResetFilters,
        handleGroupByChange,
    } = useDashboardWidgetFilters({
        componentId,
        isFilterEnabled,
        componentFilters,
        formId,
        filterParams,
        dropdownMode: "LIST",
    });

    const combinedFilterParams = useMemo(() => {
        const merged: Record<string, any> = { ...baseCombinedFilterParams };
        const criteriaParts = merged.filterCriteria
            ? String(merged.filterCriteria).split(",").map((p) => p.trim()).filter(Boolean)
            : [];

        // Add search text to filterCriteria so SPs parsing filterCriteria can read it
        if (debouncedSearch) {
            criteriaParts.push(`searchText='${debouncedSearch.replace(/'/g, "''")}'`);
        }

        // Add sorting to filterCriteria just in case SP parses sorting from there
        if (sortField) {
            criteriaParts.push(`sortBy='${sortField}'`);
            criteriaParts.push(`sortDirection='${sortDir}'`);
        }

        merged.filterCriteria = criteriaParts.join(",");

        // Add search, sort, and pagination parameters to match both old and new SP signatures
        merged.searchString = debouncedSearch;
        merged.searchText = debouncedSearch;
        merged.sortBy = sortField;
        merged.sortDirection = sortDir;
        merged.pageIndex = pageIndex;
        merged.pageSize = pageSize;

        return merged;
    }, [baseCombinedFilterParams, debouncedSearch, sortField, sortDir, pageIndex, pageSize]);

    useEffect(() => {
        setPageIndex(1);
    }, [debouncedSearch, appliedFilters, filterParams, sortField, sortDir]);

    const combinedFilterParamsStr = useMemo(() => JSON.stringify(combinedFilterParams), [combinedFilterParams]);
    const missingMandatoryFiltersStr = useMemo(() => missingMandatoryFilters.join(","), [missingMandatoryFilters]);

    useEffect(() => {
        if (!componentId) return;
        if (missingMandatoryFilters.length > 0) {
            setRows([]);
            setTotalCount(0);
            return;
        }
        if (!hasCachedWidgetData(componentId, combinedFilterParams)) {
            setLoading(true);
        }
        getDashboardWidgetData(componentId, combinedFilterParams)
            .then((res) => {
                if (res?.code === 200 && res.data) {
                    const data = res.data;
                    const apiRows = extractWidgetRows(data);
                    let total: number = Number(
                        data.tables?.[1]?.[0]?.TotalCount ??
                        data.tables?.[1]?.[0]?.totalCount ??
                        data.Tables?.[1]?.[0]?.TotalCount ??
                        0
                    );

                    if (!total && apiRows.length > 0) {
                        const first = apiRows[0];
                        total = Number(first.TotalCount ?? first.totalCount ?? first.TotalRecords ?? first.totalRecords ?? 0);
                    }

                    setRows(apiRows);
                    setTotalCount(total);
                }
            })
            .catch((err) => {
                console.error("Error fetching prospects:", err);
            })
            .finally(() => {
                setLoading(false);
            });
    }, [componentId, combinedFilterParamsStr, missingMandatoryFiltersStr]);

    const getStatusColor = useCallback((status: string) => {
        if (!status) return "bg-gray-500";
        const s = status.toLowerCase();
        if (s.includes("follow")) return "bg-blue-500";
        if (s.includes("qualif")) return "bg-orange-500";
        if (s.includes("new")) return "bg-gray-500";
        if (s.includes("lost")) return "bg-cyan-500";
        if (s.includes("convert") || s.includes("won")) return "bg-blue-600";
        return "bg-gray-500";
    }, []);

    const getStatusBadgeClass = useCallback((status: string) => {
        if (!status) return "bg-gray-50 dark:bg-slate-800 text-gray-500 dark:text-slate-400 border-gray-200 dark:border-slate-700";
        const s = status.toLowerCase();
        if (s.includes("follow")) return "bg-orange-50 dark:bg-orange-950/40 text-orange-500 dark:text-orange-400 border-orange-200 dark:border-orange-800/40";
        if (s.includes("qualif")) return "bg-purple-50 dark:bg-purple-950/40 text-purple-500 dark:text-purple-400 border-purple-200 dark:border-purple-800/40";
        if (s.includes("new")) return "bg-blue-50 dark:bg-blue-950/40 text-blue-500 dark:text-blue-400 border-blue-200 dark:border-blue-800/40";
        if (s.includes("lost")) return "bg-red-50 dark:bg-red-950/40 text-red-500 dark:text-red-400 border-red-200 dark:border-red-800/40";
        if (s.includes("convert") || s.includes("won")) return "bg-primary/5 dark:bg-primary/20 text-primary dark:text-blue-300 border-primary/10 dark:border-primary/30";
        return "bg-gray-50 dark:bg-slate-800 text-gray-500 dark:text-slate-400 border-gray-200 dark:border-slate-700";
    }, []);

    const METADATA_KEYS_LOWER = useMemo(() => new Set([
        "isdrilldownenable",
        "isredirectenable",
        "redirectformid",
        "redirectrefrenceid",
        "redirectreferenceid",
        "totalcount",
        "totalrecords",
        "groupby",
        "othercritarea",
        "othercriteria",
        "title",
        "drilldowncritarea",
        "cellcolor",
        "rowcolor",
        "bgcolor",
        "backgroundcolor"
    ]), []);

    const columns: DataTableColumn<any>[] = useMemo(() => {
        if (!rows || rows.length === 0) {
            return [
                { header: "Prospect", key: "ProspectName", label: "Prospect", sortable: true },
                { header: "Vertical", key: "Vertical", label: "Vertical", sortable: true },
                { header: "Representative", key: "Representative", label: "Representative", sortable: false },
                { header: "Status", key: "Status", label: "Status", sortable: true },
                { header: "Date", key: "EnquiryDate", label: "Date", sortable: true },
            ];
        }

        const firstRow = rows[0];
        const keys = Object.keys(firstRow).filter((k) => !METADATA_KEYS_LOWER.has(k.toLowerCase()));

        const isMockProspectTable =
            keys.length <= 6 &&
            keys.includes("Vertical") &&
            keys.includes("Representative") &&
            keys.every((k) =>
                ["prospectname", "vertical", "representative", "status", "enquirydate", "createddate"].includes(k.toLowerCase())
            );

        if (isMockProspectTable) {
            return [
                {
                    header: "Prospect",
                    key: "ProspectName",
                    label: "Prospect",
                    sortable: true,
                    render: (_val: any, row: any) => {
                        const name = row.ProspectName ?? row.prospectName ?? row.CustomerName ?? row.customerName ?? row.Name ?? row.name ?? "";
                        const status = row.Status ?? row.status ?? "";
                        const color = getStatusColor(status);
                        return (
                            <div className="flex items-center gap-3">
                                <div className={`w-6 h-6 rounded-md flex items-center justify-center text-white text-[10px] font-bold flex-shrink-0 ${color}`}>
                                    {(name || "").charAt(0)}
                                </div>
                                <span className="text-[13px] font-medium text-gray-700">{name}</span>
                            </div>
                        );
                    }
                },
                {
                    header: "Vertical",
                    key: "Vertical",
                    label: "Vertical",
                    sortable: true,
                    render: (_val: any, row: any) => {
                        const val = row.Vertical ?? row.vertical ?? row.Industry ?? row.industry ?? "—";
                        return <span className="text-[12px] text-gray-500 font-medium">{val}</span>;
                    }
                },
                {
                    header: "Representative",
                    key: "Representative",
                    label: "Representative",
                    sortable: false,
                    render: (_val: any, row: any) => {
                        const val = row.Representative ?? row.representative ?? row.Rep ?? row.rep ?? row.AssignedTo ?? row.assignedTo ?? "—";
                        return <span className="text-[12px] text-gray-500 font-medium">{val}</span>;
                    }
                },
                {
                    header: "Status",
                    key: "Status",
                    label: "Status",
                    sortable: true,
                    render: (_val: any, row: any) => {
                        const status = row.Status ?? row.status ?? "";
                        const badge = getStatusBadgeClass(status);
                        return (
                            <span className={`px-4 py-1 rounded-full text-[10px] font-bold border ${badge}`}>
                                {status || "—"}
                            </span>
                        );
                    }
                },
                {
                    header: "Date",
                    key: "EnquiryDate",
                    label: "Date",
                    sortable: true,
                    render: (_val: any, row: any) => {
                        const date = row.EnquiryDate ?? row.enquiryDate ?? row.Date ?? row.date ?? row.CreatedDate ?? row.createdDate ?? "—";
                        return <span className="text-[12px] text-gray-500 font-medium italic">{date}</span>;
                    }
                },
            ];
        }

        return keys.map((key) => {
            const formattedLabel = key.replace(/([A-Z])/g, " $1").trim();
            const lowerKey = key.toLowerCase();

            // Smart width & minWidth based on column type
            let colWidth: string | undefined = undefined;
            let colMinWidth = "110px";

            if (lowerKey === "id" || lowerKey.endsWith("id") || lowerKey === "srno" || lowerKey === "rowindex" || lowerKey === "rownum") {
                colWidth = "70px";
                colMinWidth = "65px";
            } else if (lowerKey.includes("status") || lowerKey === "aging" || lowerKey === "type") {
                colWidth = "120px";
                colMinWidth = "105px";
            } else if (lowerKey.includes("date") || lowerKey.includes("time")) {
                colWidth = "140px";
                colMinWidth = "130px";
            } else if (lowerKey.includes("no") || lowerKey.includes("code") || lowerKey.includes("number")) {
                colWidth = "140px";
                colMinWidth = "120px";
            } else if (lowerKey.includes("name") || lowerKey.includes("category")) {
                colWidth = "165px";
                colMinWidth = "140px";
            }

            return {
                header: formattedLabel,
                key,
                label: formattedLabel,
                sortable: true,
                width: colWidth,
                minWidth: colMinWidth,
                render: (_val: any, row: any) => {
                    const val = row[key];
                    if (val === null || val === undefined || val === "") {
                        return <span className="text-[12px] text-gray-400">—</span>;
                    }

                    const strVal = String(val);

                    // 1. If SP sent HTML markup (e.g. <span style="...">...</span>), render it directly as HTML!
                    if (typeof val === "string" && /<[a-z][\s\S]*>/i.test(strVal)) {
                        return <span className="text-[12px] inline-flex items-center" dangerouslySetInnerHTML={{ __html: strVal }} />;
                    }

                    // 2. If it's a status column and plain text, apply status badge styling
                    if (lowerKey === "status" || lowerKey.endsWith("status") || lowerKey.includes("status")) {
                        const badge = getStatusBadgeClass(strVal);
                        return (
                            <span className={`px-3 py-0.5 rounded-full text-[10px] font-bold border ${badge}`}>
                                {strVal || "—"}
                            </span>
                        );
                    }

                    // 3. Customer / Prospect name avatar
                    if (lowerKey === "prospectname" || lowerKey === "customername" || lowerKey === "customer") {
                        const statusStr = String(row.Status || row.status || row.TicketStatus || "");
                        const color = getStatusColor(statusStr);
                        return (
                            <div className="flex items-center gap-2.5">
                                <div className={`w-5.5 h-5.5 rounded-md flex items-center justify-center text-white text-[10px] font-bold flex-shrink-0 ${color}`}>
                                    {strVal.charAt(0).toUpperCase()}
                                </div>
                                <span className="text-[12px] font-medium text-gray-700">{strVal}</span>
                            </div>
                        );
                    }

                    return (
                        <span
                            className="text-[12px] text-gray-600 dark:text-slate-300"
                            title={strVal}
                            style={{
                                display: "-webkit-box",
                                WebkitBoxOrient: "vertical",
                                WebkitLineClamp: 3,
                                overflow: "hidden",
                                wordBreak: "break-word",
                            }}
                        >
                            {strVal}
                        </span>
                    );
                }
            };
        });
    }, [rows, getStatusColor, getStatusBadgeClass, METADATA_KEYS_LOWER]);

    const handleExportExcel = useCallback(() => {
        const excelData = rows.map((r) => {
            const cleanRow: Record<string, any> = {};
            Object.keys(r).forEach((k) => {
                if (!METADATA_KEYS_LOWER.has(k.toLowerCase())) {
                    cleanRow[k.replace(/([A-Z])/g, " $1").trim()] = stripHtml(r[k]);
                }
            });
            return cleanRow;
        });
        exportToExcel(title || "Dashboard Table", excelData);
    }, [rows, title, METADATA_KEYS_LOWER]);

    const handleExportPdf = useCallback(async () => {
        const element = document.getElementById(`widget-card-container-${componentId}`);
        if (!element) return;
        await exportToPDF(element, title || "Recent Prospects");
    }, [componentId, title]);

    const resolvedTitle = useMemo(() => {
        let base = title || "Recent Prospects";
        const grp = combinedFilterParams["groupBy"] || combinedFilterParams["GroupBy"];
        if (grp && base.includes("{GroupBy}")) {
            base = base.replace(/{GroupBy}/gi, String(grp));
        }
        return base;
    }, [title, combinedFilterParams]);

    const headerAction = (
        <div className="flex items-center gap-1.5 w-full min-w-0">
            {widgetGroupByFilter && cleanGroupByOptions.length > 0 && (
                <div className="w-44 max-sm:w-auto max-sm:flex-1 max-sm:min-w-0 min-w-[100px] max-w-[190px]">
                    <FormSelect
                        value={String(appliedFilters[widgetGroupByFilter.key] ?? appliedFilters["groupBy"] ?? combinedFilterParams["groupBy"] ?? widgetGroupByFilter.defaultValue ?? "0")}
                        onChange={handleGroupByChange}
                        options={cleanGroupByOptions}
                        placeholder={widgetGroupByFilter.label ? `${widgetGroupByFilter.label}: Default` : "Group By: Default"}
                        showSearch={cleanGroupByOptions.length > 5}
                        showPlaceholderOption={false}
                        className="text-[11px] [&_[tabindex]]:!py-1 [&_[tabindex]]:!px-2.5 [&_[tabindex]]:!min-h-[28px] [&_[tabindex]]:!h-7 [&_[tabindex]]:!text-[11px] [&_[tabindex]]:!font-semibold [&_[tabindex]]:!rounded-lg [&_[tabindex]]:!border-gray-200 dark:[&_[tabindex]]:!border-slate-700 dark:[&_[tabindex]]:!bg-slate-800 dark:[&_[tabindex]]:!text-slate-200 dark:[&_[tabindex]]:hover:!bg-slate-700/80 [&>div:last-child]:!py-1 [&>div:last-child]:!px-2.5 [&>div:last-child]:!min-h-[28px] [&>div:last-child]:!h-7 [&>div:last-child]:!text-[11px] [&>div:last-child]:!font-semibold [&>div:last-child]:!rounded-lg [&>div:last-child]:!border-gray-200 dark:[&>div:last-child]:!border-slate-700 dark:[&>div:last-child]:!bg-slate-800 dark:[&>div:last-child]:!text-slate-200 dark:[&>div:last-child]:hover:!bg-slate-700/80"
                    />
                </div>
            )}
            {/* Search Input Bar in Header Row */}
            <div className="relative w-44 max-sm:w-auto max-sm:flex-1 max-sm:min-w-0">
                <span className="absolute inset-y-0 left-0 flex items-center pl-2.5 pointer-events-none text-gray-400">
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                </span>
                <input
                    type="text"
                    className="w-full pl-8 pr-7 py-1 text-[11px] bg-gray-50 dark:bg-slate-800/80 border border-gray-200 dark:border-slate-700 rounded-full focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary transition-all text-gray-700 dark:text-slate-200 placeholder-gray-400 dark:placeholder-slate-500 shadow-sm"
                    placeholder="Search prospects..."
                    value={searchText}
                    onChange={(e) => setSearchText(e.target.value)}
                />
                {searchText && (
                    <button
                        onClick={() => setSearchText("")}
                        className="absolute inset-y-0 right-0 flex items-center pr-2 text-gray-400 hover:text-gray-600 dark:hover:text-slate-200"
                    >
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                )}
            </div>

            {isFilterEnabled && (
                <button
                    onClick={() => setShowFilterPanel(true)}
                    className={`w-6 h-6 shrink-0 rounded-full flex items-center justify-center transition-all relative ${activeFiltersCount > 0
                        ? "bg-primary/10 text-primary hover:bg-primary/20"
                        : "text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-800 hover:text-gray-600 dark:hover:text-slate-200"
                        }`}
                    title="Filter Data"
                >
                    <FontAwesomeIcon icon={faFilter} className="w-3 h-3" />
                    {activeFiltersCount > 0 && (
                        <span className="absolute -top-1 -right-1 bg-primary text-white text-[8px] font-bold rounded-full w-3.5 h-3.5 flex items-center justify-center scale-90 border border-white">
                            {activeFiltersCount}
                        </span>
                    )}
                </button>
            )}
            {/* <button className="px-3 py-1 rounded-full border border-gray-100 dark:border-slate-800 text-[11px] font-semibold text-gray-500 dark:text-slate-400 hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors">
                View all
            </button> */}
        </div>
    );

    return (
        <>
            <DashboardChartCard
                id={`widget-card-container-${componentId}`}
                title={resolvedTitle}
                className={className}
                headerAction={headerAction}
                bodyMaxHeight={height}
                bodyClassName="overflow-hidden"
                showMenu={!!(isExcel || isPdf)}
                onExportExcel={isExcel ? handleExportExcel : undefined}
                onExportPdf={isPdf ? handleExportPdf : undefined}
            >
                {missingMandatoryFilters.length > 0 ? (
                    <div className="flex flex-col items-center justify-center py-10 px-4 text-center bg-slate-50/80 rounded-xl border border-dashed border-amber-300 gap-1.5 my-2">
                        <div className="w-8 h-8 rounded-full bg-amber-100 flex items-center justify-center text-amber-600 font-bold text-sm">
                            ⚠️
                        </div>
                        <h4 className="text-xs font-semibold text-slate-800">Required Filters Missing</h4>
                        <p className="text-[11px] text-slate-500 max-w-xs">
                            Please set value for: <span className="font-semibold text-amber-700">{missingMandatoryFilters.join(", ")}</span>
                        </p>
                        {isFilterEnabled && (
                            <button
                                type="button"
                                onClick={() => setShowFilterPanel(true)}
                                className="mt-1 px-3 py-1 text-[11px] font-semibold text-white bg-primary hover:bg-primary/90 rounded-lg shadow-sm transition-all"
                            >
                                Open Filter Panel
                            </button>
                        )}
                    </div>
                ) : (
                    <DataTable
                        className="w-full min-w-0 max-w-full flex-1 flex flex-col justify-between overflow-hidden"
                        columns={columns}
                        data={rows}
                        serverSide={true}
                        totalItems={totalCount || rows.length}
                        currentPage={pageIndex}
                        rowsPerPage={pageSize}
                        onPageChange={(page) => setPageIndex(page)}
                        onRowsPerPageChange={(size) => {
                            setPageSize(size);
                            setPageIndex(1);
                        }}
                        onSort={(field, dir) => {
                            setSortField(field);
                            setSortDir(dir === "asc" ? "ASC" : "DESC");
                        }}
                        showSearch={false}
                        showFilter={false}
                        showColumns={false}
                        loading={loading}
                        maxHeight={height ? `${Math.max(140, height - 60)}px` : undefined}
                        onRowClick={(row) => isRowClickable(row) && handleRowClick(row)}
                    />
                )}
            </DashboardChartCard>
            <DataTableFilter
                isOpen={showFilterPanel}
                onClose={() => setShowFilterPanel(false)}
                onApply={handleApplyFilters}
                onReset={handleResetFilters}
                filtersConfig={filtersConfig}
                initialFilters={appliedFilters}
            />
        </>
    );
};

export default RecentProspectsTable;
