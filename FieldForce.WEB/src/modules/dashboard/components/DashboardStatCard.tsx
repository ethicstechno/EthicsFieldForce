import React, { useState, useEffect, useCallback, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
    faArrowRightLong,
    faPhone,
    faCalendarCheck,
    faUserTie,
    faUsers,
    faHandshake,
    faFileInvoice,
    faChartLine,
    faCartShopping,
    faCreditCard,
    faBoxesStacked,
    faClock,
    faListCheck,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { getDashboardWidgetData, hasCachedWidgetData } from "../services/DashboardService";
import { useMenu } from "../../../menucontext";
import { useLanguage } from "../../../contexts/LanguageContext";
import { useTheme } from "../../../contexts/ThemeContext";

// ─── Constants & Metadata ───────────────────────────────────────────────────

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
    "componenttitle",
];

const CARD_COLORS: Record<string, { primary: string; light: string }> = {
    "Total Lead": { primary: "#0284C7", light: "#EAF6FE" },
    "Sales Leads": { primary: "#4F46E5", light: "#EDF1FF" },
    "Quotations": { primary: "#7C3AED", light: "#F4F1FE" },
    "Sales Till Date": { primary: "#059669", light: "#E8FAF1" },
    "Order Due": { primary: "#D97706", light: "#FEFBF1" },
    "Payment Overdue": { primary: "#DC2626", light: "#FEF6F6" },
    "Stock Ready": { primary: "#0D9488", light: "#E9FBF7" },
    "Pending Approvals": { primary: "#EA580C", light: "#FFFBF5" },
};

const DEFAULT_PALETTE = [
    { primary: "#0284C7", light: "#EAF6FE" },
    { primary: "#4F46E5", light: "#EDF1FF" },
    { primary: "#7C3AED", light: "#F4F1FE" },
    { primary: "#059669", light: "#E8FAF1" },
    { primary: "#D97706", light: "#FEFBF1" },
    { primary: "#DC2626", light: "#FEF6F6" },
    { primary: "#0D9488", light: "#E9FBF7" },
    { primary: "#EA580C", light: "#FFFBF5" },
];

export interface CardMeta {
    title?: string;
    icon: React.ReactNode;
    color: string;
    defaultValue: string;
}

export const STAT_PALETTE: CardMeta[] = [
    { icon: <FontAwesomeIcon icon={faUsers} style={{ color: "#0284C7" }} className="w-4 h-4" />, color: "#EAF6FE", defaultValue: "0" },
    { icon: <FontAwesomeIcon icon={faHandshake} style={{ color: "#4F46E5" }} className="w-4 h-4" />, color: "#EDF1FF", defaultValue: "0" },
    { icon: <FontAwesomeIcon icon={faFileInvoice} style={{ color: "#7C3AED" }} className="w-4 h-4" />, color: "#F4F1FE", defaultValue: "0" },
    { icon: <FontAwesomeIcon icon={faChartLine} style={{ color: "#059669" }} className="w-4 h-4" />, color: "#E8FAF1", defaultValue: "0" },
    { icon: <FontAwesomeIcon icon={faCartShopping} style={{ color: "#D97706" }} className="w-4 h-4" />, color: "#FEFBF1", defaultValue: "0" },
    { icon: <FontAwesomeIcon icon={faCreditCard} style={{ color: "#DC2626" }} className="w-4 h-4" />, color: "#FEF6F6", defaultValue: "0" },
    { icon: <FontAwesomeIcon icon={faBoxesStacked} style={{ color: "#0D9488" }} className="w-4 h-4" />, color: "#E9FBF7", defaultValue: "0" },
    { icon: <FontAwesomeIcon icon={faClock} style={{ color: "#EA580C" }} className="w-4 h-4" />, color: "#FFFBF5", defaultValue: "0" },
];

const ArrowIcon = () => (
    <FontAwesomeIcon icon={faArrowRightLong} className="w-3 h-3" style={{ transform: "rotate(-45deg)" }} />
);

// ─── Helpers ────────────────────────────────────────────────────────────────

const getTargetRowValue = (row: any, key: string) => {
    if (!row) return undefined;
    const lowerKey = key.toLowerCase();
    const foundKey = Object.keys(row).find((k) => k.toLowerCase() === lowerKey);
    return foundKey ? row[foundKey] : undefined;
};

