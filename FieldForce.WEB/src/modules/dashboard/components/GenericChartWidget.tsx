import { useState, useEffect, useMemo, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useMenu } from "../../../menucontext";
import { Chart as ChartJS } from "chart.js";
import DashboardChartCard from "./DashboardChartCard";
import DynamicChart, { normalizeChartType } from "./DynamicChart";
import ChartTypeDropdown from "./ChartTypeDropdown";
import { getDashboardWidgetData, hasCachedWidgetData, getCachedWidgetData } from "../services/DashboardService";
import Modal from "../../../common/components/Modal";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faExpand, faFileExcel, faFilePdf, faEye, faEyeSlash, faFilter } from "@fortawesome/free-solid-svg-icons";
import { exportToExcel as utilsExportExcel, exportToPDF as utilsExportPDF } from "../utils/exportUtils";
import DataTableFilter from "../../../common/components/table/DataTableFilter";
import { FormSelect } from "../../../common/components/Forms";
import type { DashboardComponentFilter, ChartConfigSettings } from "../types/DashboardConfig.types";
import { DEFAULT_CHART_CONFIG, COLOR_THEMES } from "../types/DashboardConfig.types";
import { useDashboardWidgetFilters } from "../hooks/useDashboardWidgetFilters";
import { useTheme } from "../../../contexts/ThemeContext";


