import { useEffect, useMemo, useState, useCallback, useRef } from "react";
import { useLocation } from "react-router-dom";
import { usePageParams } from "../../../common/hooks/usePageParams";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  RadialLinearScale,
  Title,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  RadialLinearScale,
  Title,
  Tooltip,
  Legend,
  Filler
);

import DashboardStatCard from "../components/DashboardStatCard";
import RecentProspectsTable from "../components/RecentDealsTable";
import GenericListWidget from "../components/GenericListWidget";
import GenericChartWidget from "../components/GenericChartWidget";
import CallActivityTimeline from "../components/CallActivityTimeline";
import WorldMapWidget from "../components/WorldMapWidget";
import KanbanBoardWidget from "../components/KanbanBoardWidget";
import GanttChartWidget from "../components/GanttChartWidget";
import EmbeddedReportWidget from "../components/EmbeddedReportWidget";
import TaskListWidget from "../components/TaskListWidget";
import KpiGroupWidget from "../components/KpiGroupWidget";
import ReportTemplateWidget from "../components/ReportTemplateWidget";
import DashboardTopSection from "../../../common/components/DashboardTopSection";
import CustomizeWidgetsModal from "../components/CustomizeWidgetsModal";
import DashboardSettingsView from "../components/DashboardSettingsView";
import LazyWidgetWrapper from "../components/LazyWidgetWrapper";
import type { DashboardConfiguration, DashboardComponentFilter } from "../types/DashboardConfig.types";
import { getDashboardLayout, getDashboardComponentFilters } from "../services/DashboardService";
import { useMenu } from "../../../menucontext";
import { resolveMenuPath } from "../../../common/utils/menuRouteMap";
import { useAuth } from "../../../common/hooks/useAuth";
import DataTableFilter from "../../../common/components/table/DataTableFilter";
import { useDropdownOptions } from "../../../common/hooks/useDropdownOptions";
import { usePermission } from "../../../common/hooks/usePermission";
import DashboardInfoCard from "../../../common/components/infoCard/DashboardInfoCard";
import HelpDrawer from "../../../common/components/help/HelpDrawer";
import { checkIsHelpEnabled } from "../../../common/components/PageHeaderSection";

// --- Component Mapping & Column Spans ---------------------------------------

const getWidgetComponent = (
  widgetKey: string,
  typeId: number,
  storeProcedure?: string
): React.ComponentType<any> => {
  // 1. Authoritative check by ComponentTypeId
  if (typeId === 1) return DashboardStatCard;
  if (typeId === 2) return RecentProspectsTable;
  if (typeId >= 3 && typeId <= 9) return GenericChartWidget;
  if (typeId === 10) return CallActivityTimeline;
  if (typeId === 11) return GanttChartWidget;
  if (typeId === 12) return KanbanBoardWidget;
  if (typeId === 13 || typeId === 15) return GenericListWidget;
  if (typeId === 14) return TaskListWidget;
  if (typeId === 16) return WorldMapWidget;
  if (typeId === 17) return EmbeddedReportWidget;
  if (typeId === 18) return KpiGroupWidget;
  if (typeId === 19) return ReportTemplateWidget;
  if (typeId === 20) return DashboardInfoCard;

  // 2. Name-based heuristics fallback
  const name = (widgetKey || "").toLowerCase();
  const sp = (storeProcedure || "").toLowerCase();

  if (name.includes("kanban")) return KanbanBoardWidget;
  if (name.includes("gantt")) return GanttChartWidget;
  if (name.includes("task")) return TaskListWidget;
  if (name.includes("report") || sp.includes("report")) return EmbeddedReportWidget;
  if (name.includes("kpigroup") || name.includes("groupkpi")) return KpiGroupWidget;
  if (name.includes("timeline") || name.includes("calendar")) return CallActivityTimeline;
  if (name.includes("followup") || name.includes("follow-up") || name.includes("upcoming") || name.includes("activity")) return GenericListWidget;
  if (name.includes("geomap") || name.includes("worldmap")) return WorldMapWidget;

  return GenericChartWidget;
};

const COL_SPAN_CLASSES: Record<number, string> = {
  1: "lg:col-span-1",
  2: "lg:col-span-2",
  3: "lg:col-span-3",
  4: "lg:col-span-4",
  5: "lg:col-span-5",
  6: "lg:col-span-6",
  7: "lg:col-span-7",
  8: "lg:col-span-8",
  9: "lg:col-span-9",
  10: "lg:col-span-10",
  11: "lg:col-span-11",
  12: "lg:col-span-12",
};

const ROW_SPAN_CLASSES: Record<number, string> = {
  1: "lg:row-span-1",
  2: "lg:row-span-2",
  3: "lg:row-span-3",
  4: "lg:row-span-4",
  5: "lg:row-span-5",
  6: "lg:row-span-6",
  7: "lg:row-span-7",
  8: "lg:row-span-8",
};

const getStatGridClass = (count: number) => {
  if (count <= 1) return "grid grid-cols-1 gap-2 w-full";
  if (count === 2) return "grid grid-cols-1 sm:grid-cols-2 gap-2 w-full";
  if (count === 3) return "grid grid-cols-1 sm:grid-cols-3 gap-2 w-full";
  if (count === 4) return "grid grid-cols-2 sm:grid-cols-4 gap-2 w-full";
  if (count === 5) return "grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2 w-full";
  if (count === 6) return "grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2 w-full";
  return "grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-8 gap-2 w-full";
};