export const getStatCardMeta = (keyOrTitle?: string, fallbackTitle?: string, index?: number): CardMeta => {
    const paletteIndex = index !== undefined && index !== null && index >= 0 ? index : 0;
    const paletteMeta = STAT_PALETTE[paletteIndex % STAT_PALETTE.length];

    return {
        title: fallbackTitle || keyOrTitle || "Stat",
        icon: paletteMeta.icon,
        color: paletteMeta.color,
        defaultValue: paletteMeta.defaultValue || "0",
    };
};

function parseColor(colorStr: string): { r: number; g: number; b: number } | null {
    if (!colorStr || typeof colorStr !== "string") return null;
    const str = colorStr.trim();
    if (str.startsWith("#")) {
        let hex = str.slice(1);
        if (hex.length === 3) {
            hex = hex.split("").map((c) => c + c).join("");
        }
        if (hex.length >= 6) {
            const r = parseInt(hex.slice(0, 2), 16);
            const g = parseInt(hex.slice(2, 4), 16);
            const b = parseInt(hex.slice(4, 6), 16);
            if (!isNaN(r) && !isNaN(g) && !isNaN(b)) {
                return { r, g, b };
            }
        }
    } else if (str.startsWith("rgb")) {
        const match = str.match(/\d+/g);
        if (match && match.length >= 3) {
            return {
                r: parseInt(match[0], 10),
                g: parseInt(match[1], 10),
                b: parseInt(match[2], 10),
            };
        }
    }
    return null;
}

function getLuminance(r: number, g: number, b: number): number {
    return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
}

export interface CardColorPair {
    iconColor: string;
    bgColor: string;
    borderColor: string;
}

export const resolveCardColors = (
    colorValue?: string,
    title?: string,
    index: number = 0
): CardColorPair => {
    const trimmed = (colorValue || "").trim();

    // Check if matching preset by title exists and no explicit color provided
    if (!trimmed && title && CARD_COLORS[title]) {
        const preset = CARD_COLORS[title];
        return {
            iconColor: preset.primary,
            bgColor: preset.light,
            borderColor: `${preset.primary}35`,
        };
    }

    if (trimmed) {
        const parsed = parseColor(trimmed);
        if (parsed) {
            const { r, g, b } = parsed;
            const lum = getLuminance(r, g, b);

            if (lum > 0.82) {
                // Color is already a light pastel background (e.g. #EAF6FE)
                // Generate a rich, saturated version for the icon
                const darkR = Math.max(0, Math.min(255, Math.round(r * 0.38)));
                const darkG = Math.max(0, Math.min(255, Math.round(g * 0.38)));
                const darkB = Math.max(0, Math.min(255, Math.round(b * 0.52)));
                const iconColor = `#${darkR.toString(16).padStart(2, "0")}${darkG.toString(16).padStart(2, "0")}${darkB.toString(16).padStart(2, "0")}`;

                return {
                    iconColor,
                    bgColor: trimmed,
                    borderColor: `${iconColor}35`,
                };
            } else {
                // Color is primary/vibrant (e.g. #3B82F6, #10B981, #EF4444)
                // Icon gets this exact color, and background gets a soft light blend (90% white mix)
                const lightR = Math.round(r + (255 - r) * 0.90);
                const lightG = Math.round(g + (255 - g) * 0.90);
                const lightB = Math.round(b + (255 - b) * 0.90);
                const bgColor = `#${lightR.toString(16).padStart(2, "0")}${lightG.toString(16).padStart(2, "0")}${lightB.toString(16).padStart(2, "0")}`;
                const iconColor = `#${r.toString(16).padStart(2, "0")}${g.toString(16).padStart(2, "0")}${b.toString(16).padStart(2, "0")}`;

                return {
                    iconColor,
                    bgColor,
                    borderColor: `${iconColor}35`,
                };
            }
        }
    }

    // Default fallback from palette
    const paletteItem = DEFAULT_PALETTE[index % DEFAULT_PALETTE.length];
    return {
        iconColor: paletteItem.primary,
        bgColor: paletteItem.light,
        borderColor: `${paletteItem.primary}35`,
    };
};

