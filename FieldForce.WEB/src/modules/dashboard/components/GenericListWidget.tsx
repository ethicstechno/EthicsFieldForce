// ============================================================================
// Section 1: Imports
// ============================================================================
import { useState, useEffect, useCallback, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useMenu } from "../../../menucontext";
import DashboardChartCard from "./DashboardChartCard";
import { getDashboardWidgetData, extractWidgetRows } from "../services/DashboardService";
import { exportToExcel, exportToPDF, stripHtml } from "../utils/exportUtils";

// ============================================================================
// Section 2: Types, Interfaces & Top-Level Constants/Helpers
// ============================================================================
const METADATA_KEYS = [
    "isdrilldownenable",
    "isredirectenable",
    "redirectformid",
    "redirectrefrenceid",
    "redirectreferenceid",
    "drilldownstoreprocedure",
    "totalcount",
    "totalrecords",
    "othercritarea",
    "othercriteria",
    "drilldowncritarea",
    "sortid",
    "sortorder",
    "sort_order",
    "displayorder",
    "display_order",
    "rowindex",
    "row_num",
    "rownum",
    "maxscale",
    "maxvalue",
    "minvalue",
    "cellcolor",
    "rowcolor",
    "bgcolor",
    "backgroundcolor",
    "cell_color",
    "row_color"
];

const isHexColor = (val: string): boolean => {
    return /^#([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(val.trim());
};