function DashboardSkeleton() {
  return (
    <div className="space-y-2 px-2 w-full animate-pulse">
      {/* Stat Cards Skeleton Row */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-8 gap-2 w-full">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="flex flex-col p-3 rounded-2xl border border-gray-100 dark:border-slate-800 bg-gray-50/50 dark:bg-slate-900/70 min-h-[110px]">
            <div className="w-9 h-9 rounded-full bg-gray-200/60 dark:bg-slate-800 mb-2" />
            <div className="w-16 h-3 bg-gray-200/60 dark:bg-slate-800 rounded mb-4" />
            <div className="w-12 h-6 bg-gray-200/80 dark:bg-slate-700 rounded mt-auto" />
          </div>
        ))}
      </div>

      {/* Charts Skeleton Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-2">
        <div className="lg:col-span-6 border border-gray-100 dark:border-slate-800 rounded-3xl p-2 bg-white dark:bg-slate-900 min-h-[240px] flex flex-col justify-between">
          <div>
            <div className="w-24 h-4 bg-gray-200 dark:bg-slate-800 rounded mb-2" />
            <div className="w-32 h-3 bg-gray-100 dark:bg-slate-800/70 rounded" />
          </div>
          <div className="w-full h-32 bg-gray-50 dark:bg-slate-800/50 rounded-xl mt-4" />
        </div>
        <div className="lg:col-span-3 border border-gray-100 dark:border-slate-800 rounded-3xl p-2 bg-white dark:bg-slate-900 min-h-[240px] flex flex-col justify-between">
          <div>
            <div className="w-24 h-4 bg-gray-200 dark:bg-slate-800 rounded mb-2" />
            <div className="w-32 h-3 bg-gray-100 dark:bg-slate-800/70 rounded" />
          </div>
          <div className="w-full h-32 bg-gray-50 dark:bg-slate-800/50 rounded-xl mt-4" />
        </div>
        <div className="lg:col-span-3 border border-gray-100 dark:border-slate-800 rounded-3xl p-2 bg-white dark:bg-slate-900 min-h-[240px] flex flex-col justify-between">
          <div>
            <div className="w-24 h-4 bg-gray-200 dark:bg-slate-800 rounded mb-2" />
            <div className="w-32 h-3 bg-gray-100 dark:bg-slate-800/70 rounded" />
          </div>
          <div className="w-full h-32 bg-gray-50 dark:bg-slate-800/50 rounded-xl mt-4" />
        </div>
      </div>

      {/* Charts Skeleton Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-2">
        <div className="lg:col-span-8 border border-gray-100 dark:border-slate-800 rounded-3xl p-2 bg-white dark:bg-slate-900 min-h-[240px] flex flex-col justify-between">
          <div>
            <div className="w-24 h-4 bg-gray-200 dark:bg-slate-800 rounded mb-2" />
            <div className="w-32 h-3 bg-gray-100 dark:bg-slate-800/70 rounded" />
          </div>
          <div className="w-full h-32 bg-gray-50 dark:bg-slate-800/50 rounded-xl mt-4" />
        </div>
        <div className="lg:col-span-4 border border-gray-100 dark:border-slate-800 rounded-3xl p-2 bg-white dark:bg-slate-900 min-h-[240px] flex flex-col justify-between">
          <div>
            <div className="w-24 h-4 bg-gray-200 dark:bg-slate-800 rounded mb-2" />
            <div className="w-32 h-3 bg-gray-100 dark:bg-slate-800/70 rounded" />
          </div>
          <div className="w-full h-32 bg-gray-50 dark:bg-slate-800/50 rounded-xl mt-4" />
        </div>
      </div>
    </div>
  );
}

// --- Dashboard Page -----------------------------------------------------------

export default function DashboardPage({ allowDefaultFallback = true }: { allowDefaultFallback?: boolean } = {}) {
  const location = useLocation();
  const { user } = useAuth();

  const { menuItems } = useMenu();

  const currentMenu = useMemo(() => {
    const target = location.pathname.toLowerCase();
    const findMatch = (nodes: any[]): any => {
      for (const item of nodes) {
        const subs = item.subItems || item.children;
        if (Array.isArray(subs) && subs.length > 0) {
          const foundInSub = findMatch(subs);
          if (foundInSub) return foundInSub;
        }
        const navUrl = String(item.navigationUrl || "").trim().toLowerCase();
        if (navUrl && navUrl === target) return item;
        if (resolveMenuPath(item).split("?")[0].toLowerCase() === target) return item;
      }
      return null;
    };
    return findMatch(menuItems);
  }, [menuItems, location.pathname]);

  const defaultTitle = (currentMenu as any)?.menuCaption || (currentMenu as any)?.menuText || "Dashboard";
  const defaultSubtitle = (currentMenu as any)?.menuDescription || "";

  // Resolve formId from page params directly
  const { SourceFormId, pageTitle, pageSubtitle } = usePageParams(
    defaultTitle,
    defaultSubtitle
  );

  const formId = SourceFormId || currentMenu?.formId || 101;
  const permission = usePermission(formId);
  const [isHelpOpen, setIsHelpOpen] = useState(false);

  const canShowHelp = useMemo(() => {
    return (permission?.canHelp ?? false) || checkIsHelpEnabled(formId);
  }, [permission?.canHelp, formId]);



  // 2. Fetch DashboardConfiguration rows strictly from /api/Dashboard/component/list
  const [configs, setConfigs] = useState<DashboardConfiguration[]>([]);
  const [dbComponents, setDbComponents] = useState<Record<number, any>>({});
  const [filters, setFilters] = useState<DashboardComponentFilter[]>([]);
  const [loadingLayout, setLoadingLayout] = useState(true);
  const [loadedFormId, setLoadedFormId] = useState<number | null>(null);
  const [isCustomizeModalOpen, setIsCustomizeModalOpen] = useState(false);
  const [isSettingsViewOpen, setIsSettingsViewOpen] = useState(false);

  const componentFiltersMap = useMemo(() => {
    const map: Record<number, DashboardComponentFilter[]> = {};
    (filters || []).forEach((f: any) => {
      const id = f.dashboardComponentId ?? f.DashboardComponentId;
      if (id !== undefined && id !== null) {
        if (!map[id]) map[id] = [];
        map[id].push(f);
      }
    });
    return map;
  }, [filters]);

  // Global filters state
  const [commonFiltersConfig, setCommonFiltersConfig] = useState<DashboardComponentFilter[]>([]);
  const [showGlobalFilterPanel, setShowGlobalFilterPanel] = useState(false);
  const [hasOpenedGlobalFilterPanel, setHasOpenedGlobalFilterPanel] = useState(false);
  const [appliedGlobalFilters, setAppliedGlobalFilters] = useState<Record<string, any>>({});

  useEffect(() => {
    const hasFilterInList = Object.values(dbComponents).some((comp: any) => {
      const typeId = Number(comp.componentTypeId ?? comp.ComponentTypeId);
      return typeId === 21;
    });
    if (!hasFilterInList) return;

    const fetchCommonFilters = async () => {
      try {
        const res = await getDashboardComponentFilters(0);
        const isOk = res && (res.code === 200 || (res as any).Code === 200);
        if (isOk) {
          const rawData = res.data ?? (res as any).Data;
          const allFilters = Array.isArray(rawData) ? rawData : (Array.isArray(rawData?.data) ? rawData.data : []);
          // As per user request: only show if DashboardComponentId = 0 is found
          const common = allFilters.filter((f: any) => (f.dashboardComponentId ?? f.DashboardComponentId) === 0);
          setCommonFiltersConfig(common);
          setFilters(allFilters);
        }
      } catch (err) {
        console.error("Error fetching common dashboard filters:", err);
      }
    };
    fetchCommonFilters();
  }, [dbComponents]);

  const combinedLookupCriteria = useMemo(() => {
    const isStatic = (cfg: any) => {
      const q = cfg.lookupQuery || cfg.LookupQuery;
      return q && typeof q === "string" && q.trim().startsWith("[");
    };
    const componentCodes = (filters || [])
      .filter((cfg) => !isStatic(cfg) && (cfg.lookupSource?.toLowerCase() === "lookupoptions" || !cfg.lookupSource) && cfg.fieldName)
      .map((cfg) => cfg.fieldName as string);
    const globalCodes = (commonFiltersConfig || [])
      .filter((cfg) => !isStatic(cfg) && (cfg.lookupSource?.toLowerCase() === "lookupoptions" || !cfg.lookupSource) && cfg.fieldName)
      .map((cfg) => cfg.fieldName as string);
    return Array.from(new Set([...componentCodes, ...globalCodes])).join(",");
  }, [filters, commonFiltersConfig]);

  const combinedFilters = useMemo(() => {
    return [...(filters || []), ...(commonFiltersConfig || [])];
  }, [filters, commonFiltersConfig]);

  const { fetchSources, optionsMap } = useDropdownOptions(
    [],
    formId,
    null,
    hasOpenedGlobalFilterPanel ? combinedLookupCriteria : "",
    true,
    "",
    false,
    undefined,
    hasOpenedGlobalFilterPanel ? combinedFilters : []
  );

  const hasFetchedDashboardGlobalFiltersRef = useRef(false);
  useEffect(() => {
    if (!hasOpenedGlobalFilterPanel) return;
    if (hasFetchedDashboardGlobalFiltersRef.current) return;
    if (commonFiltersConfig && commonFiltersConfig.length > 0) {
      hasFetchedDashboardGlobalFiltersRef.current = true;
      const sourcesToFetch: string[] = [];
      let hasLookupOptions = false;
      commonFiltersConfig.forEach((f: any) => {
        const lkSource = f.lookupSource || f.LookupSource;
        const lkQuery = f.lookupQuery || f.LookupQuery;
        const fName = f.fieldName || f.FieldName;
        const cName = f.controlName || f.ControlName;
        const isJsonQuery = lkQuery && typeof lkQuery === "string" && lkQuery.trim().startsWith("[");
        if (isJsonQuery) return;
        if (lkSource) {
          if (lkSource.toLowerCase() === "lookupoptions") {
            hasLookupOptions = true;
          } else {
            sourcesToFetch.push(lkSource);
          }
        } else if (lkQuery && !isJsonQuery && (fName || cName)) {
          sourcesToFetch.push(fName || cName);
        }
      });
      if (hasLookupOptions) {
        sourcesToFetch.push("LookupOptions");
      }
      if (sourcesToFetch.length > 0) {
        fetchSources(sourcesToFetch);
      }
    }
  }, [hasOpenedGlobalFilterPanel, commonFiltersConfig, combinedLookupCriteria, fetchSources]);

  const globalFiltersConfigMapped = useMemo(() => {
    if (!commonFiltersConfig) return [];
    return commonFiltersConfig.map((f: any) => {
      let type: any = "select";
      const ctLower = (f.controlType || f.ControlType || "").toLowerCase();
      if (ctLower === "daterange") {
        type = "dateRange";
      } else if (ctLower === "date") {
        type = "date";
      } else if (ctLower === "input" || ctLower === "textbox" || ctLower === "text") {
        type = "input";
      } else if (ctLower === "multiselect") {
        type = "multiSelect";
      }

      const lkSource = f.lookupSource || f.LookupSource;
      const lkQuery = f.lookupQuery || f.LookupQuery;
      const fName = f.fieldName || f.FieldName;
      const cName = f.controlName || f.ControlName;
      const fCaption = f.fieldCaption || f.FieldCaption;

      let options: { label: string; value: string; isDefault?: boolean }[] = [];

      // Check if lkQuery is a JSON string of static options
      if (lkQuery && typeof lkQuery === "string" && lkQuery.trim().startsWith("[")) {
        try {
          const parsed = JSON.parse(lkQuery.trim());
          if (Array.isArray(parsed) && parsed.length > 0) {
            options = parsed.map((item: any) => ({
              label: String(item.label ?? item.value ?? ""),
              value: String(item.value ?? item.label ?? ""),
              isDefault: Boolean(item.isDefault ?? item.IsDefault ?? false),
            }));
          }
        } catch {
          // ignore error
        }
      }

      if (options.length === 0) {
        const lookupKey = (lkSource?.toLowerCase() === "lookupoptions")
          ? fName
          : (lkSource || (lkQuery && !lkQuery.trim().startsWith("[") ? (fName || cName) : undefined));
        if (lookupKey) {
          const cleanKey = lookupKey.replace(/\s+/g, "");
          const matchKey = Object.keys(optionsMap).find(
            (k) => k.toLowerCase().replace(/\s+/g, "") === cleanKey.toLowerCase()
          );
          options = (matchKey && optionsMap[matchKey]) || optionsMap[lookupKey] || optionsMap[cleanKey] || optionsMap[lookupKey.toLowerCase()] || optionsMap[cleanKey.toLowerCase()] || [];
        } else if (fName?.toLowerCase() === "isactive" || fName?.toLowerCase() === "active") {
          options = [
            { label: "Active", value: "true" },
            { label: "Inactive", value: "false" },
          ];
        }
      }

      let defVal = f.defaultValue ?? f.DefaultValue;
      const isGroupByField = (fName || cName || "").toLowerCase().replace(/[^a-z0-9]/g, "").includes("groupby");
      if (!isGroupByField) {
        defVal = undefined;
      } else if (!defVal || defVal === "0") {
        const defOpt = options.find((o) => o.isDefault);
        if (defOpt) {
          defVal = defOpt.value;
        }
      }

      return {
        key: fName || cName,
        label: fCaption || cName,
        type,
        options,
        placeholder: fCaption ? `All ${fCaption}` : undefined,
        lookupSource: lkSource || undefined,
        fieldName: fName || undefined,
        lookupQuery: lkQuery || undefined,
        LookupQuery: lkQuery || undefined,
        controlType: f.controlType || f.ControlType || undefined,
        controlName: cName || undefined,
        isMandatory: !!(f.isMandatory ?? f.IsMandatory),
        defaultValue: defVal,
      };
    });
  }, [commonFiltersConfig, optionsMap]);

  // 1. Gather all incoming criteria from URL query params and router location.state
  const incomingCriteria = useMemo(() => {
    const crit: Record<string, any> = {};

    // From router location.state (if redirected via navigate(..., { state: ... }))
    if (location.state && typeof location.state === "object") {
      Object.entries(location.state).forEach(([k, v]) => {
        if (v !== undefined && v !== null && v !== "" && v !== 0 && v !== "0") {
          crit[k] = v;
        }
      });
    }

    // From URL search params (?accountMasterId=840018&requestTitle=GH...)
    try {
      const searchParams = new URLSearchParams(location.search);
      searchParams.forEach((val, key) => {
        if (!["f", "pn", "pd", "mode", "embedded", "formId"].includes(key)) {
          if (val !== undefined && val !== null && val !== "") {
            crit[key] = val;
          }
        }
      });
    } catch {
      // ignore
    }

    return crit;
  }, [location.search, location.state]);

  // Helper to validate whether a value is a legitimate entity ID and not a reserved type keyword
  const isValidEntityId = (val: any): boolean => {
    if (val === undefined || val === null || val === "" || val === 0 || val === "0") return false;
    const s = String(val).trim().toLowerCase();
    return !["account", "lead", "product", "customer", "null", "undefined", "true", "false", "[object object]"].includes(s);
  };

  // 2. Smart Criteria Matching Engine: Match incoming criteria against commonFiltersConfig
  useEffect(() => {
    if (!commonFiltersConfig || commonFiltersConfig.length === 0) return;
    const criteriaKeys = Object.keys(incomingCriteria);
    if (criteriaKeys.length === 0) return;

    const matchedFilters: Record<string, any> = {};

    commonFiltersConfig.forEach((f) => {
      const filterKey = f.fieldName || f.controlName;
      if (!filterKey) return;

      const fieldNameLower = (f.fieldName || "").toLowerCase().replace(/[^a-z0-9]/g, "");
      const controlNameLower = (f.controlName || "").toLowerCase().replace(/[^a-z0-9]/g, "");
      const captionLower = (f.fieldCaption || "").toLowerCase().replace(/[^a-z0-9]/g, "");
      const lookupLower = (f.lookupSource || "").toLowerCase().replace(/[^a-z0-9]/g, "");

      const isAccountFilter =
        controlNameLower === "account" ||
        controlNameLower === "accountid" ||
        controlNameLower === "accountmasterid" ||
        controlNameLower === "customer" ||
        controlNameLower === "customeraccount" ||
        fieldNameLower === "accountmasterid" ||
        fieldNameLower === "partyaccountmasterid" ||
        fieldNameLower === "accountid" ||
        lookupLower.includes("account");

      const isLeadFilter =
        controlNameLower === "lead" ||
        controlNameLower === "leadid" ||
        controlNameLower === "leadmasterid" ||
        fieldNameLower === "leadid" ||
        fieldNameLower === "leadmasterid" ||
        lookupLower.includes("lead");

      const isProductFilter =
        controlNameLower === "product" ||
        controlNameLower === "productid" ||
        controlNameLower === "productmasterid" ||
        fieldNameLower === "productid" ||
        fieldNameLower === "productmasterid" ||
        lookupLower.includes("product");

      let matchedVal: any = undefined;

      // Rule A: Direct name match with incoming criteria key
      for (const [k, v] of Object.entries(incomingCriteria)) {
        const kLower = k.toLowerCase().replace(/[^a-z0-9]/g, "");
        if (
          kLower &&
          (kLower === fieldNameLower ||
            kLower === controlNameLower ||
            kLower === captionLower)
        ) {
          matchedVal = v;
          break;
        }
      }

      // If an entity filter was matched by Rule A, ensure the value is a valid entity ID
      if ((isAccountFilter || isLeadFilter || isProductFilter) && !isValidEntityId(matchedVal)) {
        matchedVal = undefined;
      }

      // Rule C: Entity Semantic match:
      // 1. Account
      if (matchedVal === undefined && isAccountFilter) {
        const accVal =
          incomingCriteria.accountMasterId ||
          incomingCriteria.partyAccountMasterId ||
          incomingCriteria.accountId ||
          (incomingCriteria.customerType === "Account" ? incomingCriteria.customerId : undefined);

        if (isValidEntityId(accVal)) {
          matchedVal = accVal;
        }
      }

      // 2. Lead
      if (matchedVal === undefined && isLeadFilter) {
        const leadVal =
          incomingCriteria.leadId ||
          incomingCriteria.leadMasterId ||
          (incomingCriteria.customerType === "Lead" ? incomingCriteria.customerId : undefined);

        if (isValidEntityId(leadVal)) {
          matchedVal = leadVal;
        }
      }

      // 3. Product
      if (matchedVal === undefined && isProductFilter) {
        const prodVal = incomingCriteria.productId || incomingCriteria.productMasterId;
        if (isValidEntityId(prodVal)) {
          matchedVal = prodVal;
        }
      }

      // 4. Product Serial No
      if (matchedVal === undefined) {
        const isSerialFilter =
          controlNameLower.includes("serial") ||
          fieldNameLower.includes("serial");

        if (isSerialFilter) {
          const serialVal = incomingCriteria.productSerialNo || incomingCriteria.serialNo;
          if (serialVal && String(serialVal).trim() !== "") {
            matchedVal = serialVal;
          }
        }
      }

      // 5. Request Title
      if (matchedVal === undefined) {
        const isTitleFilter =
          controlNameLower === "requesttitle" ||
          fieldNameLower === "requesttitle" ||
          controlNameLower === "title";

        if (isTitleFilter) {
          const titleVal = incomingCriteria.requestTitle || incomingCriteria.title;
          if (titleVal && String(titleVal).trim() !== "") {
            matchedVal = titleVal;
          }
        }
      }

      // 6. Generic ID fallback
      if (matchedVal === undefined && isValidEntityId(incomingCriteria.id)) {
        const idVal = incomingCriteria.id;
        const priorityEntity = (
          incomingCriteria.primaryEntity ||
          incomingCriteria.entityType ||
          (incomingCriteria.productId ? "product" : "") ||
          (incomingCriteria.leadId ? "lead" : "") ||
          "account"
        ).toLowerCase();

        if (isProductFilter && priorityEntity === "product") {
          matchedVal = idVal;
        } else if (isLeadFilter && priorityEntity === "lead") {
          matchedVal = idVal;
        } else if (isAccountFilter && priorityEntity === "account") {
          matchedVal = idVal;
        }
      }

      // Format matched value
      if (matchedVal !== undefined && matchedVal !== null && String(matchedVal).trim() !== "") {
        const ctLower = (f.controlType || "").toLowerCase();
        if (ctLower === "multiselect") {
          matchedFilters[filterKey] = Array.isArray(matchedVal) ? matchedVal : [String(matchedVal)];
        } else {
          matchedFilters[filterKey] = String(matchedVal);
        }
      }
    });

    if (Object.keys(matchedFilters).length > 0) {
      setAppliedGlobalFilters((prev) => {
        let isDifferent = false;
        for (const [k, v] of Object.entries(matchedFilters)) {
          if (JSON.stringify(prev[k]) !== JSON.stringify(v)) {
            isDifferent = true;
            break;
          }
        }
        if (!isDifferent) return prev;
        return {
          ...prev,
          ...matchedFilters,
        };
      });
    }
  }, [commonFiltersConfig, incomingCriteria]);



  const globalFilterParams = useMemo(() => {
    const params: Record<string, any> = {};
    const filterCriteriaParts: string[] = [];

    const searchParams = new URLSearchParams(location.search);
    const priorityEntity = (
      searchParams.get("primaryEntity") ||
      searchParams.get("entityType") ||
      (location.state as any)?.primaryEntity ||
      (location.state as any)?.entityType ||
      (searchParams.has("productId") && (!searchParams.has("accountMasterId") || searchParams.get("id") === searchParams.get("productId")) ? "product" : "") ||
      (searchParams.has("leadId") ? "lead" : "") ||
      (searchParams.has("accountMasterId") ? "account" : "") ||
      "account"
    ).toLowerCase().trim();

    const isLeadInUrl = searchParams.has("leadId") || searchParams.has("LeadId");
    const isAccountInUrl = searchParams.has("accountMasterId") || searchParams.has("AccountMasterId") || searchParams.has("partyAccountMasterId");
    const isProductInUrl = searchParams.has("productId") || searchParams.has("ProductId") || searchParams.has("productMasterId");

    searchParams.forEach((val, key) => {
      if (key !== "f" && key !== "pn" && key !== "pd" && key !== "mode" && key !== "formId") {
        params[key] = val;
        const lowerKey = key.toLowerCase();
        if (lowerKey === "id") {
          if (isValidEntityId(val)) {
            params["id"] = val;
            params["Id"] = val;
            if (priorityEntity === "product" || (isProductInUrl && !isAccountInUrl)) {
              params["ProductId"] = val;
              params["productId"] = val;
              params["ProductMasterId"] = val;
              params["productMasterId"] = val;
            } else if (priorityEntity === "lead" || (isLeadInUrl && !isAccountInUrl)) {
              params["LeadId"] = val;
              params["leadId"] = val;
            } else {
              params["AccountMasterId"] = val;
              params["accountMasterId"] = val;
            }
          }
        }
        if (lowerKey === "leadid") {
          if (isValidEntityId(val)) {
            params["leadId"] = val;
            params["LeadId"] = val;
            if (priorityEntity === "lead") {
              params["id"] = val;
              params["Id"] = val;
            }
          }
        }
        if (lowerKey === "accountmasterid" || lowerKey === "partyaccountmasterid") {
          if (isValidEntityId(val)) {
            params["accountMasterId"] = val;
            params["AccountMasterId"] = val;
            params["partyAccountMasterId"] = val;
            params["PartyAccountMasterId"] = val;
            if (priorityEntity === "account") {
              params["id"] = val;
              params["Id"] = val;
            }
          }
        }
        if (lowerKey === "productid" || lowerKey === "productmasterid") {
          if (isValidEntityId(val)) {
            params["productId"] = val;
            params["ProductId"] = val;
            params["productMasterId"] = val;
            params["ProductMasterId"] = val;
            if (priorityEntity === "product") {
              params["id"] = val;
              params["Id"] = val;
            }
          }
        }
        if (lowerKey === "productserialno" || lowerKey === "serialno") {
          params["productSerialNo"] = val;
          params["ProductSerialNo"] = val;
        }
      }
    });

    let activeAccountFilter: any = null;
    let activeLeadFilter: any = null;
    let activeProductFilter: any = null;

    Object.keys(appliedGlobalFilters).forEach((key) => {
      const val = appliedGlobalFilters[key];
      const lowerKey = key.toLowerCase().replace(/[^a-z0-9]/g, "");

      if (val && typeof val === "object" && ("from" in val || "to" in val)) {
        if (val.from || val.to) {
          params[key] = val;
          params[`${key}From`] = val.from || "";
          params[`${key}To`] = val.to || "";
          if (key === "date") {
            params["fromDate"] = val.from || "";
            params["toDate"] = val.to || "";
          }
          if (val.from) filterCriteriaParts.push(`${key}From='${val.from}'`);
          if (val.to) filterCriteriaParts.push(`${key}To='${val.to}'`);
        }
      } else {
        if (Array.isArray(val)) {
          if (val.length > 0) {
            params[key] = val.join("|");
            filterCriteriaParts.push(`${key}='${val.join("|")}'`);
          }
        } else if (val !== undefined && val !== null && val !== "" && val !== "0" && val !== 0) {
          // Check if this filter is Account-related
          if (
            lowerKey === "accountname" ||
            lowerKey === "accountmasterid" ||
            lowerKey === "accountid" ||
            lowerKey === "partyaccountmasterid" ||
            lowerKey === "partneraccountmasterid" ||
            lowerKey === "customername" ||
            lowerKey === "account"
          ) {
            if (isValidEntityId(val)) {
              activeAccountFilter = val;
            }
            return;
          }
          // Check if this filter is Lead-related
          else if (
            lowerKey === "leadid" ||
            lowerKey === "leadmasterid" ||
            lowerKey === "leadtitle" ||
            lowerKey === "leadname" ||
            lowerKey === "lead"
          ) {
            if (isValidEntityId(val)) {
              activeLeadFilter = val;
            }
            return;
          }
          // Check if this filter is Product-related
          else if (
            lowerKey === "productid" ||
            lowerKey === "productmasterid" ||
            lowerKey === "productname" ||
            lowerKey === "productcode" ||
            lowerKey === "product"
          ) {
            if (isValidEntityId(val)) {
              activeProductFilter = val;
            }
            return;
          }

          params[key] = val;

          const isDateKey = key.toLowerCase().includes("date") || key.toLowerCase().includes("from") || key.toLowerCase().includes("to");
          const isSearchText = key === "searchText" || key.toLowerCase().includes("search");
          const isNumeric = typeof val === "number" || (!isNaN(Number(val)) && !isNaN(parseFloat(val)) && String(val).trim() !== "");
          if (isDateKey || isSearchText || !isNumeric) {
            filterCriteriaParts.push(`${key}='${val}'`);
          } else {
            filterCriteriaParts.push(`${key}=${val}`);
          }
        }
      }
    });

    // Handle entity parameters according to priorityEntity
    if (priorityEntity === "product" || activeProductFilter) {
      const prodId = activeProductFilter || params["productId"] || params["productMasterId"] || searchParams.get("productId") || searchParams.get("id");
      if (isValidEntityId(prodId)) {
        params["productId"] = prodId;
        params["ProductId"] = prodId;
        params["productMasterId"] = prodId;
        params["ProductMasterId"] = prodId;
        params["id"] = prodId;
        params["Id"] = prodId;

        const isNumeric = typeof prodId === "number" || (!isNaN(Number(prodId)) && !isNaN(parseFloat(prodId)) && String(prodId).trim() !== "");
        if (isNumeric) {
          if (!filterCriteriaParts.some((p) => p.startsWith("ProductId="))) {
            filterCriteriaParts.push(`ProductId=${prodId}`);
          }
          if (!filterCriteriaParts.some((p) => p.startsWith("ProductMasterId="))) {
            filterCriteriaParts.push(`ProductMasterId=${prodId}`);
          }
          if (!filterCriteriaParts.some((p) => p.startsWith("id="))) {
            filterCriteriaParts.push(`id=${prodId}`);
          }
        } else {
          if (!filterCriteriaParts.some((p) => p.startsWith("ProductName="))) {
            filterCriteriaParts.push(`ProductName='${prodId}'`);
          }
        }
      }

      // Keep secondary account if valid, but do NOT override id or zero out productId
      if (isValidEntityId(activeAccountFilter)) {
        params["accountMasterId"] = activeAccountFilter;
        params["partyAccountMasterId"] = activeAccountFilter;
      }
    } else if (priorityEntity === "lead" || activeLeadFilter) {
      const leadId = activeLeadFilter || params["leadId"] || searchParams.get("leadId") || searchParams.get("id");
      if (isValidEntityId(leadId)) {
        params["leadId"] = leadId;
        params["id"] = leadId;

        const isNumeric = typeof leadId === "number" || (!isNaN(Number(leadId)) && !isNaN(parseFloat(leadId)) && String(leadId).trim() !== "");
        if (isNumeric) {
          if (!filterCriteriaParts.some((p) => p.startsWith("LeadId="))) {
            filterCriteriaParts.push(`LeadId=${leadId}`);
          }
          if (!filterCriteriaParts.some((p) => p.startsWith("id="))) {
            filterCriteriaParts.push(`id=${leadId}`);
          }
        } else {
          params["leadTitle"] = leadId;
          if (!filterCriteriaParts.some((p) => p.startsWith("LeadTitle="))) {
            filterCriteriaParts.push(`LeadTitle='${leadId}'`);
          }
        }
      }
    } else {
      // Account is priority
      const accId = activeAccountFilter || params["accountMasterId"] || params["partyAccountMasterId"] || searchParams.get("accountMasterId") || searchParams.get("id");
      if (isValidEntityId(accId)) {
        params["accountMasterId"] = accId;
        params["partyAccountMasterId"] = accId;
        params["id"] = accId;

        const isNumeric = typeof accId === "number" || (!isNaN(Number(accId)) && !isNaN(parseFloat(accId)) && String(accId).trim() !== "");
        if (isNumeric) {
          if (!filterCriteriaParts.some((p) => p.startsWith("AccountMasterId="))) {
            filterCriteriaParts.push(`AccountMasterId=${accId}`);
          }
          if (!filterCriteriaParts.some((p) => p.startsWith("PartyAccountMasterId="))) {
            filterCriteriaParts.push(`PartyAccountMasterId=${accId}`);
          }
          if (!filterCriteriaParts.some((p) => p.startsWith("id="))) {
            filterCriteriaParts.push(`id=${accId}`);
          }
        } else {
          if (!filterCriteriaParts.some((p) => p.startsWith("AccountMasterId="))) {
            filterCriteriaParts.push(`AccountMasterId='${accId}'`);
          }
        }
      }
    }

    // Cleanse any leftover keys with spaces or unwanted criteria parts
    const cleanCriteriaParts = filterCriteriaParts.filter((p) => {
      const lower = p.toLowerCase().trim();
      if (
        lower.startsWith("account name=") ||
        lower.startsWith("accountname=") ||
        lower.startsWith("customer name=") ||
        lower.startsWith("customername=") ||
        lower.startsWith("lead title=") ||
        lower.startsWith("product name=") ||
        lower === "accountmasterid='account'" ||
        lower === "accountmasterid=account" ||
        lower === "partyaccountmasterid='account'" ||
        lower === "partyaccountmasterid=account" ||
        lower === "productid=account" ||
        lower === "productid='account'" ||
        lower === "productmasterid=account" ||
        lower === "productmasterid='account'" ||
        lower === "id=account" ||
        lower === "id='account'"
      ) {
        return false;
      }
      return true;
    });

    delete params["Account Name"];
    delete params["Lead Title"];
    delete params["Product Name"];
    delete params["accountName"];
    delete params["AccountName"];
    delete params["customerName"];
    delete params["CustomerName"];

    // Ensure groupBy is explicitly populated and passed to SP
    const activeGrp = appliedGlobalFilters["groupBy"] || appliedGlobalFilters["GroupBy"] ||
      Object.entries(appliedGlobalFilters).find(([k]) => k.toLowerCase().replace(/[^a-z0-9]/g, "") === "groupby")?.[1] ||
      globalFiltersConfigMapped.find(c => c.key.toLowerCase().replace(/[^a-z0-9]/g, "") === "groupby")?.defaultValue;
    if (activeGrp && String(activeGrp).trim() !== "" && String(activeGrp) !== "0") {
      params["groupBy"] = String(activeGrp).trim();
      params["GroupBy"] = String(activeGrp).trim();
      if (!cleanCriteriaParts.some((p) => p.toLowerCase().startsWith("groupby="))) {
        cleanCriteriaParts.push(`groupBy='${String(activeGrp).trim()}'`);
      }
    }

    const criteriaStr = cleanCriteriaParts.join(",");
    params["filterCriteria"] = criteriaStr;
    const explicitOtherCrit = searchParams.get("otherCriteria") || (location.state as any)?.otherCriteria;
    if (explicitOtherCrit && String(explicitOtherCrit).trim() !== "") {
      params["otherCriteria"] = explicitOtherCrit;
    } else {
      delete params["otherCriteria"];
    }
    return params;
  }, [appliedGlobalFilters, location.search, location.state]);

  const fetchLayout = useCallback(async (bypassCache = true) => {
    setLoadingLayout(true);
    try {
      let response = await getDashboardLayout(
        1,
        0,
        undefined,
        formId,
        Number(user?.userMasterId ?? user?.userID ?? user?.userId ?? 0),
        Number(user?.userRoleId ?? user?.roleId ?? 0),
        undefined,
        undefined,
        undefined,
        undefined,
        bypassCache
      );
      if (
        allowDefaultFallback &&
        (!response || response.code !== 200 || !Array.isArray(response.data?.data) || response.data.data.length === 0) &&
        formId !== 101
      ) {
        response = await getDashboardLayout(
          1,
          0,
          undefined,
          101,
          Number(user?.userMasterId ?? user?.userID ?? user?.userId ?? 0),
          Number(user?.userRoleId ?? user?.roleId ?? 0),
          undefined,
          undefined,
          undefined,
          undefined,
          bypassCache
        );
      }
      if (response && response.code === 200 && response.data) {
        const rawList = (response.data.data || []) as any[];
        const seenIds = new Set<number>();
        const apiComponents = rawList.filter((comp: any) => {
          const id = Number(comp.dashboardComponentId ?? comp.DashboardComponentId);
          if (!id || seenIds.has(id)) return false;
          seenIds.add(id);
          return true;
        });

        const compMap: Record<number, any> = {};
        if (Array.isArray(apiComponents)) {
          apiComponents.forEach((comp) => {
            const id = comp.dashboardComponentId ?? comp.DashboardComponentId;
            if (id) compMap[id] = comp;
          });
        }
        setDbComponents(compMap);
        const apiConfigs: DashboardConfiguration[] = apiComponents.map((comp: any) => ({
          dashboardConfigurationId: comp.dashboardConfigurationId ?? comp.DashboardConfigurationId ?? comp.dashboardComponentId,
          formId: formId,
          dashboardComponentId: comp.dashboardComponentId ?? comp.DashboardComponentId,
          placementRowIndex: comp.placementRowIndex ?? comp.PlacementRowIndex ?? 0,
          placementColumnIndex: comp.placementColumnIndex ?? comp.PlacementColumnIndex ?? 0,
          displayOrder: comp.displayOrder ?? comp.DisplayOrder ?? 0,
          width: comp.width ?? comp.Width ?? 12,
          height: comp.height ?? comp.Height ?? 250,
          isActive: true,
        }));

        setConfigs(apiConfigs);
        setLoadedFormId(formId);
      } else {
        setConfigs([]);
        setFilters([]);
        setLoadedFormId(formId);
      }
    } catch (error) {
      console.error("Failed to fetch dashboard layout from API", error);
      setConfigs([]);
      setFilters([]);
      setLoadedFormId(formId);
    } finally {
      setLoadingLayout(false);
    }
  }, [formId, user?.userMasterId, user?.userRoleId]);

  useEffect(() => {
    setConfigs([]);
    setDbComponents({});
    fetchLayout(true);
  }, [fetchLayout]);

  // Preserve scroll position across drilldown navigation
  useEffect(() => {
    const scrollPos = sessionStorage.getItem(`dashboard_scroll_${formId}`);
    if (scrollPos) {
      setTimeout(() => {
        window.scrollTo({ top: parseInt(scrollPos, 10), behavior: "instant" });
      }, 0);
    }

    const handleScroll = () => {
      sessionStorage.setItem(`dashboard_scroll_${formId}`, String(window.scrollY));
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, [formId]);

  // Filter and sort active widgets by PlacementRowIndex ASC, then DisplayOrder ASC
  const visibleConfigs = useMemo(() => {
    const active = configs
      .filter((c) => c.isActive)
      .sort((a, b) => {
        const rowA = Number(a.placementRowIndex ?? 0);
        const rowB = Number(b.placementRowIndex ?? 0);
        if (rowA !== rowB) return rowA - rowB;
        return Number(a.displayOrder ?? 0) - Number(b.displayOrder ?? 0);
      });
    return active;
  }, [configs, formId]);

  // Helper to resolve component details (database first, no master list fallback)
  const resolveCompMaster = useCallback((config: DashboardConfiguration) => {
    const dbComp = dbComponents[config.dashboardComponentId];
    if (dbComp) {
      const dbTitle = dbComp.componentTitle || dbComp.ComponentTitle || "";
      const rawTypeId = dbComp.componentTypeId ?? dbComp.ComponentTypeId ?? dbComp.typeId ?? dbComp.TypeId ?? 1;
      const dbTypeId = Number(rawTypeId);
      const derivedKey = (dbTypeId === 1 || dbTypeId === 18)
        ? (dbTitle.toLowerCase().replace(/[^a-z0-9]/g, "") + (dbTitle.toLowerCase().endsWith("card") ? "" : "card"))
        : dbTitle.toLowerCase().replace(/[^a-z0-9]/g, "");

      return {
        dashboardComponentId: config.dashboardComponentId,
        componentTitle: dbTitle,
        componentTypeId: dbTypeId,
        resultStoreProcedure: dbComp.resultStoreProcedure || dbComp.ResultStoreProcedure,
        drilldownStoreProcedure: dbComp.drilldownStoreProcedure || dbComp.DrilldownStoreProcedure,
        resultApiUrl: dbComp.resultApiUrl || dbComp.ResultAPIURL,
        chartSettingsJson: dbComp.chartSettingsJson || dbComp.ChartSettingsJson,
        refreshIntervalSecond: dbComp.refreshIntervalSecond || dbComp.RefreshIntervalSecond,
        isFilterEnabled: dbComp.isFilterEnabled !== undefined ? !!dbComp.isFilterEnabled : (dbComp.IsFilterEnabled !== undefined ? !!dbComp.IsFilterEnabled : false),
        isFullscreenEnabled: dbComp.isFullscreenEnabled !== undefined ? dbComp.isFullscreenEnabled : (dbComp.IsFullscreenEnabled !== undefined ? dbComp.IsFullscreenEnabled : true),
        isExcelExportEnabled: dbComp.isExcelExportEnabled !== undefined ? dbComp.isExcelExportEnabled : (dbComp.IsExcelExportEnabled !== undefined ? dbComp.IsExcelExportEnabled : true),
        isPdfExportEnabled: dbComp.isPdfExportEnabled !== undefined ? dbComp.isPdfExportEnabled : (dbComp.IsPdfExportEnabled !== undefined ? dbComp.IsPdfExportEnabled : true),
        isActive: dbComp.isActive !== undefined ? dbComp.isActive : (dbComp.IsActive !== undefined ? dbComp.IsActive : true),
        widgetKey: dbComp.widgetKey || dbComp.WidgetKey || dbComp.resultStoreProcedure || dbComp.ResultStoreProcedure || derivedKey,
      };
    }

    return null;
  }, [dbComponents]);

  // Filter out Top Filter component (type 21) from grid widgets
  const validConfigs = useMemo(() => {
    return visibleConfigs.filter((config) => {
      const compMaster = resolveCompMaster(config);
      return !compMaster || compMaster.componentTypeId !== 21;
    });
  }, [visibleConfigs, resolveCompMaster]);

  const hasFilterComponent = useMemo(() => {
    // 1. Check if any active mapped component in dbComponents is ComponentType 21 (Filter)
    const hasInDb = Object.values(dbComponents).some((comp: any) => {
      const typeId = comp.componentTypeId ?? comp.ComponentTypeId;
      const isActive = comp.isActive !== false && comp.IsActive !== false;
      return Number(typeId) === 21 && isActive;
    });
    if (hasInDb) return true;

    // 2. Fallback check in visibleConfigs
    return visibleConfigs.some((config) => {
      const compMaster = resolveCompMaster(config);
      return compMaster && compMaster.componentTypeId === 21;
    });
  }, [dbComponents, visibleConfigs, resolveCompMaster]);

  const hasInfoWidget = useMemo(() => {
    return validConfigs.some(
      (c) => resolveCompMaster(c)?.componentTypeId === 20
    );
  }, [validConfigs, resolveCompMaster]);

  // Calculate how many rows the other widgets occupy so the Info Dashboard spans all those rows in the 12-grid
  const infoRowSpan = useMemo(() => {
    const infoConfig = validConfigs.find(
      (c) => resolveCompMaster(c)?.componentTypeId === 20
    );
    if (!infoConfig) return 1;

    const infoWidth = (infoConfig.width && infoConfig.width >= 1 && infoConfig.width <= 6)
      ? infoConfig.width
      : 4;

    const availableColsPerRow = 12 - infoWidth;

    const otherWidgets = validConfigs.filter(
      (c) => resolveCompMaster(c)?.componentTypeId !== 20
    );

    if (otherWidgets.length === 0) return 1;

    let currentRowCols = 0;
    let rowCount = 1;

    otherWidgets.forEach((cfg) => {
      const isStat = [1, 18].includes(resolveCompMaster(cfg)?.componentTypeId ?? 0);
      const w = cfg.width && cfg.width >= 1 && cfg.width <= 12 ? cfg.width : (isStat ? 3 : 12);
      const effectiveW = Math.min(w, availableColsPerRow);

      if (currentRowCols + effectiveW > availableColsPerRow) {
        rowCount++;
        currentRowCols = effectiveW;
      } else {
        currentRowCols += effectiveW;
      }
    });

    return Math.max(1, rowCount);
  }, [validConfigs, resolveCompMaster]);

  // Group all widgets by placementRowIndex so each row in configuration renders as an independent grid row
  const groupedRowConfigs = useMemo(() => {
    if (hasInfoWidget) {
      return null;
    }

    const rowMap: Record<number, DashboardConfiguration[]> = {};
    validConfigs.forEach((cfg) => {
      const r = Number(cfg.placementRowIndex ?? 0);
      if (!rowMap[r]) rowMap[r] = [];
      rowMap[r].push(cfg);
    });

    const sortedRows = Object.keys(rowMap)
      .map(Number)
      .sort((a, b) => a - b);

    return sortedRows.map((r) => {
      const configs = rowMap[r].sort(
        (a, b) => (Number(a.displayOrder) || 0) - (Number(b.displayOrder) || 0)
      );
      const isAllStats =
        configs.length > 0 &&
        configs.every((c) => {
          const t = resolveCompMaster(c)?.componentTypeId;
          return t === 1 || t === 18;
        });

      return {
        rowIndex: r,
        isAllStats,
        configs,
      };
    });
  }, [validConfigs, hasInfoWidget, resolveCompMaster]);

  const activeFilterCount = useMemo(() => {
    let count = 0;
    const countedKeys = new Set<string>();
    (globalFiltersConfigMapped || []).forEach((cfg) => {
      const val = appliedGlobalFilters[cfg.key];
      if (val !== undefined && val !== null && val !== "" && val !== "0" && val !== 0) {
        countedKeys.add(cfg.key);
        if (Array.isArray(val)) {
          if (val.length > 0) count++;
        } else if (typeof val === "object" && (val.from || val.to)) {
          count++;
        } else {
          count++;
        }
      }
    });
    return count;
  }, [appliedGlobalFilters, globalFiltersConfigMapped]);

  const isLoading = loadingLayout || loadedFormId !== formId;

  const renderWidgetItem = (
    config: DashboardConfiguration,
    index: number,
    options: { isStatRow?: boolean; initialVisible?: boolean } = {}
  ) => {
    const compMaster = resolveCompMaster(config);
    if (!compMaster) return null;

    const isStat = compMaster.componentTypeId === 1;
    const isInfo = compMaster.componentTypeId === 20;
    const Widget = (getWidgetComponent(compMaster.widgetKey, compMaster.componentTypeId, compMaster.resultStoreProcedure) || (isStat ? DashboardStatCard : GenericChartWidget)) as React.ComponentType<any>;
    if (!Widget) return null;

    const dbComp = dbComponents[config.dashboardComponentId];
    const displayTitle = dbComp?.componentTitle || (dbComp as any)?.ComponentTitle || compMaster.componentTitle || "";

    let parsedChartConfig: any = undefined;
    if (!options.isStatRow) {
      const rawChartConfig = dbComp?.chartSettingsJson || dbComp?.ChartSettingsJson || dbComp?.resultApiUrl || dbComp?.ResultAPIURL;
      if (rawChartConfig && (rawChartConfig.startsWith("{") || rawChartConfig.startsWith("["))) {
        try {
          parsedChartConfig = JSON.parse(rawChartConfig);
        } catch { }
      }
    }

    const dbSpan = config.width;
    const span = (dbSpan && dbSpan >= 1 && dbSpan <= 12) ? dbSpan : (isInfo ? 4 : (isStat ? 3 : 12));
    const colSpanClass = options.isStatRow ? "w-full" : (COL_SPAN_CLASSES[span] || "lg:col-span-12");
    const rowSpanClass = !options.isStatRow && isInfo ? (ROW_SPAN_CLASSES[Math.min(infoRowSpan, 8)] || "lg:row-span-2") : "";

    return (
      <LazyWidgetWrapper
        key={config.dashboardComponentId}
        className={`${colSpanClass} ${rowSpanClass} ${!options.isStatRow && isInfo ? "h-full" : ""}`.trim()}
        minHeight={options.isStatRow ? 110 : (config.height || (isStat ? 110 : 250))}
        initialVisible={options.initialVisible ?? false}
        title={displayTitle}
      >
        <Widget
          className={options.isStatRow ? "w-full" : `w-full h-full ${isInfo ? "h-full" : ""}`.trim()}
          chartType={options.isStatRow ? undefined : (dbComp?.chartType || dbComp?.ChartType || undefined)}
          chartConfig={parsedChartConfig}
          componentTypeId={compMaster.componentTypeId}
          controlName={compMaster.resultStoreProcedure || compMaster.widgetKey}
          title={displayTitle}
          isFullscreen={options.isStatRow ? false : compMaster.isFullscreenEnabled}
          isExcel={options.isStatRow ? false : compMaster.isExcelExportEnabled}
          isPdf={options.isStatRow ? false : compMaster.isPdfExportEnabled}
          componentId={config.dashboardComponentId}
          height={options.isStatRow ? undefined : config.height}
          formId={formId}
          isFilterEnabled={compMaster.isFilterEnabled}
          componentFilters={componentFiltersMap[config.dashboardComponentId]}
          drilldownStoreProcedure={compMaster.drilldownStoreProcedure}
          refreshIntervalSecond={compMaster.refreshIntervalSecond}
          filterParams={globalFilterParams}
          index={index}
          displayOrder={config.displayOrder ?? index}
        />
      </LazyWidgetWrapper>
    );
  };

  return (
    <>
      <div className="space-y-2 min-h-full pb-20 md:pb-8 overflow-x-hidden">
        <DashboardTopSection
          title={isSettingsViewOpen ? "Manage Dashboard Widgets" : pageTitle}
          subtitle={isSettingsViewOpen ? "Manage database queries, chart types, and layout order." : pageSubtitle}
          showFilter={hasFilterComponent}
          onFilter={() => {
            setHasOpenedGlobalFilterPanel(true);
            setShowGlobalFilterPanel(true);
          }}
          filterCount={activeFilterCount}
          showHelp={!isSettingsViewOpen && canShowHelp}
          onHelp={() => setIsHelpOpen(true)}
          showExport={!isSettingsViewOpen}
          showImport={false}
          showEditMode={!isSettingsViewOpen}
          showAdd={false}
          showSettings={!isSettingsViewOpen && (permission?.canCustomizeLayout ?? false)}
          showBack={isSettingsViewOpen}
          onBack={() => setIsSettingsViewOpen(false)}
          onAdd={() => window.dispatchEvent(new Event("open-quick-add"))}
          onAddMouseEnter={() => window.dispatchEvent(new Event("open-quick-add"))}
          onSettings={() => setIsSettingsViewOpen(true)}
        />

        {isLoading && !isSettingsViewOpen && <DashboardSkeleton />}

        {isSettingsViewOpen && (
          <div className="px-2 animate-fade-in">
            <DashboardSettingsView
              onClose={() => setIsSettingsViewOpen(false)}
              formId={formId}
              currentConfigs={configs}
              dbComponents={dbComponents}
              onSave={() => {
                fetchLayout(true);
              }}
            />
          </div>
        )}

        {!isLoading && !isSettingsViewOpen && (
          <div className="space-y-2">
            {validConfigs.length > 0 && (
              groupedRowConfigs ? (
                <div className="space-y-2">
                  {groupedRowConfigs.map((rowGroup) => {
                    if (rowGroup.isAllStats) {
                      return (
                        <div key={rowGroup.rowIndex} className={getStatGridClass(rowGroup.configs.length)}>
                          {rowGroup.configs.map((config, index) =>
                            renderWidgetItem(config, index, { isStatRow: true, initialVisible: false })
                          )}
                        </div>
                      );
                    }

                    return (
                      <section key={rowGroup.rowIndex} className="grid grid-cols-1 lg:grid-cols-12 gap-2">
                        {rowGroup.configs.map((config, index) =>
                          renderWidgetItem(config, index, { initialVisible: rowGroup.rowIndex === 0 && index === 0 })
                        )}
                      </section>
                    );
                  })}
                </div>
              ) : (
                <section className="grid grid-cols-1 lg:grid-cols-12 gap-2">
                  {validConfigs.map((config, index) =>
                    renderWidgetItem(config, index, { initialVisible: (config.placementRowIndex ?? 0) === 0 && index < 2 })
                  )}
                </section>
              )
            )}
          </div>
        )}

      </div>
      <CustomizeWidgetsModal
        isOpen={isCustomizeModalOpen}
        onClose={() => setIsCustomizeModalOpen(false)}
        formId={formId}
        currentConfigs={configs}
        dbComponents={dbComponents}
        onSave={() => {
          fetchLayout(true);
        }}
      />
      <DataTableFilter
        isOpen={showGlobalFilterPanel}
        onClose={() => setShowGlobalFilterPanel(false)}
        onApply={(filters) => setAppliedGlobalFilters(filters)}
        onReset={() => setAppliedGlobalFilters({})}
        filtersConfig={globalFiltersConfigMapped}
        initialFilters={appliedGlobalFilters}
        formId={formId}
      />
      {/* Help Drawer */}
      {canShowHelp && (
        <HelpDrawer
          isOpen={isHelpOpen}
          onClose={() => setIsHelpOpen(false)}
          formId={formId}
          pageTitle={pageTitle}
        />
      )}
    </>
  );
}