const resolveCardIcon = (
    iconName?: string,
    title?: string,
    index: number = 0,
    iconColor: string = "#4F46E5"
): React.ReactNode => {
    const raw = (iconName || title || "").toLowerCase().trim();

    // Custom image or URL
    if (raw.startsWith("http") || raw.startsWith("/") || raw.startsWith("data:")) {
        return <img src={iconName} className="w-4 h-4 object-contain" alt="" />;
    }

    let faIcon = faUsers;

    if (raw.includes("prospect") || (raw.includes("lead") && !raw.includes("sales"))) {
        faIcon = faUsers;
    } else if (raw.includes("saleslead") || raw.includes("sales lead") || raw.includes("sales_lead") || raw === "lead") {
        faIcon = faHandshake;
    } else if (raw.includes("quot") || raw.includes("136") || raw.includes("estimate")) {
        faIcon = faFileInvoice;
    } else if (raw.includes("salestilldate") || raw.includes("sales till date") || raw.includes("revenue") || raw.includes("turnover") || raw === "sales") {
        faIcon = faChartLine;
    } else if (raw.includes("orderdue") || raw.includes("order due") || raw.includes("order_due") || raw.includes("salesorder") || raw.includes("sales order") || raw === "order") {
        faIcon = faCartShopping;
    } else if (raw.includes("payment") || raw.includes("overdue") || raw.includes("outstanding") || raw.includes("due")) {
        faIcon = faCreditCard;
    } else if (raw.includes("stock") || raw.includes("inventory") || raw.includes("warehouse")) {
        faIcon = faBoxesStacked;
    } else if (raw.includes("approval") || raw.includes("pending") || raw.includes("pending approval")) {
        faIcon = faClock;
    } else if (raw.includes("follow") || raw.includes("followup")) {
        faIcon = faCalendarCheck;
    } else if (raw.includes("task") || raw.includes("todo")) {
        faIcon = faListCheck;
    } else if (raw.includes("phone") || raw.includes("call")) {
        faIcon = faPhone;
    } else if (raw.includes("user") || raw.includes("customer") || raw.includes("client")) {
        faIcon = faUserTie;
    } else {
        const fallbacks = [faUsers, faHandshake, faFileInvoice, faChartLine, faCartShopping, faCreditCard, faBoxesStacked, faClock];
        faIcon = fallbacks[index % fallbacks.length];
    }

    return <FontAwesomeIcon icon={faIcon} style={{ color: iconColor }} className="w-4 h-4" />;
};

const formatCardValue = (val: any): string => {
    if (val === null || val === undefined) return "0";
    const str = String(val).trim();
    if (str === "") return "0";
    const num = Number(str.replace(/,/g, ""));
    if (!isNaN(num)) {
        if (num % 1 === 0) {
            return num.toLocaleString();
        }
        return num.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    }
    return str;
};

const isMetadataTable = (row: any) => {
    if (!row || typeof row !== "object") return false;
    const keys = Object.keys(row).map((k) => k.toLowerCase());
    const allowedMetadataKeys = [
        "isdrilldownenable",
        "isredirectenable",
        "redirectformid",
        "redirectrefrenceid",
        "redirectreferenceid",
        "totalcount",
        "groupby",
        "othercritarea",
        "othercriteria",
        "componenttitle",
        "id",
        "formid",
        "status",
        "message",
    ];
    return keys.every((k) => allowedMetadataKeys.includes(k));
};

const isMultiCardRows = (dataRows: any[]): boolean => {
    if (!dataRows || !Array.isArray(dataRows) || dataRows.length === 0) return false;
    const first = dataRows[0];
    if (!first || typeof first !== "object") return false;
    const keys = Object.keys(first).map((k) => k.toLowerCase());
    const hasTitle = keys.some((k) => ["title", "kpititle", "cardtitle", "statname", "name", "metricname", "label"].includes(k));
    const hasValue = keys.some((k) => ["value", "kpivalue", "statvalue", "total", "count", "metricvalue", "val"].includes(k));

    if (hasTitle && hasValue) return true;
    if (dataRows.length > 1 && hasTitle) return true;

    return false;
};