// Helper to convert hex to RGBA
function hexToRGBA(hex: string, alpha: number) {
    if (!hex || typeof hex !== "string" || !hex.startsWith("#")) {
        return hex;
    }
    const cleanHex = hex.replace("#", "");
    let r = 0, g = 0, b = 0;
    if (cleanHex.length === 3) {
        r = parseInt(cleanHex[0] + cleanHex[0], 16);
        r = parseInt(cleanHex[0] + cleanHex[0], 16);
        g = parseInt(cleanHex[1] + cleanHex[1], 16);
        b = parseInt(cleanHex[2] + cleanHex[2], 16);
    } else if (cleanHex.length >= 6) {
        r = parseInt(cleanHex.substring(0, 2), 16);
        g = parseInt(cleanHex.substring(2, 4), 16);
        b = parseInt(cleanHex.substring(4, 6), 16);
    }
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

const METADATA_KEYS = [
    "isdrilldownenable",
    "isredirectenable",
    "redirectformid",
    "redirectrefrenceid",
    "redirectreferenceid",
    "drilldownstoreprocedure",
    "totalcount",
    "totalrecords",
    "groupby",
    "othercritarea",
    "othercriteria",
    "drilldowncritarea",
    "componenttitle",
    "filterfield",
    "filter_field",
    "filtervalue",
    "filter_value",
    "iconpath",
    "icon",
    "sortorder",
    "sort_order",
    "displayorder",
    "display_order",
    "valueseqno",
    "seqno",
    "seq_no",
    "rowindex",
    "rownum",
    "row_num"
];

const isMetadataTable = (row: any) => {
    if (!row || typeof row !== "object") return false;
    const keys = Object.keys(row).map(k => k.toLowerCase());
    const allowedMetadataKeys = [
        ...METADATA_KEYS,
        "id",
        "formid",
        "status",
        "message"
    ];
    return keys.every(k => allowedMetadataKeys.includes(k));
};

const extractRowsFromWidgetData = (data: any): any[] => {
    if (!data) return [];
    if (Array.isArray(data)) return data;

    let allTables: any[][] = [];
    if (data.tables && Array.isArray(data.tables)) {
        allTables = data.tables;
    } else if (data.Tables && Array.isArray(data.Tables)) {
        allTables = data.Tables;
    } else if (data && typeof data === "object") {
        const sortedKeys = Object.keys(data).sort((a, b) => {
            const aNum = parseInt(a.replace(/\D/g, "")) || 0;
            const bNum = parseInt(b.replace(/\D/g, "")) || 0;
            return aNum - bNum;
        });
        sortedKeys.forEach((k) => {
            if (Array.isArray(data[k])) {
                allTables.push(data[k]);
            }
        });
    }

    let selectedTable: any[] = [];
    for (const tbl of allTables) {
        if (tbl && tbl.length > 0) {
            if (!isMetadataTable(tbl[0])) {
                selectedTable = tbl;
                break;
            }
        }
    }

    if (selectedTable.length === 0 && allTables.length > 0) {
        if (!isMetadataTable(allTables[0])) {
            selectedTable = allTables[0];
        }
    }

    return selectedTable;
};

const getChartTypeFromComponentTypeId = (typeId?: number): string | undefined => {
    if (!typeId) return undefined;
    switch (typeId) {
        case 3: return "bar";
        case 4: return "line";
        case 5: return "area";
        case 6: return "pie";
        case 7: return "doughnut";
        case 8: return "funnel";
        case 9: return "gauge";
        default: return undefined;
    }
};

interface GenericChartWidgetProps {
    controlName: string;
    chartType?: string;           // from DB — initial type
    className?: string;
    title?: string;
    isFullscreen?: boolean;
    isExcel?: boolean;
    isPdf?: boolean;
    componentId?: number;
    height?: number;
    isFilterEnabled?: boolean;
    componentFilters?: DashboardComponentFilter[];
    formId?: number;
    drilldownStoreProcedure?: string | null;
    componentTypeId?: number;
    refreshIntervalSecond?: number;
    filterParams?: Record<string, any>;
    chartConfig?: Partial<ChartConfigSettings>;
    onChartTypeChange?: (type: string) => void;
}

export default function GenericChartWidget({
    controlName,
    chartType,         // DB-driven initial type
    className = "",
    title,
    isFullscreen,
    isExcel,
    isPdf,
    componentId,
    height,
    isFilterEnabled,
    componentFilters,
    formId,
    drilldownStoreProcedure,
    componentTypeId,
    refreshIntervalSecond,
    filterParams,
    chartConfig: chartConfigProp,
    onChartTypeChange,
}: GenericChartWidgetProps) {
    const key = controlName.toLowerCase();
    const navigate = useNavigate();
    const { menuItems } = useMenu();
    const { isDark } = useTheme();

    const effectiveConfig = useMemo<ChartConfigSettings>(() => {
        let savedConfig: Partial<ChartConfigSettings> = {};
        if (componentId) {
            try {
                const raw = localStorage.getItem(`ec_chart_config_${componentId}`);
                if (raw) savedConfig = JSON.parse(raw);
            } catch { }
        }
        return {
            ...DEFAULT_CHART_CONFIG,
            ...savedConfig,
            ...(chartConfigProp || {}),
        };
    }, [componentId, chartConfigProp]);

    // Detect default type from saved config, props, or componentTypeId
    const detectedType = useMemo(() => {
        if (componentTypeId === 9 || chartType?.toLowerCase() === "gauge" || chartType?.toLowerCase() === "gauge chart") {
            return "gauge";
        }
        const customType =
            effectiveConfig.chartType && effectiveConfig.chartType !== "bar"
                ? effectiveConfig.chartType
                : (chartType && chartType !== "bar" ? chartType : (effectiveConfig.chartType || chartType));
        if (customType) {
            return normalizeChartType(customType, "bar");
        }
        if (componentTypeId) {
            const mapped = getChartTypeFromComponentTypeId(componentTypeId);
            if (mapped) return mapped;
        }
        if (key.includes("progressiveline") || key.includes("progressive-line") || key.includes("progressive")) return "progressiveline";
        if (key.includes("area")) return "area";
        if (key.includes("line")) return "line";
        if (key.includes("pie")) return "pie";
        if (key.includes("half") && (key.includes("doughnut") || key.includes("donut"))) return "halfdoughnut";
        if (key.includes("halfdoughnut") || key.includes("halfdonut")) return "halfdoughnut";
        if (key.includes("doughnut") || key.includes("donut")) return "doughnut";
        if (key.includes("gauge") || key.includes("speedometer")) return "gauge";
        if (key.includes("radar")) return "radar";
        if (key.includes("polar")) return "polararea";
        if (key.includes("funnel")) return "funnel";
        if (key.includes("horizontal")) return "horizontal-bar";
        if (key.includes("revenue")) return "line";
        if (key.includes("satisfaction")) return "doughnut";
        if (key.includes("trend")) return "line";
        if (key.includes("billing")) return "line";
        if (key.includes("followup")) return "line";
        return "bar";
    }, [key, chartType, componentTypeId, effectiveConfig.chartType]);

    // ← User can switch chart type interactively
    const [activeType, setActiveType] = useState(detectedType);

    const [showLegend, setShowLegend] = useState(() => {
        return effectiveConfig.showLegend;
    });

    const [rows, setRows] = useState<any[]>(() => {
        if (!componentId) return [];
        const initialParams = {
            ...filterParams,
            formId: formId || filterParams?.formId,
            filterCriteria: filterParams?.filterCriteria || "",
        };
        const cached = getCachedWidgetData(componentId, initialParams);
        if (cached && cached.data) {
            return extractRowsFromWidgetData(cached.data);
        }
        return [];
    });
    const [loading, setLoading] = useState<boolean>(() => {
        if (!componentId) return false;
        const initialParams = {
            ...filterParams,
            formId: formId || filterParams?.formId,
            filterCriteria: filterParams?.filterCriteria || "",
        };
        return !hasCachedWidgetData(componentId, initialParams);
    });
    const [isFullscreenOpen, setIsFullscreenOpen] = useState(false);
    const [tableSearchTerm, setTableSearchTerm] = useState("");

    const {
        showFilterPanel,
        setShowFilterPanel,
        appliedFilters,
        filtersConfig,
        widgetGroupByFilter,
        cleanGroupByOptions,
        combinedFilterParams,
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

    const labelKeys = useMemo(() => {
        if (!rows || rows.length === 0) return [];
        const keys = Object.keys(rows[0]);

        // 0. If groupBy is specified, match the label key for that grouping
        const grp = (combinedFilterParams.groupBy || combinedFilterParams.GroupBy || combinedFilterParams.groupby || "").toLowerCase();
        if (grp) {
            if (grp.includes("state")) {
                const matchedState = keys.find(k => {
                    const lk = k.toLowerCase().replace(/[\s_-]/g, "");
                    return lk === "state" || lk === "statename";
                });
                if (matchedState && rows.some(r => r[matchedState] !== null && r[matchedState] !== undefined && String(r[matchedState]).trim() !== "")) {
                    return [matchedState];
                }
                const matchedTitle = keys.find(k => k.toLowerCase() === "title");
                if (matchedTitle && rows.some(r => r[matchedTitle] !== null && r[matchedTitle] !== undefined && String(r[matchedTitle]).trim() !== "")) {
                    return [matchedTitle];
                }
            } else if (grp.includes("party") || grp.includes("account")) {
                const matchedParty = keys.find(k => {
                    const lk = k.toLowerCase().replace(/[\s_-]/g, "");
                    return lk === "partyname" || lk === "accountname" || lk === "customername" || lk === "party";
                });
                if (matchedParty && rows.some(r => r[matchedParty] !== null && r[matchedParty] !== undefined && String(r[matchedParty]).trim() !== "")) {
                    return [matchedParty];
                }
                const matchedTitle = keys.find(k => k.toLowerCase() === "title");
                if (matchedTitle && rows.some(r => r[matchedTitle] !== null && r[matchedTitle] !== undefined && String(r[matchedTitle]).trim() !== "")) {
                    return [matchedTitle];
                }
            } else if (grp.includes("date")) {
                const matchedDate = keys.find(k => {
                    const lk = k.toLowerCase().replace(/[\s_-]/g, "");
                    return lk === "documentdate" || lk === "date" || lk === "datewise";
                });
                if (matchedDate && rows.some(r => r[matchedDate] !== null && r[matchedDate] !== undefined && String(r[matchedDate]).trim() !== "")) {
                    return [matchedDate];
                }
                const matchedTitle = keys.find(k => k.toLowerCase() === "title");
                if (matchedTitle && rows.some(r => r[matchedTitle] !== null && r[matchedTitle] !== undefined && String(r[matchedTitle]).trim() !== "")) {
                    return [matchedTitle];
                }
            } else if (grp.includes("month")) {
                const matchedMonth = keys.find(k => {
                    const lk = k.toLowerCase().replace(/[\s_-]/g, "");
                    return lk === "monthname" || lk === "month";
                });
                if (matchedMonth && rows.some(r => r[matchedMonth] !== null && r[matchedMonth] !== undefined && String(r[matchedMonth]).trim() !== "")) {
                    return [matchedMonth];
                }
                const matchedTitle = keys.find(k => k.toLowerCase() === "title");
                if (matchedTitle && rows.some(r => r[matchedTitle] !== null && r[matchedTitle] !== undefined && String(r[matchedTitle]).trim() !== "")) {
                    return [matchedTitle];
                }
            }
        }

        // 1. If Title exists and rows have it, use Title (in SPs, Title represents the active grouping dimension)
        const matchedTitle = keys.find(k => k.toLowerCase() === "title");
        if (matchedTitle && rows.some(r => r[matchedTitle] !== null && r[matchedTitle] !== undefined && String(r[matchedTitle]).trim() !== "")) {
            return [matchedTitle];
        }

        // 2. Try to find keys explicitly matching known category/label names in priority order
        const preferredLabelKeys = [
            "stagename", "stage", "categoryname", "category", "label",
            "statename", "state", "partyname", "accountname", "customername", "name",
            "subject", "requestno", "metricname", "monthname", "month", "year", "quarter", "day", "status", "cityname", "city", "country"
        ];

        for (const pref of preferredLabelKeys) {
            const matchedKey = keys.find(k => k.toLowerCase().replace(/[\s_-]/g, "") === pref);
            if (matchedKey && rows.some(r => r[matchedKey] !== null && r[matchedKey] !== undefined && String(r[matchedKey]).trim() !== "")) {
                return [matchedKey];
            }
        }

        // 3. Try to find keys starting with "label" (case-insensitive)
        const explicitLabels = keys.filter(k => k.toLowerCase().startsWith("label"));
        if (explicitLabels.length > 0) {
            return explicitLabels;
        }

        // 4. Fallback to finding the first string column that is not a color or metadata
        const fallbackLabel = keys.find(k => {
            const lower = k.toLowerCase().replace(/[\s_-]/g, "");
            return typeof rows[0][k] === "string"
                && !lower.includes("color")
                && !lower.includes("colour")
                && !lower.includes("icon")
                && !lower.endsWith("id")
                && !METADATA_KEYS.some(m => lower === m.replace(/[\s_-]/g, ""));
        }) || keys.find(k => !METADATA_KEYS.includes(k.toLowerCase())) || keys[0];

        return fallbackLabel ? [fallbackLabel] : [];
    }, [rows, combinedFilterParams]);

    const labelKey = labelKeys[0] || "";

    const dataKeys = useMemo(() => {
        if (!rows || rows.length === 0) return [];
        const keys = Object.keys(rows[0]);

        // 1. Prioritize explicit metrics like stagecount, count, total, amount, value
        const preferredMetricKeys = [
            "stagecount", "count", "leadcount", "servicecount", "totalcount",
            "amount", "totalamount", "revenue", "sales", "qty", "quantity", "value"
        ];

        const matchedPreferred = keys.filter(k => {
            const lk = k.toLowerCase().replace(/[\s_-]/g, "");
            return preferredMetricKeys.includes(lk) && rows.some(r => r[k] !== null && r[k] !== undefined && !isNaN(Number(r[k])) && String(r[k]).trim() !== "");
        });
        if (matchedPreferred.length > 0) return matchedPreferred;

        let dKeys = keys.filter(k => {
            const lower = k.toLowerCase();
            return lower.startsWith("value") && !lower.includes("seq") && !lower.includes("id");
        });

        if (dKeys.length === 0) {
            dKeys = keys.filter(k => {
                const lower = k.toLowerCase().replace(/[\s_-]/g, "");
                return k !== labelKey
                    && rows.some(r => r[k] !== null && r[k] !== undefined && !isNaN(Number(r[k])) && String(r[k]).trim() !== "")
                    && !lower.endsWith("id")
                    && lower !== "id"
                    && lower !== "index"
                    && lower !== "order"
                    && lower !== "sortorder"
                    && lower !== "displayorder"
                    && lower !== "rowindex"
                    && lower !== "rownum"
                    && lower !== "row_number"
                    && lower !== "filtervalue"
                    && lower !== "valueseqno"
                    && lower !== "seqno"
                    && lower !== "active" && lower !== "isactive" && lower !== "is_active"
                    && lower !== "deleted" && lower !== "isdeleted" && lower !== "is_deleted"
                    && !METADATA_KEYS.some(m => lower === m.replace(/[\s_-]/g, ""));
            });
        }
        return dKeys;
    }, [rows, labelKey]);

    const handleDrilldownClick = useCallback((row: any) => {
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
            const rowTitleKey = row ? Object.keys(row).find(
                (k) => k.toLowerCase() === "title"
            ) : undefined;
            const finalTitle = rowTitleKey && row[rowTitleKey]
                ? `${title || "Drilldown"} - ${row[rowTitleKey]}`
                : (title || "Drilldown Details");
            nextParams.append("title", finalTitle);
            nextParams.append("componentTitle", title || "");
            if (formId) {
                nextParams.append("formId", String(formId));
            }

            // Append row values as parameters (row's drilldown attributes override any previous filters)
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
    }, [componentId, drilldownStoreProcedure, title, combinedFilterParams, menuItems, navigate, formId]);

    const chartOptions = useMemo(() => {
        const typeLower = activeType.toLowerCase();
        const isProgressive = ["progressiveline", "progressive-line"].includes(typeLower);
        const isPie = typeLower === "pie";
        const isRadial = ["doughnut", "half-doughnut", "halfdoughnut", "halfdonut", "gauge", "pie", "polararea", "polar"].includes(typeLower);
        const isHorizontalBar = [
            "horizontalbar",
            "horizontal-bar",
            "horizontalstackedbar",
            "horizontal-stacked-bar",
            "stackedhorizontalbar",
            "stacked-horizontal-bar"
        ].includes(typeLower);
        const isStackedType = [
            "stackedbar",
            "stacked-bar",
            "horizontalstackedbar",
            "horizontal-stacked-bar",
            "stackedhorizontalbar",
            "stacked-horizontal-bar",
            "stackedbargroups",
            "stacked-bar-groups",
            "stackedarea",
            "stacked-area"
        ].includes(typeLower) || !!effectiveConfig.isStacked;

        return {
            responsive: true,
            chartConfig: effectiveConfig,
            maintainAspectRatio: effectiveConfig.maintainAspectRatio,
            aspectRatio: effectiveConfig.maintainAspectRatio ? effectiveConfig.aspectRatio : undefined,
            rotation: effectiveConfig.rotation || 0,
            onClick: (event: any, elements: any[]) => {
                if (elements && elements.length > 0 && rows && rows.length > 0) {
                    const firstElement = elements[0];
                    const index = firstElement.index;
                    let row = rows[index];
                    const isDoughnutOrGauge = ["doughnut", "half-doughnut", "halfdoughnut", "halfdonut", "gauge"].includes(activeType.toLowerCase());
                    if (isDoughnutOrGauge && event.chart) {
                        const label = event.chart.data.labels[index];
                        row = rows.find(r => {
                            const rowLabel = labelKeys
                                .map(lk => r[lk] !== null && r[lk] !== undefined ? String(r[lk]) : "")
                                .filter(Boolean)
                                .join(" / ");
                            return rowLabel === label || String(r[labelKey]) === String(label);
                        }) || rows[index];
                    }
                    if (row) {
                        handleDrilldownClick(row);
                    }
                }
            },
            onHover: (event: any, elements: any[]) => {
                if (event.native && event.native.target) {
                    const target = event.native.target as HTMLElement;
                    if (elements && elements.length > 0) {
                        const firstElement = elements[0];
                        const index = firstElement.index;
                        let row = rows[index];
                        const isDoughnutOrGauge = ["doughnut", "half-doughnut", "halfdoughnut", "halfdonut", "gauge"].includes(activeType.toLowerCase());
                        if (isDoughnutOrGauge && event.chart) {
                            const label = event.chart.data.labels[index];
                            row = rows.find(r => {
                                const rowLabel = labelKeys
                                    .map(lk => r[lk] !== null && r[lk] !== undefined ? String(r[lk]) : "")
                                    .filter(Boolean)
                                    .join(" / ");
                                return rowLabel === label || String(r[labelKey]) === String(label);
                            }) || rows[index];
                        }
                        if (row) {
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

                            if (isDrill || isRedirect) {
                                target.style.cursor = "pointer";
                                return;
                            }
                        }
                    }
                    target.style.cursor = "default";
                }
            },
            animation: !effectiveConfig.animationEnabled ? false : (isProgressive ? {
                x: {
                    type: 'number',
                    easing: 'linear',
                    duration: Math.max(50, 1500 / Math.max(rows.length, 1)),
                    from: NaN,
                    delay(ctx: any) {
                        if (ctx.type !== 'data' || ctx.xStarted) {
                            return 0;
                        }
                        ctx.xStarted = true;
                        return ctx.index * Math.max(50, 1500 / Math.max(rows.length, 1));
                    }
                },
                y: {
                    type: 'number',
                    easing: 'linear',
                    duration: Math.max(50, 1500 / Math.max(rows.length, 1)),
                    from(ctx: any) {
                        if (ctx.index === 0) {
                            return ctx.chart?.scales?.y?.getBasePixel ? ctx.chart.scales.y.getBasePixel() : 0;
                        }
                        const meta = ctx.chart?.getDatasetMeta ? ctx.chart.getDatasetMeta(ctx.datasetIndex) : null;
                        const prevPoint = meta?.data?.[ctx.index - 1];
                        return prevPoint ? prevPoint.getProps(['y'], true).y : (ctx.chart?.scales?.y?.getBasePixel ? ctx.chart.scales.y.getBasePixel() : 0);
                    },
                    delay(ctx: any) {
                        if (ctx.type !== 'data' || ctx.yStarted) {
                            return 0;
                        }
                        ctx.yStarted = true;
                        return ctx.index * Math.max(50, 1500 / Math.max(rows.length, 1));
                    }
                }
            } : {
                duration: effectiveConfig.animationSpeed,
                easing: 'easeInOutQuart',
                delay: (context: any) => {
                    let delay = 0;
                    if (context.type === 'data' && context.mode === 'default' && !context.active) {
                        delay = context.dataIndex * 35 + context.datasetIndex * 100;
                    }
                    return delay;
                }
            }),
            interaction: {
                mode: effectiveConfig.tooltipMode || (isProgressive ? 'index' : 'nearest'),
                intersect: effectiveConfig.tooltipIntersect,
            },
            scales: {
                x: {
                    stacked: isStackedType,
                    grid: {
                        display: effectiveConfig.showGridLines,
                        color: isDark ? "rgba(255, 255, 255, 0.08)" : "#F3F4F6",
                        drawOnChartArea: true,
                        drawTicks: false,
                        borderDash: [4, 4],
                    },
                    border: {
                        display: false,
                        color: isDark ? "rgba(255, 255, 255, 0.12)" : "rgba(0, 0, 0, 0.08)",
                    },
                    title: {
                        display: !!effectiveConfig.xAxisTitle,
                        text: effectiveConfig.xAxisTitle || "",
                        font: {
                            family: "system-ui, sans-serif",
                            size: 11,
                            weight: "bold"
                        },
                        color: isDark ? "#94A3B8" : "#6B7280"
                    },
                    ticks: {
                        color: isDark ? "#94A3B8" : "#6B7280",
                        font: {
                            family: "system-ui, sans-serif",
                            size: 10,
                            weight: "500"
                        },
                        autoSkip: true,
                        maxTicksLimit: 15,
                        maxRotation: 45,
                        minRotation: 0,
                        callback: function (this: any, val: any) {
                            const rawLabel = this.getLabelForValue ? this.getLabelForValue(val) : String(val);
                            if (typeof rawLabel === "string" && rawLabel.length > 14) {
                                return rawLabel.slice(0, 13) + "…";
                            }
                            return rawLabel;
                        }
                    }
                },
                y: {
                    stacked: isStackedType,
                    beginAtZero: effectiveConfig.beginAtZero,
                    grid: {
                        display: effectiveConfig.showGridLines,
                        color: isDark ? "rgba(255, 255, 255, 0.08)" : "#F3F4F6",
                        borderDash: [4, 4],
                        drawTicks: false,
                    },
                    border: {
                        display: false,
                        color: isDark ? "rgba(255, 255, 255, 0.12)" : "rgba(0, 0, 0, 0.08)",
                    },
                    title: {
                        display: !!effectiveConfig.yAxisTitle,
                        text: effectiveConfig.yAxisTitle || "",
                        font: {
                            family: "system-ui, sans-serif",
                            size: 11,
                            weight: "bold"
                        },
                        color: isDark ? "#94A3B8" : "#6B7280"
                    },
                    ticks: {
                        color: isDark ? "#94A3B8" : "#6B7280",
                        font: {
                            family: "system-ui, sans-serif",
                            size: 10,
                            weight: "500"
                        },
                        callback: function (this: any, val: any) {
                            if (isHorizontalBar) {
                                const rawLabel = this.getLabelForValue ? this.getLabelForValue(val) : String(val);
                                if (typeof rawLabel === "string" && rawLabel.length > 22) {
                                    return rawLabel.slice(0, 20) + "…";
                                }
                                return rawLabel;
                            }
                            return typeof val === "number" ? val.toLocaleString() : val;
                        }
                    }
                }
            },
            plugins: {
                legend: {
                    display: isPie ? showLegend : (showLegend && !isRadial),
                    position: (typeof window !== "undefined" && window.innerWidth < 640 && (effectiveConfig.legendPosition === "right" || effectiveConfig.legendPosition === "left"))
                        ? "bottom"
                        : effectiveConfig.legendPosition,
                    align: effectiveConfig.legendAlign || "center",
                    onHover: isPie ? (_evt: any, item: any, legend: any) => {
                        const dataset = legend.chart.data.datasets?.[0];
                        if (!dataset || !Array.isArray(dataset.backgroundColor)) return;
                        if (!dataset.originalColors) {
                            dataset.originalColors = [...dataset.backgroundColor];
                        }
                        const orig = dataset.originalColors;
                        dataset.backgroundColor = orig.map((c: string, idx: number) => {
                            if (idx === item.index) {
                                return c.length === 9 ? c.slice(0, 7) : c;
                            }
                            return (c.startsWith("#") && c.length === 7) ? c + "4D" : c;
                        });
                        legend.chart.update();
                    } : undefined,
                    onLeave: isPie ? (_evt: any, _item: any, legend: any) => {
                        const dataset = legend.chart.data.datasets?.[0];
                        if (!dataset || !dataset.originalColors) return;
                        dataset.backgroundColor = [...dataset.originalColors];
                        legend.chart.update();
                    } : undefined,
                    onClick: (e: any, legendItem: any, legend: any) => {
                        const chart = legend.chart;
                        const type = chart.config.type.toLowerCase();
                        const dataset = chart.data.datasets?.[0];
                        const isMultiColorSingleDataset = chart.data.datasets?.length === 1 && Array.isArray(dataset?.backgroundColor) && dataset.backgroundColor.length > 1;
                        const isRadial = ["doughnut", "half-doughnut", "halfdoughnut", "halfdonut", "gauge", "pie", "polararea", "polar"].includes(type);

                        if ((isRadial || isMultiColorSingleDataset) && legendItem.index !== undefined) {
                            chart.toggleDataVisibility(legendItem.index);
                            chart.update();
                        } else {
                            const defaultHandler = (ChartJS.defaults.plugins as any)?.legend?.onClick;
                            if (defaultHandler) {
                                defaultHandler(e, legendItem, legend);
                            }
                        }
                    },
                    labels: {
                        usePointStyle: isPie ? false : true,
                        pointStyle: "circle",
                        boxWidth: isPie ? 32 : 7,
                        boxHeight: isPie ? 10 : 7,
                        padding: isPie ? 12 : 8,
                        color: isDark ? "#CBD5E1" : "#4B5563",
                        font: {
                            size: effectiveConfig.legendFontSize || 11
                        },
                        generateLabels: isPie ? undefined : (chart: any) => {
                            const type = chart.config.type.toLowerCase();
                            const data = chart.data;

                            const dataset = data.datasets?.[0];
                            const isMultiColorSingleDataset = data.datasets?.length === 1 && Array.isArray(dataset?.backgroundColor) && dataset.backgroundColor.length > 1;
                            const isRadial = ["doughnut", "half-doughnut", "halfdoughnut", "halfdonut", "gauge", "pie", "polararea", "polar"].includes(type);

                            if (isRadial || isMultiColorSingleDataset) {
                                if (data.labels && data.labels.length && data.datasets && data.datasets.length) {
                                    if (dataset && dataset.data) {
                                        const total = dataset.data.reduce((sum: number, val: any) => sum + (Number(val) || 0), 0);

                                        return data.labels.map((label: any, i: number) => {
                                            const value = Number(dataset.data[i]) || 0;
                                            const percentage = total > 0 ? ((value / total) * 100).toFixed(1) : "0.0";
                                            const meta = chart.getDatasetMeta(0);
                                            const style = meta?.data?.[i]?.options || {};

                                            const fillStyle = style.backgroundColor || (Array.isArray(dataset.backgroundColor) ? dataset.backgroundColor[i] : dataset.backgroundColor) || "#ccc";
                                            const strokeStyle = style.borderColor || (Array.isArray(dataset.borderColor) ? dataset.borderColor[i] : dataset.borderColor) || "#fff";
                                            const lineWidth = style.borderWidth || dataset.borderWidth || 1;

                                            return {
                                                text: `${label}: ${value} (${percentage}%)`,
                                                fillStyle: fillStyle,
                                                strokeStyle: strokeStyle,
                                                lineWidth: lineWidth,
                                                hidden: !chart.getDataVisibility(i),
                                                index: i,
                                                pointStyle: 'circle'
                                            };
                                        });
                                    }
                                }
                                return [];
                            }

                            const defaults = (ChartJS.defaults.plugins as any)?.legend?.labels?.generateLabels;
                            return defaults ? defaults(chart) : [];
                        }
                    }
                },
                title: {
                    display: effectiveConfig.showTitle && !!effectiveConfig.customTitle,
                    text: effectiveConfig.customTitle || "",
                    position: effectiveConfig.titlePosition || "top",
                    font: { size: 13, weight: "bold" },
                    padding: { top: 4, bottom: 6 }
                },
                subtitle: {
                    display: effectiveConfig.showSubtitle && !!effectiveConfig.customSubtitle,
                    text: effectiveConfig.customSubtitle || "",
                    font: { size: 11 },
                    padding: { bottom: 6 }
                },
                sliceLabels: {
                    display: effectiveConfig.showDataLabels,
                    format: effectiveConfig.labelFormat,
                    leaderLine: effectiveConfig.showLeaderLine,
                    position: effectiveConfig.dataLabelPosition,
                    showLabels: effectiveConfig.showLabels,
                    showValues: effectiveConfig.showValues,
                },
                tooltip: {
                    enabled: effectiveConfig.enableTooltips,
                    padding: 8,
                    callbacks: {
                        title: (tooltipItems: any[]) => {
                            if (tooltipItems.length > 0) {
                                const item = tooltipItems[0];
                                const datasetIndex = item.datasetIndex;
                                const dataIndex = item.dataIndex;
                                const isDoughnutOrGauge = ["doughnut", "half-doughnut", "halfdoughnut", "halfdonut", "gauge"].includes(activeType.toLowerCase());
                                if (isDoughnutOrGauge) {
                                    return item.label || "";
                                }
                                const row = rows[dataIndex];
                                if (row) {
                                    const labelKeyForDataset = labelKeys[datasetIndex] || labelKey;
                                    return row[labelKeyForDataset] || item.label;
                                }
                                return item.label || "";
                            }
                            return "";
                        },
                        label: (context: any) => {
                            const chart = context.chart;
                            const type = chart.config.type.toLowerCase();
                            const isRadial = ["doughnut", "half-doughnut", "halfdoughnut", "halfdonut", "gauge", "pie", "polararea", "polar"].includes(type);

                            if (isRadial) {
                                const dataIndex = context.dataIndex;
                                const dataset = context.dataset;
                                const label = chart.data.labels[dataIndex];
                                const origLabels = dataset?.originalLabels || (chart.data as any)?.originalLabels;
                                const origData = dataset?.originalData || (chart.data as any)?.originalData;

                                let value: number | null = null;
                                let total: number = 0;

                                if (origData && origLabels) {
                                    const origIdx = origLabels.indexOf(label);
                                    if (origIdx !== -1) {
                                        value = origData[origIdx];
                                        total = origData.reduce((a: number, b: number) => a + b, 0);
                                    }
                                }

                                if (value === null && rows && rows.length > 0 && dataKeys.length > 0) {
                                    const targetRow = rows.find(r => {
                                        const rowLabel = labelKeys
                                            .map(lk => r[lk] !== null && r[lk] !== undefined ? String(r[lk]) : "")
                                            .filter(Boolean)
                                            .join(" / ");
                                        return rowLabel === label || String(r[labelKey]) === String(label);
                                    });
                                    if (targetRow) {
                                        value = Number(targetRow[dataKeys[0]]) || 0;
                                        total = rows.reduce((sum, r) => sum + (Number(r[dataKeys[0]]) || 0), 0);
                                    } else if (typeof context.raw === "number") {
                                        value = context.raw;
                                        total = (dataset?.data || []).reduce((a: number, b: number) => a + b, 0);
                                    }
                                }

                                if (value !== null) {
                                    const pct = total > 0 ? ((value / total) * 100).toFixed(0) : "0";
                                    const metricName = dataset?.label || label;
                                    return ` ${metricName}: ${value} (${pct}%)`;
                                }
                            }

                            if (Array.isArray(context.raw)) {
                                return ` ${context.dataset.label}: [${context.raw[0]} - ${context.raw[1]}]`;
                            }
                            return ` ${context.dataset.label}: ${context.formattedValue}`;
                        }
                    }
                }
            }
        };
    }, [activeType, rows, handleDrilldownClick, labelKey, labelKeys, dataKeys, showLegend, effectiveConfig, isDark]);

    const combinedFilterParamsStr = useMemo(() => JSON.stringify(combinedFilterParams), [combinedFilterParams]);
    const missingMandatoryFiltersStr = useMemo(() => missingMandatoryFilters.join(","), [missingMandatoryFilters]);

    const fetchData = useCallback(() => {
        if (!componentId && !controlName) return;
        if (missingMandatoryFilters.length > 0) {
            setRows([]);
            setLoading(false);
            return;
        }
        if (!hasCachedWidgetData(componentId || 0, combinedFilterParams)) {
            setLoading(true);
        }

        if (componentId && componentId > 0) {
            getDashboardWidgetData(componentId, combinedFilterParams)
                .then((res) => {
                    if (res?.code === 200 && res.data) {
                        const apiRows = extractRowsFromWidgetData(res.data);
                        setRows(apiRows);
                    } else {
                        setRows([]);
                    }
                })
                .catch(() => {
                    setRows([]);
                })
                .finally(() => {
                    setLoading(false);
                });
        } else {
            setRows([]);
            setLoading(false);
        }
    }, [componentId, controlName, combinedFilterParamsStr, missingMandatoryFiltersStr]);

    useEffect(() => {
        fetchData();

        let intervalId: any = null;
        if (refreshIntervalSecond && refreshIntervalSecond > 0) {
            intervalId = setInterval(() => {
                fetchData();
            }, refreshIntervalSecond * 1000);
        }

        return () => {
            if (intervalId) {
                clearInterval(intervalId);
            }
        };
    }, [fetchData, refreshIntervalSecond]);

    // Sync if DB chartType prop or effectiveConfig changes (e.g. after re-fetch)
    useEffect(() => {
        setActiveType(detectedType);
    }, [detectedType]);

    // Sync showLegend if effectiveConfig changes
    useEffect(() => {
        setShowLegend(effectiveConfig.showLegend);
    }, [effectiveConfig.showLegend]);

    const chartData = useMemo(() => {
        if (!rows || rows.length === 0) return null;

        if (dataKeys.length === 0) return null;

        // Check if database SP returned series-specific or row-specific colors
        const hasRowColors = rows.some(r => r.Color || r.color || r.COLOR);

        const chartLabels = rows.map(r => {
            return labelKeys
                .map(lk => r[lk] !== null && r[lk] !== undefined ? String(r[lk]) : "")
                .filter(Boolean)
                .join(" / ");
        });

        const themeColors = COLOR_THEMES[effectiveConfig.colorTheme] || COLOR_THEMES.default;
        const COLORS = themeColors.map((c) => ({
            border: c,
            bg: hexToRGBA(c, 0.08),
        }));

        const hasCustomTheme = effectiveConfig.colorTheme && effectiveConfig.colorTheme !== "default";
        const useSPColors = hasRowColors && !hasCustomTheme;
        const rowColors = useSPColors
            ? rows.map((r, idx) => r.Color || r.color || r.COLOR || COLORS[idx % COLORS.length].border)
            : null;

        const typeLower = activeType.toLowerCase();

        // ── Gauge Chart Data Preparation (Speedometer Matching Screenshot 2) ──
        if (typeLower === "gauge") {
            let gaugeValue = effectiveConfig.gaugeValue;
            let gaugeTarget = effectiveConfig.gaugeTarget ?? 75;
            let gaugeMin = effectiveConfig.gaugeMin ?? 0;
            let gaugeMax = effectiveConfig.gaugeMax ?? 100;
            let gaugeUnit = effectiveConfig.gaugeUnit || "%";

            if (rows && rows.length > 0) {
                const firstRow = rows[0];
                const rKeys = Object.keys(firstRow);

                // Target
                const targetKey = rKeys.find(k => {
                    const l = k.toLowerCase();
                    return l === "target" || l === "goal" || l === "targetvalue" || l === "benchmark";
                });
                if (targetKey && firstRow[targetKey] != null && !isNaN(Number(firstRow[targetKey]))) {
                    gaugeTarget = Number(firstRow[targetKey]);
                }

                // Min / Max
                const minKey = rKeys.find(k => k.toLowerCase() === "min" || k.toLowerCase() === "minvalue");
                if (minKey && firstRow[minKey] != null && !isNaN(Number(firstRow[minKey]))) {
                    gaugeMin = Number(firstRow[minKey]);
                }
                const maxKey = rKeys.find(k => k.toLowerCase() === "max" || k.toLowerCase() === "maxvalue");
                if (maxKey && firstRow[maxKey] != null && !isNaN(Number(firstRow[maxKey]))) {
                    gaugeMax = Number(firstRow[maxKey]);
                }

                // Value extraction
                if (gaugeValue == null) {
                    const valColKey = rKeys.find(k => {
                        const l = k.toLowerCase();
                        return l === "percentage" || l === "percent" || l === "score" || l === "rate" || l === "actual" || l === "value" || l === "progress";
                    });

                    if (valColKey && firstRow[valColKey] != null && !isNaN(Number(firstRow[valColKey]))) {
                        gaugeValue = Number(firstRow[valColKey]);
                    } else if (rows.length === 1 && dataKeys.length > 0) {
                        gaugeValue = Number(firstRow[dataKeys[0]]);
                    } else if (rows.length > 1) {
                        const targetRow = rows.find(r => {
                            const lbl = String(r[labelKey] || "").toLowerCase();
                            return lbl.includes("target") || lbl.includes("goal");
                        });
                        if (targetRow && dataKeys.length > 0 && targetRow[dataKeys[0]] != null) {
                            gaugeTarget = Number(targetRow[dataKeys[0]]);
                        }

                        const actualRow = rows.find(r => {
                            const lbl = String(r[labelKey] || "").toLowerCase();
                            return lbl.includes("actual") || lbl.includes("achieve") || lbl.includes("sale") || lbl.includes("won") || lbl.includes("current");
                        });

                        if (actualRow && dataKeys.length > 0 && actualRow[dataKeys[0]] != null) {
                            const aVal = Number(actualRow[dataKeys[0]]);
                            if (gaugeTarget && gaugeTarget > 0 && aVal <= gaugeTarget) {
                                gaugeValue = (aVal / gaugeTarget) * 100;
                            } else {
                                gaugeValue = aVal;
                            }
                        } else if (dataKeys.length > 0) {
                            const firstVal = Number(rows[0][dataKeys[0]]) || 0;
                            const lastVal = Number(rows[rows.length - 1][dataKeys[0]]) || 0;
                            if (firstVal > 0 && lastVal > 0 && lastVal <= firstVal) {
                                gaugeValue = Math.round((lastVal / firstVal) * 100);
                            } else {
                                const total = rows.reduce((s, r) => s + (Number(r[dataKeys[0]]) || 0), 0);
                                if (total > 0 && firstVal <= total) {
                                    gaugeValue = Math.round((firstVal / total) * 100);
                                } else {
                                    gaugeValue = firstVal;
                                }
                            }
                        }
                    }
                }
            }

            // Extract Direct SP Colors (if provided in SP result columns or rows)
            let spRedColor: string | undefined;
            let spYellowColor: string | undefined;
            let spGreenColor: string | undefined;
            let spNeedleColor: string | undefined;
            let spTargetColor: string | undefined;

            if (rows && rows.length > 0) {
                const firstRow = rows[0];
                const rKeys = Object.keys(firstRow);

                const getColVal = (patterns: string[]) => {
                    const matchedKey = rKeys.find(k => {
                        const l = k.toLowerCase().replace(/[\s_-]/g, "");
                        return patterns.some(p => l === p.toLowerCase().replace(/[\s_-]/g, ""));
                    });
                    const val = matchedKey ? firstRow[matchedKey] : undefined;
                    return val && typeof val === "string" ? val.trim() : undefined;
                };

                spRedColor = getColVal(["redcolor", "colorred", "lowcolor", "colorlow", "zone1color", "color1"]);
                spYellowColor = getColVal(["yellowcolor", "coloryellow", "midcolor", "colormid", "zone2color", "color2", "ambercolor"]);
                spGreenColor = getColVal(["greencolor", "colorgreen", "highcolor", "colorhigh", "zone3color", "color3"]);
                spNeedleColor = getColVal(["needlecolor", "colorneedle", "pointercolor"]);
                spTargetColor = getColVal(["targetcolor", "colortarget"]);

                // Check named rows only if specifically mentioning gauge threshold zones
                if (rows.length >= 1) {
                    rows.forEach(r => {
                        const lbl = String(r[labelKey] || "").toLowerCase();
                        const c = r.Color || r.color || r.COLOR;
                        if (c) {
                            if (lbl.includes("red zone") || lbl.includes("low zone") || lbl.includes("danger zone")) spRedColor = spRedColor || c;
                            if (lbl.includes("yellow zone") || lbl.includes("mid zone") || lbl.includes("warning zone")) spYellowColor = spYellowColor || c;
                            if (lbl.includes("green zone") || lbl.includes("high zone") || lbl.includes("success zone")) spGreenColor = spGreenColor || c;
                            if (lbl.includes("target") || lbl.includes("goal")) spTargetColor = spTargetColor || c;
                            if (lbl.includes("needle") || lbl.includes("pointer")) spNeedleColor = spNeedleColor || c;
                        }
                    });
                }
            }

            if (gaugeValue == null || isNaN(gaugeValue)) {
                gaugeValue = 71;
            }

            return {
                labels: chartLabels,
                originalLabels: chartLabels,
                originalData: dataKeys.length > 0 ? rows.map(r => Number(r[dataKeys[0]])) : [gaugeValue],
                categoryColors: rowColors || chartLabels.map((_, i) => COLORS[i % COLORS.length].border),
                gaugeValue,
                gaugeTarget,
                gaugeMin,
                gaugeMax,
                gaugeUnit,
                gaugeRedColor: spRedColor,
                gaugeYellowColor: spYellowColor,
                gaugeGreenColor: spGreenColor,
                gaugeNeedleColor: spNeedleColor,
                gaugeTargetColor: spTargetColor,
                rows,
                datasets: [{
                    label: title || "Gauge",
                    data: [gaugeValue],
                }]
            };
        }

        const isHalfDonut = ["halfdoughnut", "half-doughnut", "halfdonut", "half-donut"].includes(typeLower);
        const isDoughnut = typeLower === "doughnut" || isHalfDonut;

        if (isDoughnut && dataKeys.length > 0) {
            const originalData = rows.map(r => Number(r[dataKeys[0]]));
            const categoryColors = useSPColors
                ? rows.map((r, idx) => r.Color || r.color || r.COLOR || COLORS[idx % COLORS.length].border)
                : rows.map((_, idx) => COLORS[idx % COLORS.length].border);
            const total = originalData.reduce((sum: number, val: number) => sum + val, 0);
            const numSegments = isHalfDonut ? 30 : 60;

            const segmentData: number[] = [];
            const segmentBg: string[] = [];
            const segmentLabels: string[] = [];

            if (total > 0) {
                let allocatedSegments = 0;
                const categorySegments = originalData.map((val) => {
                    const pct = val / total;
                    let segs = Math.round(pct * numSegments);
                    if (val > 0 && segs === 0) {
                        segs = 1;
                    }
                    allocatedSegments += segs;
                    return segs;
                });

                let diff = numSegments - allocatedSegments;
                if (diff !== 0) {
                    const maxIdx = originalData.indexOf(Math.max(...originalData));
                    categorySegments[maxIdx] = Math.max(1, categorySegments[maxIdx] + diff);
                }

                categorySegments.forEach((segs, catIdx) => {
                    const color = categoryColors[catIdx];
                    const label = chartLabels[catIdx];
                    for (let s = 0; s < segs; s++) {
                        segmentData.push(1);
                        segmentBg.push(color);
                        segmentLabels.push(label);
                    }
                });
            } else {
                segmentData.push(1);
                segmentBg.push("#E5E7EB");
                segmentLabels.push("No Data");
            }

            return {
                labels: segmentLabels,
                originalLabels: chartLabels,
                originalData,
                categoryColors,
                datasets: [{
                    label: dataKeys[0],
                    data: segmentData,
                    backgroundColor: segmentBg,
                    borderColor: "#FFFFFF",
                    borderWidth: effectiveConfig.borderWidth !== undefined ? effectiveConfig.borderWidth : 2,
                    spacing: effectiveConfig.sliceSpacing !== undefined && effectiveConfig.sliceSpacing > 0 ? effectiveConfig.sliceSpacing : 2.5,
                    cutout: effectiveConfig.cutoutPercentage > 0 ? `${effectiveConfig.cutoutPercentage}%` : "75%",
                    borderRadius: effectiveConfig.borderRadius !== undefined ? effectiveConfig.borderRadius : 2,
                    originalLabels: chartLabels,
                    originalData,
                }]
            };
        }

        const originalData = dataKeys.length > 0 ? rows.map(r => Number(r[dataKeys[0]])) : [];
        const categoryColors = useSPColors
            ? rows.map((r, idx) => r.Color || r.color || r.COLOR || COLORS[idx % COLORS.length].border)
            : rows.map((_, idx) => COLORS[idx % COLORS.length].border);

        return {
            labels: chartLabels,
            originalLabels: chartLabels,
            originalData,
            categoryColors,
            datasets: dataKeys.map((dk, i) => {
                const col1 = `Color${i + 1}`;
                const col2 = `color${i + 1}`;
                const seriesColor = rows[0]?.[col1] || rows[0]?.[col2];
                const baseColor = seriesColor || (rowColors && rowColors[0]) || COLORS[i % COLORS.length].border;

                const match = dk.match(/\d+/);
                const numSuffix = match ? match[0] : "";
                const correspondingLabelKey = Object.keys(rows[0]).find(k => {
                    const lower = k.toLowerCase();
                    return numSuffix ? lower === `label${numSuffix}` : false;
                }) || dk;

                const currentChartType = (activeType || "").toLowerCase();
                const isArea = ["area", "stackedarea", "stacked-area"].includes(currentChartType);
                const isStandardLine = currentChartType === "line";
                const isProgressive = ["progressiveline", "progressive-line"].includes(currentChartType);
                const isPolar = ["polararea", "polar"].includes(currentChartType);
                const isPie = currentChartType === "pie";
                const isBarVariant = [
                    "bar",
                    "verticalbar",
                    "vertical-bar",
                    "horizontalbar",
                    "horizontal-bar",
                    "horizontalstackedbar",
                    "horizontal-stacked-bar",
                    "stackedhorizontalbar",
                    "stacked-horizontal-bar",
                    "stackedbar",
                    "stacked-bar",
                    "stackedbargroups",
                    "stacked-bar-groups",
                    "floatingbar",
                    "floating-bar"
                ].includes(currentChartType);

                const bgCol = (context: any) => {
                    const chart = context.chart;
                    const { ctx, chartArea } = chart;
                    const index = context.dataIndex;

                    if (isBarVariant || isArea) {
                        let color = baseColor;
                        if (isBarVariant && rowColors && rowColors.length > 0 && dataKeys.length === 1) {
                            color = rowColors[index] || baseColor;
                        }

                        const isHorizontal = ["horizontalbar", "horizontal-bar", "horizontalstackedbar", "horizontal-stacked-bar", "stackedhorizontalbar", "stacked-horizontal-bar"].includes(currentChartType);
                        if (isHorizontal) {
                            const left = chartArea ? chartArea.left : 0;
                            const right = chartArea ? chartArea.right : (chart.width || 300);
                            if (!chartArea || right <= left) {
                                return hexToRGBA(color, 0.75);
                            }
                            const gradient = ctx.createLinearGradient(left, 0, right, 0);
                            gradient.addColorStop(0, hexToRGBA(color, 0.05));
                            gradient.addColorStop(1, hexToRGBA(color, 0.85));
                            return gradient;
                        }

                        const top = chartArea ? chartArea.top : 0;
                        const bottom = chartArea ? chartArea.bottom : (chart.height || 300);

                        if (!chartArea || bottom <= top) {
                            return hexToRGBA(color, isArea ? 0.35 : 0.75);
                        }

                        const gradient = ctx.createLinearGradient(0, bottom, 0, top);

                        if (isArea) {
                            gradient.addColorStop(0, hexToRGBA(color, 0.02));
                            gradient.addColorStop(1, hexToRGBA(color, 0.45));
                        } else {
                            gradient.addColorStop(0, hexToRGBA(color, 0.02));
                            gradient.addColorStop(1, hexToRGBA(color, 0.75));
                        }
                        return gradient;
                    }

                    if (isStandardLine || isProgressive) {
                        return baseColor;
                    }

                    const isRadialType = ["doughnut", "half-doughnut", "halfdoughnut", "halfdonut", "gauge", "pie", "polararea", "polar"].includes(currentChartType);
                    if (isRadialType) {
                        const safeIdx = typeof index === "number" && !isNaN(index) && index >= 0 ? index : 0;
                        const safeColors = COLORS.length > 0 ? COLORS : [{ border: baseColor, bg: baseColor }];
                        return (rowColors && rowColors[safeIdx]) || safeColors[safeIdx % safeColors.length]?.border || baseColor;
                    }
                    return baseColor;
                };

                const borderCol = (context: any) => {
                    const index = context.dataIndex;
                    if (isBarVariant && rowColors && rowColors.length > 0 && dataKeys.length === 1) {
                        const safeIdx = typeof index === "number" && !isNaN(index) && index >= 0 ? index : 0;
                        return rowColors[safeIdx] || baseColor;
                    }
                    const isRadialType = ["doughnut", "half-doughnut", "halfdoughnut", "halfdonut", "gauge", "pie", "polararea", "polar"].includes(currentChartType);
                    if (isRadialType) {
                        return "#FFFFFF";
                    }
                    return baseColor;
                };

                const isHalfDonut = ["halfdoughnut", "half-doughnut", "halfdonut", "half-donut"].includes(currentChartType);
                const origData = rows.map(r => Number(r[dk]));

                return {
                    label: correspondingLabelKey,
                    data: origData,
                    borderColor: isPolar || isPie || isHalfDonut ? "#FFFFFF" : borderCol,
                    backgroundColor: (isPie || isPolar || isHalfDonut) ? [...categoryColors] : (isStandardLine ? baseColor : bgCol),
                    originalColors: (isPie || isPolar || isHalfDonut) ? [...categoryColors] : undefined,
                    fill: isArea ? true : false,
                    type: undefined,
                    tension: effectiveConfig.tension !== undefined ? effectiveConfig.tension : (isArea ? 0.35 : 0.3),
                    borderWidth: effectiveConfig.borderWidth !== undefined ? effectiveConfig.borderWidth : (isBarVariant
                        ? 1.5
                        : (isProgressive ? 2.5 : (isStandardLine ? 2.5 : (isArea ? 2 : (isPolar || isPie || isHalfDonut ? 2 : 1))))),
                    pointRadius: isProgressive ? 0 : (isStandardLine ? 4 : (isArea ? 1.5 : 0)),
                    pointHoverRadius: isProgressive ? 6 : (isStandardLine ? 7 : (isArea ? 5 : 0)),
                    pointBackgroundColor: isStandardLine ? "#FFFFFF" : baseColor,
                    pointBorderColor: baseColor,
                    pointBorderWidth: isStandardLine ? 2 : 1,
                    borderRadius: isHalfDonut ? 4 : (effectiveConfig.borderRadius !== undefined ? effectiveConfig.borderRadius : (isBarVariant ? 8 : (isPolar ? 12 : (isPie ? 6 : 0)))),
                    spacing: isHalfDonut
                        ? (effectiveConfig.sliceSpacing !== undefined ? effectiveConfig.sliceSpacing : 2)
                        : (isPie ? (effectiveConfig.sliceSpacing || 3) : (isPolar ? 6 : 0)),
                    cutout: isHalfDonut
                        ? (effectiveConfig.cutoutPercentage !== undefined && effectiveConfig.cutoutPercentage > 0 ? `${effectiveConfig.cutoutPercentage}%` : "65%")
                        : (isPie && effectiveConfig.cutoutPercentage > 0 ? `${effectiveConfig.cutoutPercentage}%` : undefined),
                    barPercentage: isBarVariant
                        ? Math.max(0.1, 1 - (effectiveConfig.barGapWidth / 100))
                        : undefined,
                    categoryPercentage: isBarVariant ? 0.8 : undefined,
                    originalLabels: chartLabels,
                    originalData: origData,
                };
            }),
            rows,
            onRowClick: handleDrilldownClick,
        };
    }, [rows, activeType, componentId, title, labelKey, labelKeys, dataKeys, effectiveConfig, handleDrilldownClick]);

    // Header: chart type switcher dropdown
    const typeSwitcher = (
        <ChartTypeDropdown
            activeType={activeType}
            onChange={(t) => {
                setActiveType(t);
                onChartTypeChange?.(t);
                if (componentId) {
                    try {
                        const raw = localStorage.getItem(`ec_chart_config_${componentId}`);
                        const prev = raw ? JSON.parse(raw) : {};
                        localStorage.setItem(`ec_chart_config_${componentId}`, JSON.stringify({ ...prev, chartType: t }));
                    } catch { }
                }
            }}
        />
    );

    const cardHeaderActions = (
        <div className="flex items-center gap-1.5 w-full min-w-0">
            {widgetGroupByFilter && cleanGroupByOptions.length > 0 && (
                <div className="w-44 max-sm:w-auto max-sm:flex-1 max-sm:min-w-0 min-w-[100px] max-w-[200px] shrink-0 max-sm:shrink mr-1 max-sm:mr-0.5">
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
            {typeSwitcher}
            {isFilterEnabled && (
                <button
                    onClick={() => setShowFilterPanel(true)}
                    className={`w-6 h-6 rounded-full flex items-center justify-center transition-all relative ${activeFiltersCount > 0
                        ? "bg-primary/10 dark:bg-primary/25 text-primary dark:text-cyan-400 hover:bg-primary/20 dark:hover:bg-primary/35"
                        : "text-gray-400 dark:text-slate-400 hover:bg-gray-100 dark:hover:bg-slate-800 hover:text-gray-600 dark:hover:text-slate-200"
                        }`}
                    title="Filter Data"
                >
                    <FontAwesomeIcon icon={faFilter} className="w-3 h-3" />
                    {activeFiltersCount > 0 && (
                        <span className="absolute -top-1 -right-1 bg-primary text-white text-[8px] font-bold rounded-full w-3.5 h-3.5 flex items-center justify-center scale-90 border border-white dark:border-slate-900">
                            {activeFiltersCount}
                        </span>
                    )}
                </button>
            )}
            <button
                onClick={() => {
                    const newVal = !showLegend;
                    setShowLegend(newVal);
                    if (componentId) {
                        localStorage.setItem(`show_legend_${componentId}`, String(newVal));
                    }
                }}
                className="w-6 h-6 rounded-full flex items-center justify-center text-gray-400 dark:text-slate-400 hover:bg-gray-100 dark:hover:bg-slate-800 hover:text-gray-600 dark:hover:text-slate-200 transition-colors"
                title={showLegend ? "Hide Legend" : "Show Legend"}
            >
                <FontAwesomeIcon icon={showLegend ? faEye : faEyeSlash} className="w-3.5 h-3.5" />
            </button>

            {isFullscreen && (
                <button
                    onClick={() => setIsFullscreenOpen(true)}
                    className="w-6 h-6 rounded-full flex items-center justify-center text-gray-400 dark:text-slate-400 hover:bg-gray-100 dark:hover:bg-slate-800 hover:text-gray-600 dark:hover:text-slate-200 transition-colors"
                    title="Fullscreen View"
                >
                    <FontAwesomeIcon icon={faExpand} className="w-3.5 h-3.5" />
                </button>
            )}
        </div>
    );


    const filteredRows = useMemo(() => {
        if (!rows || rows.length === 0) return [];
        if (!tableSearchTerm.trim()) return rows;

        const term = tableSearchTerm.toLowerCase();
        return rows.filter(row => {
            return Object.values(row).some(val =>
                String(val).toLowerCase().includes(term)
            );
        });
    }, [rows, tableSearchTerm]);

    const columns = useMemo(() => {
        if (!rows || rows.length === 0) return [];
        return Object.keys(rows[0]).filter(col => {
            const lower = col.toLowerCase();
            return !METADATA_KEYS.includes(lower) && !lower.startsWith("color");
        });
    }, [rows]);

    const formatColumnHeader = (key: string) => {
        const result = key
            .replace(/([A-Z])/g, " $1")
            .replace(/_/g, " ")
            .trim();
        return result.charAt(0).toUpperCase() + result.slice(1);
    };

    const isColorValue = (val: any, colName: string) => {
        if (typeof val !== "string") return false;
        const cleanVal = val.trim();
        const isHex = /^#[0-9A-Fa-f]{3,8}$/.test(cleanVal);
        const isRgbOrHsl = /^(rgb|rgba|hsl|hsla)\(/.test(cleanVal);
        const isColorColumn = colName.toLowerCase().includes("color") || colName.toLowerCase().includes("colour");

        return isHex || isRgbOrHsl || (isColorColumn && cleanVal.length > 0 && cleanVal.length < 20 && !cleanVal.includes(" "));
    };

    // Dynamic Title & Subtitle Resolution
    const resolvedTitle = useMemo(() => {
        // 1. Check if SP data row returns a dynamic title column
        if (rows && rows.length > 0) {
            const first = rows[0];
            if (first && typeof first === "object") {
                const getCol = (keyName: string) => {
                    const lk = keyName.toLowerCase();
                    const found = Object.keys(first).find((k) => k.toLowerCase() === lk);
                    return found ? first[found] : undefined;
                };

                const explicitTitle =
                    getCol("chartTitle") ||
                    getCol("widgetTitle") ||
                    getCol("dynamicTitle") ||
                    getCol("reportTitle") ||
                    getCol("headerTitle") ||
                    getCol("componentTitle");

                if (explicitTitle && typeof explicitTitle === "string" && explicitTitle.trim()) {
                    return explicitTitle.trim();
                }

                // If single row, or all rows have the identical 'title' value
                const genericTitle = getCol("title");
                if (genericTitle && typeof genericTitle === "string" && genericTitle.trim()) {
                    if (rows.length === 1 || rows.every((r) => {
                        const fk = Object.keys(r).find((k) => k.toLowerCase() === "title");
                        return fk ? r[fk] === genericTitle : false;
                    })) {
                        return genericTitle.trim();
                    }
                }
            }
        }

        // 2. Base title from effectiveConfig customTitle or widget title prop
        let base = (effectiveConfig.customTitle && effectiveConfig.customTitle.trim())
            ? effectiveConfig.customTitle.trim()
            : (title || "Chart Widget");

        // 3. Dynamic template replacements from filter params:
        //    {FromDate}, {ToDate}, {GroupBy}, {Count}, {Total}
        const fromDate = combinedFilterParams.fromDate || combinedFilterParams.FromDate || combinedFilterParams.fromdate;
        const toDate = combinedFilterParams.toDate || combinedFilterParams.ToDate || combinedFilterParams.todate;
        const groupBy = combinedFilterParams.groupBy || combinedFilterParams.GroupBy || combinedFilterParams.groupby;

        if (fromDate && base.includes("{FromDate}")) {
            base = base.replace(/{FromDate}/gi, String(fromDate));
        }
        if (toDate && base.includes("{ToDate}")) {
            base = base.replace(/{ToDate}/gi, String(toDate));
        }
        if (groupBy && base.includes("{GroupBy}")) {
            base = base.replace(/{GroupBy}/gi, String(groupBy));
        }
        if (base.includes("{Count}") || base.includes("{Total}")) {
            const count = rows ? rows.length : 0;
            base = base.replace(/{Count}/gi, String(count)).replace(/{Total}/gi, String(count));
        }

        return base;
    }, [rows, title, effectiveConfig.customTitle, combinedFilterParams]);

    const handleExportExcel = useCallback(() => {
        const element = document.getElementById(`chart-fullscreen-content-${componentId}`);
        const chartCanvas = element?.querySelector('canvas') || document.getElementById(`chart-card-content-${componentId}`)?.querySelector('canvas');
        utilsExportExcel(resolvedTitle || "Report", rows, chartCanvas);
    }, [rows, resolvedTitle, componentId]);

    const handleExportPdf = useCallback(async () => {
        const element = document.getElementById(`chart-fullscreen-content-${componentId}`) || document.getElementById(`chart-card-content-${componentId}`);
        if (!element) return;

        const tableContainer = element.querySelector('.overflow-auto');
        let originalMaxHeight = "";
        let originalOverflow = "";
        if (tableContainer) {
            const htmlTableContainer = tableContainer as HTMLElement;
            originalMaxHeight = htmlTableContainer.style.maxHeight;
            originalOverflow = htmlTableContainer.style.overflow;
            htmlTableContainer.style.maxHeight = 'none';
            htmlTableContainer.style.overflow = 'visible';
        }

        const searchInput = element.querySelector('input');
        let originalSearchDisplay = "";
        if (searchInput && searchInput.parentElement) {
            originalSearchDisplay = searchInput.parentElement.style.display;
            searchInput.parentElement.style.display = 'none';
        }

        await utilsExportPDF(element, resolvedTitle || "Report", undefined, () => {
            if (tableContainer) {
                const htmlTableContainer = tableContainer as HTMLElement;
                htmlTableContainer.style.maxHeight = originalMaxHeight;
                htmlTableContainer.style.overflow = originalOverflow;
            }
            if (searchInput && searchInput.parentElement) {
                searchInput.parentElement.style.display = originalSearchDisplay;
            }
        });
    }, [componentId, resolvedTitle]);

    const renderCustomLegend = (dataObj: any) => {
        if (!dataObj || !dataObj.originalLabels || !dataObj.originalData) return null;

        const labels = dataObj.originalLabels;
        const origData = dataObj.originalData;
        const total = origData.reduce((a: number, b: number) => a + b, 0);
        const colors = dataObj.categoryColors || [];

        const showValues = effectiveConfig.legendShowValues !== false;
        const showPercents = effectiveConfig.legendShowPercents !== false;
        const fontSize = effectiveConfig.legendFontSize || 12;

        return (
            <div className="flex flex-col gap-1.5 w-full max-h-full py-1">
                {labels.map((label: string, idx: number) => {
                    const val = origData[idx] || 0;
                    const pct = total > 0 ? ((val / total) * 100).toFixed(0) : "0";
                    const color = colors[idx] || "#ccc";

                    return (
                        <div
                            key={idx}
                            className="flex items-center justify-between py-1.5 px-2.5 rounded-xl hover:bg-gray-50/70 dark:hover:bg-slate-800/60 transition-all border-b border-gray-100/50 dark:border-slate-800/60 last:border-b-0"
                        >
                            <div className="flex items-center gap-2 truncate mr-2">
                                <span
                                    className="w-2.5 h-2.5 rounded-full flex-shrink-0 shadow-sm"
                                    style={{ backgroundColor: color }}
                                />
                                <span
                                    className="font-semibold text-gray-700 dark:text-slate-300 truncate"
                                    style={{ fontSize: `${fontSize}px` }}
                                >
                                    {label}
                                </span>
                            </div>
                            {(showValues || showPercents) && (
                                <div className="flex items-center gap-2 flex-shrink-0" style={{ fontSize: `${fontSize}px` }}>
                                    {showValues && (
                                        <span className="font-bold text-gray-900 dark:text-white bg-gray-100/50 dark:bg-slate-800 px-2 py-0.5 rounded-md">{val}</span>
                                    )}
                                    {showPercents && (
                                        <span className="text-gray-400 dark:text-slate-400 font-semibold" style={{ fontSize: `${Math.max(10, fontSize - 1)}px` }}>
                                            ({pct}%)
                                        </span>
                                    )}
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>
        );
    };

    const renderChartAndLegend = () => {
        if (!chartData) return null;

        const typeLower = activeType.toLowerCase();

        if (typeLower === "funnel") {
            return (
                <div className="w-full h-full relative flex items-center justify-center min-h-0">
                    <DynamicChart
                        type="funnel"
                        defaultType="funnel"
                        data={chartData}
                        options={chartOptions}
                        height={height || 240}
                    />
                </div>
            );
        }

        // For pie chart, display full canvas with top legend matching Chart.js Events sample
        if (typeLower === "pie") {
            return (
                <div className="w-full h-full relative flex items-center justify-center min-h-0">
                    <DynamicChart
                        type={activeType}
                        defaultType={activeType}
                        data={chartData}
                        options={chartOptions}
                        height={height || 240}
                    />
                </div>
            );
        }

        const isRadial = ["doughnut", "half-doughnut", "halfdoughnut", "halfdonut", "half-donut", "gauge", "polararea", "polar"].includes(typeLower);

        if (isRadial) {
            if (showLegend) {
                const pos = effectiveConfig.legendPosition || "right";
                const isLeft = pos === "left";
                const isTop = pos === "top";
                const isBottom = pos === "bottom";

                if (isTop) {
                    return (
                        <div className="flex flex-col w-full h-full gap-3 min-h-0">
                            <div className="w-full max-h-[35%] overflow-y-auto pr-1 min-h-0">
                                {renderCustomLegend(chartData)}
                            </div>
                            <div className="flex-1 w-full relative flex items-center justify-center min-h-0">
                                <DynamicChart
                                    type={activeType}
                                    defaultType={activeType}
                                    data={chartData}
                                    options={chartOptions}
                                    height={height || 240}
                                />
                            </div>
                        </div>
                    );
                }

                if (isBottom) {
                    return (
                        <div className="flex flex-col w-full h-full gap-3 min-h-0">
                            <div className="flex-1 w-full relative flex items-center justify-center min-h-0">
                                <DynamicChart
                                    type={activeType}
                                    defaultType={activeType}
                                    data={chartData}
                                    options={chartOptions}
                                    height={height || 240}
                                />
                            </div>
                            <div className="w-full max-h-[35%] overflow-y-auto pr-1 min-h-0">
                                {renderCustomLegend(chartData)}
                            </div>
                        </div>
                    );
                }

                return (
                    <div className={`flex ${isLeft ? "flex-row-reverse" : "flex-row"} items-center w-full h-full gap-6 min-h-0`}>
                        <div className="w-[50%] h-full relative flex items-center justify-center min-h-0">
                            <DynamicChart
                                type={activeType}
                                defaultType={activeType}
                                data={chartData}
                                options={chartOptions}
                                height={height || 240}
                            />
                        </div>
                        <div className="w-[50%] flex flex-col h-full overflow-y-auto pr-1 min-h-0">
                            <div className="my-auto w-full">
                                {renderCustomLegend(chartData)}
                            </div>
                        </div>
                    </div>
                );
            } else {
                return (
                    <div className="w-full h-full relative flex items-center justify-center min-h-0">
                        <DynamicChart
                            type={activeType}
                            defaultType={activeType}
                            data={chartData}
                            options={chartOptions}
                            height={height || 240}
                        />
                    </div>
                );
            }
        }

        return (
            <div className="w-full h-full relative">
                <DynamicChart
                    type={activeType}
                    defaultType={activeType}
                    data={chartData}
                    options={chartOptions}
                    height={height || 240}
                />
            </div>
        );
    };

    return (
        <>
            <DashboardChartCard
                title={resolvedTitle || "Chart Widget"}
                headerAction={cardHeaderActions}
                showMenu={!!(isFullscreen || isExcel || isPdf)}
                className={className}
                bodyMaxHeight={height || 240}
                onExportExcel={isExcel ? handleExportExcel : undefined}
                onExportPdf={isPdf ? handleExportPdf : undefined}
            >
                <div
                    id={`chart-card-content-${componentId}`}
                    className="flex-1 w-full relative py-2"
                    style={{
                        height: height ? `${height}px` : "240px",
                        maxHeight: height ? `${height}px` : "240px"
                    }}
                >
                    {missingMandatoryFilters.length > 0 ? (
                        <div className="absolute inset-0 flex flex-col items-center justify-center p-2 text-center bg-slate-50/80 rounded-xl border border-dashed border-amber-300 gap-1.5 z-10">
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
                    ) : loading ? (
                        <div className="absolute inset-0 flex items-center justify-center text-gray-400 text-xs animate-pulse">Loading...</div>
                    ) : (
                        renderChartAndLegend()
                    )}
                </div>
            </DashboardChartCard>

            <Modal
                isOpen={isFullscreenOpen}
                onClose={() => setIsFullscreenOpen(false)}
                title={resolvedTitle || "Chart Detail View"}
                size="full"
                headerActions={
                    <div className="flex items-center gap-2 mr-2">
                        {isFilterEnabled && (
                            <button
                                onClick={() => setShowFilterPanel(true)}
                                className={`w-8 h-8 flex items-center justify-center rounded-lg transition-all relative ${activeFiltersCount > 0
                                    ? "bg-primary/10 text-primary border border-primary/20 hover:bg-primary/20"
                                    : "text-gray-400 hover:bg-gray-50 border border-gray-100 shadow-sm"
                                    }`}
                                title="Filter Data"
                            >
                                <FontAwesomeIcon icon={faFilter} className="text-[14px]" />
                                {activeFiltersCount > 0 && (
                                    <span className="absolute -top-1 -right-1 bg-primary text-white text-[8px] font-bold rounded-full w-3.5 h-3.5 flex items-center justify-center scale-90 border border-white">
                                        {activeFiltersCount}
                                    </span>
                                )}
                            </button>
                        )}
                        <button
                            onClick={handleExportExcel}
                            className="w-8 h-8 flex items-center justify-center rounded-lg text-emerald-600 hover:bg-emerald-50 active:scale-95 transition-all border border-emerald-100 shadow-sm"
                            title="Export to Excel"
                        >
                            <FontAwesomeIcon icon={faFileExcel} className="text-[16px]" />
                        </button>
                        <button
                            onClick={handleExportPdf}
                            className="w-8 h-8 flex items-center justify-center rounded-lg text-red-600 hover:bg-red-50 active:scale-95 transition-all border border-red-100 shadow-sm"
                            title="Export to PDF"
                        >
                            <FontAwesomeIcon icon={faFilePdf} className="text-[16px]" />
                        </button>
                    </div>
                }
                footer={
                    <div className="flex justify-end">
                        <button
                            onClick={() => setIsFullscreenOpen(false)}
                            className="px-5 py-2 rounded-xl border border-gray-200 text-sm font-semibold text-gray-600 bg-white hover:bg-gray-50 transition-all active:scale-[0.98]"
                        >
                            Close
                        </button>
                    </div>
                }
            >
                <div
                    id={`chart-fullscreen-content-${componentId}`}
                    className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-full min-h-[500px] p-2 bg-white rounded-2xl"
                >
                    {/* Left Column: Large Chart (Col Span 7) */}
                    <div className="lg:col-span-7 flex flex-col justify-between border border-gray-100 rounded-2xl p-2 bg-white shadow-sm">
                        <div className="flex items-center justify-between mb-4 border-b border-gray-100 pb-2">
                            <h4 className="text-[12px] font-bold text-gray-500 tracking-wider">
                                Chart Visualization
                            </h4>
                            <div className="flex items-center gap-1.5">
                                {typeSwitcher}
                                {isFilterEnabled && (
                                    <button
                                        onClick={() => setShowFilterPanel(true)}
                                        className={`w-6 h-6 rounded-full flex items-center justify-center transition-all relative ${activeFiltersCount > 0
                                            ? "bg-primary/10 text-primary hover:bg-primary/20"
                                            : "text-gray-400 hover:bg-gray-100 hover:text-gray-600"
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
                            </div>
                        </div>

                        <div className="flex-1 w-full flex items-center justify-center min-h-[350px]">
                            {chartData ? (
                                <div className="w-full h-full min-h-[350px] relative">
                                    {renderChartAndLegend()}
                                </div>
                            ) : (
                                <div className="text-gray-400 text-xs">No data available</div>
                            )}
                        </div>
                    </div>

                    {/* Right Column: Raw Data Table (Col Span 5) */}
                    <div className="lg:col-span-5 flex flex-col border border-gray-100 rounded-2xl p-2 bg-gray-50/50 shadow-sm">
                        <div className="flex flex-col sm:flex-row gap-2 items-center justify-between mb-4 pb-2 border-b border-gray-200/50">
                            <h4 className="text-[12px] font-bold text-gray-500 tracking-wider">
                                Detailed Raw Data ({filteredRows.length} rows)
                            </h4>
                            <div className="relative w-full sm:w-48">
                                <input
                                    type="text"
                                    placeholder="Search table..."
                                    value={tableSearchTerm}
                                    onChange={(e) => setTableSearchTerm(e.target.value)}
                                    className="w-full text-[11px] px-3 py-1.5 rounded-lg border border-gray-200 bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                                />
                            </div>
                        </div>

                        <div className="flex-1 overflow-auto max-h-[420px] border border-gray-200/50 rounded-xl bg-white shadow-inner">
                            {filteredRows.length > 0 && columns.length > 0 ? (
                                <table className="min-w-full divide-y divide-gray-100 text-left text-xs">
                                    <thead className="bg-gray-100 sticky top-0 z-10">
                                        <tr>
                                            {columns.map((col) => (
                                                <th
                                                    key={col}
                                                    className="px-3 py-2 text-[10px] font-bold text-gray-600 tracking-wider"
                                                >
                                                    {formatColumnHeader(col)}
                                                </th>
                                            ))}
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-100 bg-white">
                                        {filteredRows.map((row, idx) => {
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

                                            const clickable = isDrill || isRedirect;

                                            return (
                                                <tr
                                                    key={idx}
                                                    onClick={() => clickable && handleDrilldownClick(row)}
                                                    className={`${idx % 2 === 0 ? "bg-white" : "bg-gray-50/30"} ${clickable ? "cursor-pointer hover:bg-primary/5 transition-all" : "hover:bg-gray-50/80"} transition-colors`}
                                                >
                                                    {columns.map((col) => {
                                                        const val = row[col];
                                                        return (
                                                            <td key={col} className="px-3 py-2 text-gray-700 font-medium whitespace-nowrap">
                                                                {isColorValue(val, col) ? (
                                                                    <div className="flex items-center gap-1.5">
                                                                        <span
                                                                            className="inline-block w-3.5 h-3.5 rounded border border-gray-200 shadow-sm flex-shrink-0"
                                                                            style={{ backgroundColor: String(val) }}
                                                                        />
                                                                        <span className="font-mono text-gray-600 text-[11px]">{String(val)}</span>
                                                                    </div>
                                                                ) : (
                                                                    <span className={clickable ? "text-primary hover:underline font-semibold" : ""}>
                                                                        {val !== null && val !== undefined ? String(val) : "—"}
                                                                    </span>
                                                                )}
                                                            </td>
                                                        );
                                                    })}
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            ) : (
                                <div className="h-full flex flex-col items-center justify-center text-center text-gray-400 py-10">
                                    <span className="text-xl mb-1">🔍</span>
                                    <p className="text-xs font-semibold">No data matches query</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </Modal>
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
}