const decodeHtmlString = (str: any): string => {
    if (!str || typeof str !== "string") return "";
    let decoded = str;

    if (!decoded.includes("&") && !decoded.includes("<")) {
        return decoded;
    }

    if (
        decoded.includes("&lt;") ||
        decoded.includes("&gt;") ||
        decoded.includes("&quot;") ||
        decoded.includes("&#") ||
        decoded.includes("&amp;")
    ) {
        try {
            if (typeof DOMParser !== "undefined") {
                const parser = new DOMParser();
                const doc = parser.parseFromString(decoded, "text/html");
                const textContent = doc.body.textContent || "";
                if (/<[a-z][\s\S]*>/i.test(textContent)) {
                    decoded = textContent;
                }
            }
        } catch {
            // fallback
        }

        if (decoded.includes("&lt;") || decoded.includes("&gt;")) {
            decoded = decoded
                .replace(/&lt;/g, "<")
                .replace(/&gt;/g, ">")
                .replace(/&quot;/g, '"')
                .replace(/&#39;/g, "'")
                .replace(/&amp;/g, "&");
        }
    }

    return decoded;
};

const isHtmlString = (val: any): boolean => {
    if (!val || typeof val !== "string") return false;
    const decoded = decodeHtmlString(val);
    return /<[a-z][\s\S]*>/i.test(decoded);
};

const isMetadataKey = (key: string, allKeys: string[], row: any): boolean => {
    const lk = key.toLowerCase().replace(/[\s_-]/g, "");

    // Direct technical metadata & color formatting matches
    if (METADATA_KEYS.some(m => lk === m.replace(/[\s_-]/g, ""))) {
        return true;
    }

    // Technical DB ID columns (unless it's the only column)
    if (lk.endsWith("id") && lk !== "id") {
        return true;
    }

    // Groupby is a drilldown navigation parameter in SPs (e.g. 'DetailWise')
    if (lk === "groupby") {
        return true;
    }

    // Title is metadata when used as drilldown title helper and matches another label
    if (lk === "title") {
        const hasOtherLabel = allKeys.some(other => {
            const olk = other.toLowerCase().replace(/[\s_-]/g, "");
            return (
                olk !== "title" &&
                (olk === "category" || olk === "name" || olk === "metricname" || olk === "label" || olk === "customername" || olk === "subject" || olk === "requestno") &&
                row[other] !== undefined && row[other] !== null && String(row[other]).trim() !== ""
            );
        });
        if (hasOtherLabel) return true;
    }

    return false;
};

const formatKeyToLabel = (key: string): string => {
    const lk = key.toLowerCase().replace(/[\s_-]/g, "");
    if (lk === "averageinhours") return "Average in hours";
    if (lk === "firstresponsetime") return "First Response Time";
    if (lk === "averageresponsetime") return "Average Response Time";
    if (lk === "averageresolutiontime") return "Average Resolution Time";
    if (lk === "servicecount") return "Service Count";
    if (lk === "totalcount") return "Total Count";
    if (lk === "pendingcount") return "Pending Count";
    if (lk === "requestno") return "Request No";

    return key
        .replace(/([A-Z])/g, " $1")
        .replace(/[_-]/g, " ")
        .trim()
        .replace(/\b\w/g, (c) => c.toUpperCase())
        .replace(/\bIn\b/g, "in");
};

const formatDisplayValue = (val: any): string => {
    if (val === null || val === undefined || val === "") return "-";
    const str = String(val).trim();
    if (isHtmlString(str)) return decodeHtmlString(str);

    if (/^\d{4}-\d{2}-\d{2}(T|\s|$)/.test(str)) {
        try {
            const d = new Date(str);
            if (!isNaN(d.getTime())) {
                const day = String(d.getDate()).padStart(2, "0");
                const month = d.toLocaleString("en-US", { month: "short" });
                const year = d.getFullYear();
                return `${day} ${month} ${year}`;
            }
        } catch {
            // fallback
        }
    }

    const num = Number(val);
    if (!isNaN(num) && Number.isInteger(num) && num >= 0 && num < 10 && !str.includes(":")) {
        return String(num).padStart(2, "0");
    }
    return str;
};

const getColumnStyle = (key: string, isLast: boolean): string => {
    const lk = (key || "").toLowerCase();
    if (lk.includes("status") || lk.includes("stage") || isLast) {
        return "w-[90px] min-w-[90px]";
    }
    if (lk.includes("date") || lk.includes("due") || lk.includes("time")) {
        return "w-[110px] min-w-[110px]";
    }
    if (lk.includes("desc") || lk.includes("remark") || lk.includes("detail") || lk.includes("comment") || lk.includes("note")) {
        return "w-[160px] min-w-[160px] text-left";
    }
    return "w-[90px] min-w-[90px]";
};

const isProgressMetric = (keyOrLabel: string, val: any): boolean => {
    const lower = keyOrLabel.toLowerCase().trim();

    // Category / summary buckets are not progress metrics
    if (lower.startsWith("closure") || lower.startsWith("pending") || lower.startsWith("total")) {
        return false;
    }

    const isProgressName =
        lower.includes("average in hours") ||
        lower.includes("averageinhours") ||
        lower.includes("avghours") ||
        lower.includes("avg hours") ||
        lower === "hours" ||
        lower.includes("progress") ||
        lower.includes("percent") ||
        lower.includes("completion") ||
        lower.includes("achievement");

    if (!isProgressName) return false;

    if (typeof val === "number") return true;
    if (typeof val === "string") {
        const clean = val.replace("%", "").trim();
        return !isNaN(Number(clean)) && clean !== "";
    }
    return false;
};

const resolveBadgeClass = (badge: string): string => {
    const isDanger = /overdue|urgent|lost|rejected|critical|failed/i.test(badge);
    if (isDanger) return "bg-red-50 text-red-500 border-red-100";

    const isSuccess = /completed|won|success|converted|closed|done/i.test(badge);
    if (isSuccess) return "bg-emerald-50 text-emerald-600 border-emerald-100";

    return "bg-amber-50 text-amber-600 border-amber-100";
};

const isStatusValue = (val: string): boolean => {
    if (isHtmlString(val)) return false;
    return /^(open|closed|pending|completed|in progress|won|lost|high|medium|low|urgent|active|inactive|converted|rejected)$/i.test(val.trim());
};

interface GenericListWidgetProps {
    title?: string;
    className?: string;
    componentId?: number;
    formId?: number;
    height?: number;
    isExcel?: boolean;
    isPdf?: boolean;
    filterParams?: Record<string, any>;
    componentTypeId?: number;
    controlName?: string;
    drilldownStoreProcedure?: string | null;
}

// ============================================================================
// Section 3: Component Function + State & Hook Declarations
// ============================================================================
const GenericListWidget = ({
    title = "Widget List",
    className = "",
    componentId,
    formId,
    height,
    isExcel,
    isPdf,
    filterParams,
    componentTypeId,
    controlName = "",
    drilldownStoreProcedure,
}: GenericListWidgetProps) => {
    const navigate = useNavigate();
    const { menuItems } = useMenu();
    const [rows, setRows] = useState<any[]>([]);

    const isActivityFeed = useMemo(() => {
        if (componentTypeId) {
            return componentTypeId === 13;
        }
        return controlName.toLowerCase().includes("activity");
    }, [componentTypeId, controlName]);

    // Detect all business display columns from dataset (excluding technical drilldown and styling columns)
    const displayColumns = useMemo(() => {
        if (!rows || rows.length === 0) return [];
        const firstRow = rows[0];
        const allKeys = Object.keys(firstRow);
        const valid = allKeys.filter(k => !isMetadataKey(k, allKeys, firstRow));
        return valid.length > 0 ? valid : allKeys.filter(k => !k.toLowerCase().startsWith("is"));
    }, [rows]);

    // Dynamic Multi-Column Mapper for SP Results (handles HTML tags, 2, 3, 4, or N columns)
    const mappedItems = useMemo(() => {
        if (!rows || rows.length === 0) return [];

        // ── Case A: Activity Feed (Type 13) ──
        if (isActivityFeed) {
            return rows.map((r, idx) => {
                const keys = Object.keys(r);

                let text =
                    r.Text ?? r.text ??
                    r.Activity ?? r.activity ??
                    r.Action ?? r.action ??
                    r.RequestNo ?? r.requestNo ?? r["Request No"] ?? r["request no"] ??
                    r.Title ?? r.title ??
                    r.Subject ?? r.subject ??
                    r.Heading ?? r.heading ??
                    r.CustomerName ?? r.customerName ?? r["Customer Name"] ?? r["customer name"] ??
                    r.CategoryName ?? r.categoryName ?? r["Category Name"] ?? r["category name"] ??
                    r.Category ?? r.category ??
                    r.Name ?? r.name ??
                    r.Description ?? r.description ??
                    r.Remarks ?? r.remarks ??
                    "";

                if (!text) {
                    const foundKey = keys.find(k => {
                        const lk = k.toLowerCase().replace(/[\s_-]/g, "");
                        return (
                            !METADATA_KEYS.includes(lk) &&
                            typeof r[k] === "string" &&
                            r[k].trim() !== "" &&
                            !lk.includes("color") &&
                            !lk.includes("icon") &&
                            !lk.endsWith("id") &&
                            lk !== "status"
                        );
                    });
                    if (foundKey) {
                        text = r[foundKey];
                    } else if (keys.length > 0 && typeof r[keys[0]] === "string") {
                        text = r[keys[0]];
                    }
                }

                const userVal = r.UserName ?? r.userName ?? r.CreatedBy ?? r.createdBy ?? r.User ?? r.user ?? "";
                const timeVal = r.TimeAgo ?? r.timeAgo ?? r.CreatedDate ?? r.createdDate ?? r.Date ?? r.date ?? r.Time ?? r.time ?? r["Created Date"] ?? "";
                const countVal = r.PendingCount ?? r.pendingCount ?? r.Count ?? r.count ?? r.Total ?? r.total ?? null;
                const statusVal = r.Status ?? r.status ?? r["Status"] ?? r.ActivityType ?? r.activityType ?? r.Type ?? r.type ?? r["Type"] ?? "";
                const categoryVal = r.CategoryName ?? r.categoryName ?? r["Category Name"] ?? r.Category ?? r.category ?? "";
                const descVal = r.Description ?? r.description ?? r.Remarks ?? r.remarks ?? "";

                const subParts: string[] = [];
                if (userVal) subParts.push(String(userVal));
                if (timeVal) subParts.push(String(timeVal));
                if (categoryVal && categoryVal !== text && !isHtmlString(categoryVal)) {
                    subParts.push(String(categoryVal));
                } else if (descVal && descVal !== text && !isHtmlString(descVal)) {
                    subParts.push(String(descVal));
                }

                if (countVal !== null && countVal !== undefined && !userVal && !timeVal) {
                    subParts.push(`${countVal} Pending`);
                } else if (statusVal && subParts.length === 0 && !isHtmlString(statusVal)) {
                    const plainText = stripHtml(String(text)).toLowerCase();
                    const plainStatus = String(statusVal).trim().toLowerCase();
                    if (!plainText.includes(plainStatus)) {
                        subParts.push(String(statusVal));
                    }
                }

                const sub = subParts.join(" · ");

                const plainStatus = stripHtml(String(statusVal || "")).toLowerCase();
                const color = plainStatus.includes("lost") || plainStatus.includes("reject") || plainStatus.includes("cancel")
                    ? "bg-rose-500"
                    : plainStatus.includes("convert") || plainStatus.includes("complet") || plainStatus.includes("won") || plainStatus.includes("success") || plainStatus.includes("close")
                        ? "bg-emerald-500"
                        : plainStatus.includes("pending") || plainStatus.includes("progress") || plainStatus.includes("open") || plainStatus.includes("assign")
                            ? "bg-amber-500"
                            : "bg-primary";

                return {
                    text: text ? decodeHtmlString(text) : "Activity Item",
                    sub: sub ? decodeHtmlString(sub) : "",
                    count: countVal !== null && countVal !== undefined ? countVal : undefined,
                    status: statusVal ? decodeHtmlString(statusVal) : undefined,
                    color,
                    current: idx === 0,
                    raw: r
                };
            });
        }

        // ── Case B: Single Row Pivoted Metrics (e.g. ECSP_UpcomingFollowUps) ──
        if (rows.length === 1 && typeof rows[0] === "object" && rows[0] !== null) {
            const firstRow = rows[0];
            const allKeys = Object.keys(firstRow);
            const validKeys = allKeys.filter(k => !isMetadataKey(k, allKeys, firstRow));

            const hasExplicitCategoryLabel = validKeys.some(k => {
                const lk = k.toLowerCase().replace(/[\s_-]/g, "");
                return lk === "category" || lk === "label" || lk === "customername" || lk === "name" || lk === "subject" || lk === "requestno";
            });

            if (!hasExplicitCategoryLabel && validKeys.length > 1) {
                const hasPrimaryMetrics = validKeys.some(k => {
                    const lk = k.toLowerCase();
                    return (
                        lk.includes("responsetime") ||
                        lk.includes("resolutiontime") ||
                        lk.includes("averagein") ||
                        lk.includes("avghours")
                    );
                });

                let metricKeys = validKeys;
                if (hasPrimaryMetrics) {
                    const redundantAliases = [
                        "metricname",
                        "formattedvalue",
                        "avgresponse",
                        "avgresponseval",
                        "avgresolution",
                        "avgresolutionval"
                    ];
                    metricKeys = validKeys.filter(k => !redundantAliases.includes(k.toLowerCase()));
                }

                if (metricKeys.length > 1) {
                    return metricKeys.map(key => {
                        const rawVal = firstRow[key];
                        const label = formatKeyToLabel(key);
                        const isProgress = isProgressMetric(key, rawVal);
                        const displayVal = formatDisplayValue(rawVal);

                        return {
                            label,
                            value: displayVal,
                            rawValue: rawVal,
                            columns: [],
                            isProgress,
                            maxScale: firstRow[`${key}Max`] ?? firstRow[`${key}_max`] ?? undefined,
                            raw: firstRow
                        };
                    });
                }
            }
        }

        // ── Case C: Multi-Column Dynamic Row Mapping (2, 3, 4, or N Columns + HTML support) ──
        return rows.map((r, idx) => {
            const allKeys = Object.keys(r);
            const validKeys = allKeys.filter(k => !isMetadataKey(k, allKeys, r));
            const usableKeys = validKeys.length > 0 ? validKeys : allKeys.filter(k => !k.toLowerCase().startsWith("is"));

            // 1. Resolve Primary Column (Column 1 - Left side)
            let labelKey = usableKeys.find(k => {
                const lk = k.toLowerCase().replace(/[\s_-]/g, "");
                return (
                    lk === "requestno" ||
                    lk === "metricname" ||
                    lk === "label" ||
                    lk === "category" ||
                    lk === "name" ||
                    lk === "customername" ||
                    lk === "prospectname" ||
                    lk === "subject" ||
                    lk === "heading" ||
                    lk === "key" ||
                    lk === "title"
                );
            });

            if (!labelKey) {
                labelKey = usableKeys.find(k => {
                    const lk = k.toLowerCase();
                    return typeof r[k] === "string" && r[k].trim() !== "" && !lk.includes("date") && !lk.includes("status");
                }) || usableKeys[0];
            }

            const rawLabel = labelKey && r[labelKey] !== undefined && r[labelKey] !== null
                ? r[labelKey]
                : `Item ${idx + 1}`;
            const labelVal = String(rawLabel);

            // Remaining columns after picking label
            const remainingKeys = usableKeys.filter(k => k !== labelKey);

            // Preserve all business columns so every header has its corresponding cell in the row
            const rowValueKeys = remainingKeys;
            const subtitle = (r.Subtitle ?? r.subtitle) ? String(r.Subtitle ?? r.subtitle) : "";

            const columns = rowValueKeys.map(k => {
                const rawVal = r[k];
                const strVal = String(rawVal ?? "").trim();
                const isBadge = isStatusValue(strVal);
                return {
                    key: k,
                    label: formatKeyToLabel(k),
                    value: formatDisplayValue(rawVal),
                    rawValue: typeof rawVal === "string" ? decodeHtmlString(rawVal) : rawVal,
                    isHtml: isHtmlString(rawVal),
                    isBadge,
                    badgeClass: isBadge ? resolveBadgeClass(strVal) : ""
                };
            });

            // Row background color support from SP (e.g. #DBEAFE or #FFFFFF)
            const rowBg = r.RowColor ?? r.rowColor ?? r.CellColor ?? r.cellColor ?? r.BgColor ?? r.bgColor;
            const cleanBgColor = (typeof rowBg === "string" && isHexColor(rowBg) && !["#ffffff", "#fff"].includes(rowBg.toLowerCase()))
                ? rowBg
                : undefined;

            const primaryVal = columns.length === 1 ? columns[0].value : "";
            const isProgress = isProgressMetric(stripHtml(labelVal), primaryVal);

            return {
                label: labelVal,
                rawLabel: typeof rawLabel === "string" ? decodeHtmlString(rawLabel) : rawLabel,
                value: primaryVal,
                rawValue: columns.length === 1 ? (typeof columns[0].rawValue === "string" ? decodeHtmlString(columns[0].rawValue) : columns[0].rawValue) : "",
                columns,
                isProgress,
                maxScale: r.MaxScale ?? r.maxScale ?? r.MaxValue ?? r.maxValue ?? undefined,
                subtitle: subtitle ? decodeHtmlString(subtitle) : "",
                badge: columns.length === 1 && columns[0].isBadge ? columns[0].value : "",
                badgeClass: columns.length === 1 && columns[0].isBadge ? columns[0].badgeClass : "",
                rowBgColor: cleanBgColor,
                raw: r
            };
        });
    }, [rows, isActivityFeed]);

    // ============================================================================
    // Section 4: useEffect Hooks
    // ============================================================================
    useEffect(() => {
        if (!componentId && !controlName) return;

        if (componentId && componentId > 0) {
            getDashboardWidgetData(componentId, { ...filterParams, formId: formId || filterParams?.formId })
                .then((res) => {
                    if (res?.code === 200 && res.data) {
                        setRows(extractWidgetRows(res.data));
                    }
                })
                .catch((err) => {
                    console.error(`Error fetching list widget data for ID ${componentId}:`, err);
                });
        } else {
            setRows([]);
        }
    }, [componentId, controlName, filterParams, formId]);

    // ============================================================================
    // Section 5: Handler Functions & Data Preparation
    // ============================================================================
    const isRowClickable = useCallback((row: any) => {
        if (!row) return false;
        const isDrill =
            row.IsDrilldownEnable === 1 ||
            row.IsDrilldownEnable === "1" ||
            row.isDrilldownEnable === 1 ||
            row.isDrilldownEnable === "1" ||
            row.isdrilldownEnable === 1 ||
            row.isdrilldownEnable === "1" ||
            row.IsDrilldownEnable === true ||
            row.isDrilldownEnable === true ||
            row.isdrilldownEnable === true;

        const isRedirect =
            row.IsRedirectEnable === 1 ||
            row.IsRedirectEnable === "1" ||
            row.isRedirectEnable === 1 ||
            row.isRedirectEnable === "1" ||
            row.isredirectEnable === 1 ||
            row.isredirectEnable === "1" ||
            row.IsRedirectEnable === true ||
            row.isRedirectEnable === true ||
            row.isredirectEnable === true;

        return (isDrill && !!drilldownStoreProcedure) || (isRedirect && !!(row.RedirectFormId || row.redirectFormId));
    }, [drilldownStoreProcedure]);

    const handleRowClick = useCallback((row: any) => {
        if (!row) return;
        const isDrill =
            row.IsDrilldownEnable === 1 ||
            row.IsDrilldownEnable === "1" ||
            row.isDrilldownEnable === 1 ||
            row.isDrilldownEnable === "1" ||
            row.isdrilldownEnable === 1 ||
            row.isdrilldownEnable === "1" ||
            row.IsDrilldownEnable === true ||
            row.isDrilldownEnable === true ||
            row.isdrilldownEnable === true;

        const isRedirect =
            row.IsRedirectEnable === 1 ||
            row.IsRedirectEnable === "1" ||
            row.isRedirectEnable === 1 ||
            row.isRedirectEnable === "1" ||
            row.isredirectEnable === 1 ||
            row.isredirectEnable === "1" ||
            row.IsRedirectEnable === true ||
            row.isRedirectEnable === true ||
            row.isredirectEnable === true;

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
            }
        }
    }, [componentId, drilldownStoreProcedure, title, filterParams, menuItems, navigate, formId]);

    const handleExportExcel = useCallback(() => {
        if (isActivityFeed) {
            const excelData = mappedItems.map(act => ({
                "Activity Text": stripHtml((act as any).text),
                "Details": stripHtml((act as any).sub),
            }));
            exportToExcel(title, excelData);
        } else {
            const excelData = mappedItems.map(item => {
                const rowObj: Record<string, any> = {
                    "Field / Metric": stripHtml((item as any).label),
                };
                if ((item as any).subtitle) {
                    rowObj["Details"] = stripHtml((item as any).subtitle);
                }
                (item as any).columns?.forEach((c: any) => {
                    rowObj[c.label] = stripHtml(c.value);
                });
                return rowObj;
            });
            exportToExcel(title, excelData);
        }
    }, [mappedItems, title, isActivityFeed]);

    const handleExportPdf = useCallback(async () => {
        const element = document.getElementById(`widget-card-container-${componentId}`);
        if (!element) return;
        await exportToPDF(element, title);
    }, [componentId, title]);

    const headerAction = useMemo(() => {
        if (isActivityFeed) {
            return (
                <button className="px-3 py-1 rounded-full border border-gray-100 dark:border-slate-700 text-[11px] font-semibold text-gray-500 dark:text-slate-300 hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors">
                    Live updates
                </button>
            );
        }
        return null;
    }, [isActivityFeed]);

    // ============================================================================
    // Section 6: Dynamic Layout & JSX Return
    // ============================================================================
    const renderListContent = () => {
        if (mappedItems.length === 0) {
            return (
                <div className="py-8 text-center text-xs text-gray-400 font-medium">
                    No items found
                </div>
            );
        }

        if (isActivityFeed) {
            return (
                <div className="relative pt-2 pl-2">
                    <div className="absolute left-[13px] top-6 bottom-8 w-0.5 bg-gray-100 dark:bg-slate-800" />
                    <div className="space-y-2">
                        {mappedItems.map((act: any, i) => {
                            const clickable = isRowClickable(act.raw);
                            return (
                                <div key={i} className="relative pl-8 pr-1 group">
                                    <div className={`absolute left-0 top-1.5 w-3 h-3 rounded-full border-2 border-white dark:border-slate-900 z-10 transition-transform group-hover:scale-125 ${act.color} ${act.current ? "ring-4 ring-primary/10" : ""}`} />

                                    <div
                                        onClick={() => clickable && handleRowClick(act.raw)}
                                        className={`flex items-center justify-between gap-2 p-2 rounded-xl border border-transparent group-hover:border-gray-100 dark:group-hover:border-slate-700 group-hover:bg-white dark:group-hover:bg-slate-800 transition-all shadow-sm group-hover:shadow-md ${clickable
                                            ? "cursor-pointer hover:bg-primary/5 bg-gray-50/50 dark:bg-slate-800/50"
                                            : "bg-gray-50/50 dark:bg-slate-800/50"
                                            }`}
                                    >
                                        <div className="min-w-0 flex-1">
                                            {isHtmlString(act.text) ? (
                                                <div
                                                    className="text-[12px] font-semibold text-gray-800 dark:text-slate-100 leading-normal inline-block"
                                                    dangerouslySetInnerHTML={{ __html: decodeHtmlString(act.text) }}
                                                />
                                            ) : (
                                                <h4
                                                    className="text-[12px] font-semibold text-gray-800 dark:text-slate-100"
                                                    title={act.text}
                                                    style={{
                                                        display: "-webkit-box",
                                                        WebkitBoxOrient: "vertical",
                                                        WebkitLineClamp: 3,
                                                        overflow: "hidden",
                                                        wordBreak: "break-word",
                                                    }}
                                                >
                                                    {act.text}
                                                </h4>
                                            )}
                                            {act.sub && (
                                                isHtmlString(act.sub) ? (
                                                    <div
                                                        className="text-[10px] text-gray-400 mt-0.5 leading-normal"
                                                        dangerouslySetInnerHTML={{ __html: decodeHtmlString(act.sub) }}
                                                    />
                                                ) : (
                                                    <p
                                                        className="text-[10px] text-gray-400 mt-0.5"
                                                        title={act.sub}
                                                        style={{
                                                            display: "-webkit-box",
                                                            WebkitBoxOrient: "vertical",
                                                            WebkitLineClamp: 3,
                                                            overflow: "hidden",
                                                            wordBreak: "break-word",
                                                        }}
                                                    >
                                                        {act.sub}
                                                    </p>
                                                )
                                            )}
                                        </div>
                                        {act.count !== undefined && act.count !== null ? (
                                            <span className="px-2.5 py-0.5 rounded-full bg-primary/10 text-primary text-[11px] font-bold shrink-0 border border-primary/20">
                                                {act.count}
                                            </span>
                                        ) : act.status ? (
                                            isHtmlString(act.status) ? (
                                                <div
                                                    className="shrink-0 leading-none"
                                                    dangerouslySetInnerHTML={{ __html: decodeHtmlString(act.status) }}
                                                />
                                            ) : (
                                                <span className="px-2 py-0.5 rounded-full bg-gray-100 text-gray-600 text-[10px] font-semibold shrink-0">
                                                    {act.status}
                                                </span>
                                            )
                                        ) : (
                                            <div className="flex -space-x-1.5 overflow-hidden flex-shrink-0">
                                                <div className="inline-block h-5 w-5 rounded-full ring-2 ring-white bg-gray-200" />
                                                <div className="inline-block h-5 w-5 rounded-full ring-2 ring-white bg-gray-300" />
                                                <div className="inline-block h-5 w-5 rounded-full ring-2 ring-white bg-gray-400" />
                                            </div>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            );
        }

        const hasProgressMetric = mappedItems.some((item: any) => Boolean(item.isProgress));

        return (
            <div className="py-1 overflow-x-auto">
                <div className="min-w-full">
                    {/* Column Headers: Rendered when dataset has 2 or more columns and is not a progress bar metric */}
                    {displayColumns.length >= 2 && !hasProgressMetric && (
                        <div className="flex items-center justify-between pb-2 mb-2 border-b border-gray-100 dark:border-slate-800 text-[11px] font-semibold text-gray-400 tracking-wide uppercase">
                            <div className="flex-1 min-w-[120px] pr-4">
                                {formatKeyToLabel(displayColumns[0])}
                            </div>
                            <div className="flex items-center gap-4 flex-shrink-0">
                                {displayColumns.slice(1).map((colKey, cIdx) => {
                                    const isLast = cIdx === displayColumns.length - 2;
                                    return (
                                        <span key={cIdx} className={`${getColumnStyle(colKey, isLast)} block`}>
                                            {formatKeyToLabel(colKey)}
                                        </span>
                                    );
                                })}
                            </div>
                        </div>
                    )}

                    <div className="space-y-2.5">
                        {mappedItems.map((item: any, i) => {
                            const clickable = isRowClickable(item.raw);

                            if (item.isProgress) {
                                const numVal = typeof item.value === "number"
                                    ? item.value
                                    : parseFloat(String(item.value).replace(/[^0-9.-]/g, "")) || 0;

                                let maxScale = 10;
                                if (String(item.value).includes("%") || item.label.toLowerCase().includes("percent")) {
                                    maxScale = 100;
                                } else if (item.maxScale && Number(item.maxScale) > 0) {
                                    maxScale = Number(item.maxScale);
                                } else {
                                    maxScale = Math.max(10, Math.ceil(numVal / 10) * 10);
                                }

                                const fillPercent = Math.min(100, Math.max(0, (numVal / maxScale) * 100));

                                return (
                                    <div
                                        key={i}
                                        onClick={() => clickable && handleRowClick(item.raw)}
                                        className={`pt-1 ${clickable ? "cursor-pointer hover:bg-gray-50/70 dark:hover:bg-slate-800/60 p-1 -mx-1 rounded-md transition-colors" : ""}`}
                                    >
                                        <div className="flex items-center justify-between text-xs font-medium text-gray-400 mb-2">
                                            <span>{item.label}</span>
                                            {numVal !== maxScale && numVal > 0 && String(item.value).includes("%") && (
                                                <span className="text-xs font-semibold text-gray-700 dark:text-slate-200">{item.value}</span>
                                            )}
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <span className="text-xs font-semibold text-gray-700 dark:text-slate-300">0</span>
                                            <div className="flex-1 h-2 bg-gray-100 dark:bg-slate-800 rounded-full overflow-hidden">
                                                <div
                                                    className="h-full bg-[#14b8a6] rounded-full transition-all duration-500"
                                                    style={{ width: `${fillPercent}%` }}
                                                />
                                            </div>
                                            <span className="text-xs font-semibold text-gray-700 dark:text-slate-300">{maxScale}</span>
                                        </div>
                                    </div>
                                );
                            }

                            // Multi-Column Row Layout (supports HTML markup, colors, and N columns)
                            return (
                                <div
                                    key={i}
                                    onClick={() => clickable && handleRowClick(item.raw)}
                                    style={{
                                        backgroundColor: item.rowBgColor ? `${item.rowBgColor}20` : undefined
                                    }}
                                    className={`flex items-center justify-between py-2 px-1 border-b border-gray-100 last:border-0 rounded transition-colors ${clickable ? "cursor-pointer hover:bg-gray-50/70" : ""
                                        }`}
                                >
                                    <div className="flex-1 min-w-[120px] pr-4">
                                        {isHtmlString(item.rawLabel) ? (
                                            <div
                                                className="text-xs font-medium text-gray-800 leading-normal inline-block"
                                                dangerouslySetInnerHTML={{ __html: decodeHtmlString(item.rawLabel) }}
                                            />
                                        ) : (
                                            <span
                                                className="text-xs font-medium text-gray-700 dark:text-slate-200"
                                                title={item.label}
                                                style={{
                                                    display: "-webkit-box",
                                                    WebkitBoxOrient: "vertical",
                                                    WebkitLineClamp: 3,
                                                    overflow: "hidden",
                                                    wordBreak: "break-word",
                                                }}
                                            >
                                                {item.label}
                                            </span>
                                        )}
                                        {item.subtitle && (
                                            isHtmlString(item.subtitle) ? (
                                                <div
                                                    className="text-[10px] text-gray-400 mt-0.5 leading-normal"
                                                    dangerouslySetInnerHTML={{ __html: decodeHtmlString(item.subtitle) }}
                                                />
                                            ) : (
                                                <span
                                                    className="text-[10px] text-gray-400 mt-0.5"
                                                    title={item.subtitle}
                                                    style={{
                                                        display: "-webkit-box",
                                                        WebkitBoxOrient: "vertical",
                                                        WebkitLineClamp: 3,
                                                        overflow: "hidden",
                                                        wordBreak: "break-word",
                                                    }}
                                                >
                                                    {item.subtitle}
                                                </span>
                                            )
                                        )}
                                    </div>
                                    <div className="flex items-center gap-4 flex-shrink-0">
                                        {item.columns && item.columns.length > 0 ? (
                                            item.columns.map((col: any, cIdx: number) => {
                                                const isLast = cIdx === item.columns.length - 1;
                                                const colStyle = getColumnStyle(col.key || displayColumns[cIdx + 1] || "", isLast);

                                                if (col.isBadge) {
                                                    return (
                                                        <span
                                                            key={cIdx}
                                                            className={`${colStyle} inline-flex items-center`}
                                                        >
                                                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border leading-none ${col.badgeClass}`}>
                                                                {col.value}
                                                            </span>
                                                        </span>
                                                    );
                                                }
                                                if (col.isHtml) {
                                                    return (
                                                        <span
                                                            key={cIdx}
                                                            className={`${colStyle} text-xs`}
                                                            style={{
                                                                display: "-webkit-box",
                                                                WebkitBoxOrient: "vertical",
                                                                WebkitLineClamp: 3,
                                                                overflow: "hidden",
                                                                wordBreak: "break-word",
                                                            }}
                                                            dangerouslySetInnerHTML={{ __html: decodeHtmlString(col.rawValue) }}
                                                        />
                                                    );
                                                }
                                                const isDesc = (col.key || "").toLowerCase().includes("desc") || (col.key || "").toLowerCase().includes("remark");
                                                return (
                                                    <span
                                                        key={cIdx}
                                                        className={`${colStyle} ${isDesc ? "text-xs font-normal text-gray-600 dark:text-slate-300" : "text-xs font-medium text-gray-700 dark:text-slate-200"}`}
                                                        title={typeof col.value === "string" ? col.value : undefined}
                                                        style={{
                                                            display: "-webkit-box",
                                                            WebkitBoxOrient: "vertical",
                                                            WebkitLineClamp: 3,
                                                            overflow: "hidden",
                                                            wordBreak: "break-word",
                                                        }}
                                                    >
                                                        {col.value}
                                                    </span>
                                                );
                                            })
                                        ) : (
                                            <>
                                                {item.badge && (
                                                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border leading-none ${item.badgeClass}`}>
                                                        {item.badge}
                                                    </span>
                                                )}
                                                {item.value && (
                                                    isHtmlString(item.rawValue) ? (
                                                        <span
                                                            className="min-w-[50px] text-right text-xs inline-flex items-center justify-end"
                                                            dangerouslySetInnerHTML={{ __html: decodeHtmlString(item.rawValue) }}
                                                        />
                                                    ) : (
                                                        <span className="min-w-[50px] text-right text-sm font-semibold text-gray-800 tracking-tight">
                                                            {item.value}
                                                        </span>
                                                    )
                                                )}
                                            </>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        );
    };

    return (
        <DashboardChartCard
            id={`widget-card-container-${componentId}`}
            title={title}
            className={className}
            headerAction={headerAction}
            bodyMaxHeight={height}
            showMenu={!!(isExcel || isPdf)}
            onExportExcel={isExcel ? handleExportExcel : undefined}
            onExportPdf={isPdf ? handleExportPdf : undefined}
        >
            {renderListContent()}
        </DashboardChartCard>
    );
};

export default GenericListWidget;