const findPathByFormId = (items: any[], targetFormId: number): string | null => {
    if (!items || !Array.isArray(items)) return null;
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

function colorWithAlpha(color: string, alpha: number): string {
    const parsed = parseColor(color);
    if (parsed) {
        return `rgba(${parsed.r}, ${parsed.g}, ${parsed.b}, ${alpha})`;
    }
    if (color && color.startsWith("#") && (color.length === 7 || color.length === 9)) {
        const hexAlpha = Math.round(Math.max(0, Math.min(1, alpha)) * 255).toString(16).padStart(2, "0");
        return `${color.slice(0, 7)}${hexAlpha}`;
    }
    return color;
}

// ─── StatCardItem Component ─────────────────────────────────────────────────

interface StatCardItemProps {
    title: string;
    value: string;
    icon: React.ReactNode;
    bgColor: string;
    iconColor: string;
    borderColor?: string;
    onClick?: () => void;
    isClickable?: boolean;
    className?: string;
    loading?: boolean;
}

function StatCardItem({
    title,
    value,
    icon,
    bgColor,
    iconColor,
    borderColor,
    onClick,
    isClickable = false,
    className = "",
    loading = false,
}: StatCardItemProps) {
    const { t } = useLanguage();
    const { isDark } = useTheme();
    const [hovered, setHovered] = useState(false);

    if (loading) {
        return (
            <div className={`flex flex-col p-2.5 rounded-2xl border border-gray-100 dark:border-slate-800/80 bg-gray-50/60 dark:bg-slate-900/60 min-h-[110px] animate-pulse ${className}`}>
                <div className="w-9 h-9 rounded-full bg-gray-200/70 dark:bg-slate-800/80 mb-2" />
                <div className="w-16 h-3 bg-gray-200/70 dark:bg-slate-800/80 rounded mb-4" />
                <div className="w-12 h-5 bg-gray-200/90 dark:bg-slate-800/90 rounded mt-auto" />
            </div>
        );
    }

    const effectiveBg = isDark
        ? `linear-gradient(145deg, rgba(22, 30, 46, 0.95) 0%, ${colorWithAlpha(iconColor, 0.14)} 100%)`
        : bgColor;

    const effectiveBorderColor = isDark
        ? (hovered && isClickable
            ? colorWithAlpha(iconColor, 0.65)
            : colorWithAlpha(iconColor, 0.28))
        : (hovered && isClickable
            ? (borderColor || `${iconColor}55`)
            : `${iconColor}20`);

    const effectiveShadow = isDark
        ? (hovered && isClickable
            ? `0 6px 20px ${colorWithAlpha(iconColor, 0.28)}, inset 0 1px 0 rgba(255, 255, 255, 0.08)`
            : `0 2px 8px rgba(0, 0, 0, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.05)`)
        : (hovered && isClickable
            ? `rgba(255, 255, 255, 0.6) -3px 0px, ${iconColor}20 0px 4px 12px`
            : "0 1px 3px rgba(0, 0, 0, 0.04)");

    const iconCircleBg = isDark ? colorWithAlpha(iconColor, 0.18) : "#FFFFFF";
    const iconCircleBorder = isDark ? `1.5px solid ${colorWithAlpha(iconColor, 0.38)}` : `1.5px solid ${iconColor}25`;

    return (
        <div
            className={`group relative flex flex-col p-2.5 rounded-2xl border transition-all duration-200 ease-out min-h-[110px] select-none ${isClickable ? "cursor-pointer hover:scale-[1.01]" : "cursor-default"
                } ${className}`}
            style={{
                background: effectiveBg,
                borderColor: effectiveBorderColor,
                boxShadow: effectiveShadow,
            }}
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
            onClick={isClickable ? onClick : undefined}
            title={t(title)}
        >
            {/* Icon Circle */}
            <div
                className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 transition-all duration-300 ease-in-out shadow-xs"
                style={{
                    backgroundColor: iconCircleBg,
                    border: iconCircleBorder,
                    transform: hovered && isClickable ? "translateY(28px)" : "translateY(0px)",
                    marginBottom: "10px",
                }}
            >
                {icon}
            </div>

            {/* Title */}
            <p
                className="text-xs font-medium leading-tight truncate text-gray-600 dark:text-slate-300 transition-all duration-300 ease-in-out"
                style={{
                    transform: hovered && isClickable ? "translateY(-36px)" : "translateY(0px)",
                    marginBottom: "6px",
                }}
            >
                {t(title)}
            </p>

            {/* Value + Arrow */}
            <div className="flex items-center justify-between gap-1 mt-auto order-2">
                <span
                    className="font-semibold leading-none truncate text-gray-900 dark:text-white notranslate"
                    translate="no"
                    style={{
                        fontSize: value.length > 7 ? "15px" : value.length > 5 ? "17px" : "20px",
                    }}
                >
                    {value}
                </span>
                {isClickable && (
                    <div
                        className="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 transition-all duration-200 shadow-xs"
                        style={{
                            backgroundColor: hovered
                                ? iconColor
                                : (isDark ? colorWithAlpha(iconColor, 0.16) : "#FFFFFF80"),
                            color: hovered ? "#FFFFFF" : iconColor,
                            border: `1px solid ${isDark ? colorWithAlpha(iconColor, 0.4) : `${iconColor}30`}`,
                        }}
                    >
                        <ArrowIcon />
                    </div>
                )}
            </div>
        </div>
    );
}

// ─── Main Component ─────────────────────────────────────────────────────────

export interface DashboardStatCardProps {
    className?: string;
    controlName?: string;
    title?: string;
    componentId?: number;
    componentTypeId?: number;
    filterParams?: Record<string, any>;
    drilldownStoreProcedure?: string | null;
    formId?: number;
    refreshIntervalSecond?: number;
    index?: number;
    displayOrder?: number;
    chartType?: string;
    isFullscreen?: boolean;
    isExcel?: boolean;
    isPdf?: boolean;
    isFilterEnabled?: boolean;
    componentFilters?: any[];
}

export default function DashboardStatCard({
    className = "",
    title,
    componentId,
    componentTypeId,
    filterParams,
    drilldownStoreProcedure,
    formId,
    refreshIntervalSecond,
    index,
    displayOrder,
}: DashboardStatCardProps) {
    const navigate = useNavigate();
    const { menuItems } = useMenu();

    const [loading, setLoading] = useState<boolean>(false);
    const [isMultiMode, setIsMultiMode] = useState<boolean>(componentTypeId === 18);
    const [cardList, setCardList] = useState<any[]>([]);
    const [singleValue, setSingleValue] = useState<string>("");
    const [singleRow, setSingleRow] = useState<any>(null);
    const [metadata, setMetadata] = useState<any>(null);

    const filterParamsStr = useMemo(() => JSON.stringify(filterParams || {}), [filterParams]);

    // Fetch live widget data
    useEffect(() => {
        if (!componentId) {
            return;
        }

        let isMounted = true;

        const fetchData = () => {
            const reqParam = { ...filterParams, formId: formId || filterParams?.formId };
            if (!hasCachedWidgetData(componentId, reqParam)) {
                setLoading(true);
            }
            getDashboardWidgetData(componentId, reqParam)
                .then((res) => {
                    if (!isMounted) return;
                    if (res && res.code === 200 && res.data) {
                        const data = res.data;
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

                        if (Array.isArray(data)) {
                            allTables = [data];
                        }

                        // Extract metadata table if present
                        let metaRow: any = null;
                        for (const tbl of allTables) {
                            if (tbl && tbl.length > 0 && isMetadataTable(tbl[0])) {
                                metaRow = tbl[0];
                                break;
                            }
                        }
                        setMetadata(metaRow);

                        // Extract data table
                        let selectedTable: any[] = [];
                        for (const tbl of allTables) {
                            if (tbl && tbl.length > 0 && !isMetadataTable(tbl[0])) {
                                selectedTable = tbl;
                                break;
                            }
                        }

                        if (selectedTable.length === 0 && allTables.length > 0) {
                            selectedTable = allTables[0];
                        }

                        // Determine if response is Multi-Card or Single-Card
                        const multiDetected = isMultiCardRows(selectedTable) || componentTypeId === 18;

                        if (multiDetected && selectedTable.length > 0) {
                            setIsMultiMode(true);
                            // Sort by DisplayOrder if available
                            const sortedRows = [...selectedTable].sort((a, b) => {
                                const orderA = Number(getTargetRowValue(a, "displayOrder") ?? getTargetRowValue(a, "displayorder") ?? 0);
                                const orderB = Number(getTargetRowValue(b, "displayOrder") ?? getTargetRowValue(b, "displayorder") ?? 0);
                                return orderA - orderB;
                            });
                            setCardList(sortedRows);
                        } else if (selectedTable.length > 0) {
                            setIsMultiMode(false);
                            const first = selectedTable[0];
                            setSingleRow(first);
                            const keys = Object.keys(first);
                            if (keys.length > 0) {
                                const valKey = keys.find((k) => ["value", "kpivalue", "total", "count", "metricvalue"].includes(k.toLowerCase())) || keys[0];
                                const rawVal = first[valKey];
                                setSingleValue(formatCardValue(rawVal));
                            }
                        } else {
                            setIsMultiMode(componentTypeId === 18);
                            setCardList([]);
                            setSingleRow(null);
                            setSingleValue("");
                        }
                    }
                })
                .catch((err) => {
                    console.error(`Error loading stat card (componentId: ${componentId}):`, err);
                })
                .finally(() => {
                    if (isMounted) setLoading(false);
                });
        };

        fetchData();

        let intervalId: any = null;
        if (refreshIntervalSecond && refreshIntervalSecond > 0) {
            intervalId = setInterval(() => {
                fetchData();
            }, refreshIntervalSecond * 1000);
        }

        return () => {
            isMounted = false;
            if (intervalId) {
                clearInterval(intervalId);
            }
        };
    }, [componentId, componentTypeId, filterParamsStr, refreshIntervalSecond, formId]);

    // Card click navigation handler (redirect or drilldown)
    const handleCardClick = useCallback(
        (targetRow: any, cardTitle: string) => {
            if (!targetRow) return;

            const isRedirVal = getTargetRowValue(targetRow, "isRedirectEnable");
            const redirectFormIdVal = getTargetRowValue(targetRow, "redirectFormId");
            const redirectRefIdVal =
                getTargetRowValue(targetRow, "redirectRefrenceId") ||
                getTargetRowValue(targetRow, "redirectReferenceId");

            const redirectFormId = redirectFormIdVal ? Number(redirectFormIdVal) : 0;
            const redirectRefId = redirectRefIdVal ? String(redirectRefIdVal) : "";

            const isRedirect =
                (isRedirVal === 1 || isRedirVal === true || isRedirVal === "1" || isRedirVal === "true" || (isRedirVal === undefined && redirectFormId > 0)) &&
                redirectFormId > 0;

            const cardDrilldownSp = getTargetRowValue(targetRow, "drilldownStoreProcedure") || drilldownStoreProcedure;
            const isDrillVal = getTargetRowValue(targetRow, "isDrilldownEnable");
            const isDrilldown =
                !isRedirect &&
                !!(
                    (isDrillVal === 1 || isDrillVal === true || isDrillVal === "1" || isDrillVal === "true" || (isDrillVal === undefined && cardDrilldownSp)) &&
                    cardDrilldownSp
                );

            if (isRedirect && redirectFormId) {
                const path = findPathByFormId(menuItems, redirectFormId);
                if (path) {
                    if (redirectRefId === "0" || redirectRefId === "") {
                        navigate(`${path}?formId=${redirectFormId}`);
                    } else {
                        navigate(`${path}?id=${redirectRefId}&formId=${redirectFormId}`);
                    }
                }
            } else if (isDrilldown && cardDrilldownSp) {
                const queryParams = new URLSearchParams();
                queryParams.append("componentId", String(componentId || 0));
                queryParams.append("drilldownStoreProcedure", cardDrilldownSp);
                queryParams.append("title", cardTitle);
                queryParams.append("componentTitle", title || cardTitle);
                if (formId) {
                    queryParams.append("formId", String(formId));
                }

                Object.entries(targetRow).forEach(([k, val]) => {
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
                        val !== "" &&
                        typeof val !== "object"
                    ) {
                        if (lowerKey === "groupby") {
                            queryParams.set("groupBy", String(val));
                        } else if (lowerKey === "othercriteria" || lowerKey === "othercritarea") {
                            queryParams.set("otherCriteria", String(val));
                        } else if (lowerKey === "drilldowncritarea" || lowerKey === "drilldowncriteria") {
                            queryParams.set("drilldownCritarea", String(val));
                        } else {
                            const camelKey = k.charAt(0).toLowerCase() + k.slice(1);
                            queryParams.set(camelKey, String(val));
                        }
                    }
                });

                navigate(`/dashboard/drilldown?${queryParams.toString()}`);
            }
        },
        [componentId, drilldownStoreProcedure, filterParams, formId, menuItems, navigate, title]
    );

    // ─── Case 1: Multi-Card KPI Rendering ────────────────────────────────────
    if (isMultiMode || componentTypeId === 18) {
        if (loading) {
            return (
                <div className={`col-span-full grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-8 gap-2 w-full ${className}`}>
                    {Array.from({ length: 4 }).map((_, i) => (
                        <StatCardItem
                            key={i}
                            title=""
                            value=""
                            icon={null}
                            bgColor="#f9fafb"
                            iconColor="#cbd5e1"
                            loading={true}
                        />
                    ))}
                </div>
            );
        }

        // Live rows returned from SP
        if (cardList.length > 0) {
            return (
                <div className={`col-span-full grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-8 gap-2 w-full ${className}`}>
                    {cardList.map((row, idx) => {
                        const cardTitle =
                            getTargetRowValue(row, "title") ||
                            getTargetRowValue(row, "kpiTitle") ||
                            getTargetRowValue(row, "cardTitle") ||
                            getTargetRowValue(row, "name") ||
                            `KPI ${idx + 1}`;

                        const rawValue =
                            getTargetRowValue(row, "value") ??
                            getTargetRowValue(row, "kpiValue") ??
                            getTargetRowValue(row, "total") ??
                            getTargetRowValue(row, "count") ??
                            "0";

                        const cardValue = formatCardValue(rawValue);
                        const rawColor = getTargetRowValue(row, "color");
                        const { iconColor, bgColor, borderColor } = resolveCardColors(rawColor, cardTitle, idx);
                        const rawIcon = getTargetRowValue(row, "icon");
                        const cardIcon = resolveCardIcon(rawIcon, cardTitle, idx, iconColor);

                        const isRedirVal = getTargetRowValue(row, "isRedirectEnable");
                        const redirFormId = getTargetRowValue(row, "redirectFormId");
                        const cardDrilldownSp = getTargetRowValue(row, "drilldownStoreProcedure") || drilldownStoreProcedure;
                        const isDrillVal = getTargetRowValue(row, "isDrilldownEnable");

                        const isClickable =
                            Boolean(redirFormId && (isRedirVal === 1 || isRedirVal === true || isRedirVal === "1" || isRedirVal === "true" || isRedirVal === undefined)) ||
                            Boolean(cardDrilldownSp && (isDrillVal === 1 || isDrillVal === true || isDrillVal === "1" || isDrillVal === "true" || isDrillVal === undefined));

                        return (
                            <StatCardItem
                                key={idx}
                                title={cardTitle}
                                value={cardValue}
                                icon={cardIcon}
                                bgColor={bgColor}
                                iconColor={iconColor}
                                borderColor={borderColor}
                                isClickable={isClickable}
                                onClick={() => handleCardClick(row, cardTitle)}
                            />
                        );
                    })}
                </div>
            );
        }

        // If no data returned from SP, render nothing (no static dummy fallback)
        return null;
    }

    // ─── Case 2: Single Stat Card Rendering ─────────────────────────────────
    const targetRow = metadata || singleRow;
    const spTitle = getTargetRowValue(targetRow, "title") || getTargetRowValue(targetRow, "kpiTitle");
    const spColor = getTargetRowValue(targetRow, "color");
    const spIcon = getTargetRowValue(targetRow, "icon");

    const paletteIndex =
        index !== undefined && index !== null && index >= 0
            ? index
            : displayOrder !== undefined && displayOrder !== null && displayOrder >= 0
                ? displayOrder
                : 0;

    const displayTitle = spTitle || title || "Stat";
    const displayValue = singleValue !== "" ? singleValue : (loading ? "" : "0");
    const { iconColor, bgColor, borderColor } = resolveCardColors(spColor, displayTitle, paletteIndex);
    const cardIcon = resolveCardIcon(spIcon, displayTitle, paletteIndex, iconColor);

    const isRedirVal = getTargetRowValue(targetRow, "isRedirectEnable");
    const redirFormId = getTargetRowValue(targetRow, "redirectFormId");
    const cardDrilldownSp = getTargetRowValue(targetRow, "drilldownStoreProcedure") || drilldownStoreProcedure;
    const isDrillVal = getTargetRowValue(targetRow, "isDrilldownEnable");

    const isClickable =
        Boolean(redirFormId && (isRedirVal === 1 || isRedirVal === true || isRedirVal === "1" || isRedirVal === "true")) ||
        Boolean(cardDrilldownSp && (isDrillVal === 1 || isDrillVal === true || isDrillVal === "1" || isDrillVal === "true"));

    return (
        <StatCardItem
            title={displayTitle}
            value={displayValue}
            icon={cardIcon}
            bgColor={bgColor}
            iconColor={iconColor}
            borderColor={borderColor}
            isClickable={isClickable}
            onClick={() => handleCardClick(targetRow, displayTitle)}
            className={className}
            loading={loading}
        />
    );
}