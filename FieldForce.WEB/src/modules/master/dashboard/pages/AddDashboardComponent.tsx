import { getConfig, getDeviceName } from "../../../../common/utils/configLoader";
import { useState, useEffect, useMemo, useCallback } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faPlus, faTrash, faChevronDown, faChevronUp, faSpinner, faArrowLeft, faEdit, faRotate,
  faChartPie, faCheck, faPrint, faEnvelope, faCog,
} from "@fortawesome/free-solid-svg-icons";
import filterIcon from "../../../../assets/Dashboard_Icon/filter.svg";

import DeleteModal from "../../../../common/components/table/DeleteModal";
import Toast from "../../../../common/components/Toast";
import { FormInput, FormSelect, FormCheckbox } from "../../../../common/components/Forms";
import MasterFilterModal from "../components/MasterFilterModal";
import GenericChartWidget from "../../../dashboard/components/GenericChartWidget";
import DashboardStatCard from "../../../dashboard/components/DashboardStatCard";
import RecentProspectsTable from "../../../dashboard/components/RecentDealsTable";
import InfoDashboardProfileSidebar from "../../../../common/components/infoCard/DashboardInfoCard";
import WorldMapWidget, { extractCountryOptions } from "../../../dashboard/components/WorldMapWidget";
import GenericListWidget from "../../../dashboard/components/GenericListWidget";
import CallActivityTimeline from "../../../dashboard/components/CallActivityTimeline";
import KanbanBoardWidget from "../../../dashboard/components/KanbanBoardWidget";
import GanttChartWidget from "../../../dashboard/components/GanttChartWidget";
import EmbeddedReportWidget from "../../../dashboard/components/EmbeddedReportWidget";
import TaskListWidget from "../../../dashboard/components/TaskListWidget";
import KpiGroupWidget from "../../../dashboard/components/KpiGroupWidget";

import type {
  DashboardComponentItem,
  DashboardComponentFilterItem,
  DashboardComponentSavePayload,
  DashboardComponentFilterSavePayload,
  DashboardConfigurationMappingItem,
} from "../services/DashboardComponentSettingService";
import {
  dashboardComponentMasterGet,
  dashboardComponentMasterSave,
  dashboardComponentFiltersGet,
  dashboardComponentFilterSave,
  dashboardComponentFilterDelete,
  getComponentTypes,
} from "../services/DashboardComponentSettingService";
import { menuMasterGet, clearDashboardComponentFiltersCache } from "../../../dashboard/services/DashboardService";

import { useAuth } from "../../../../common/hooks/useAuth";

import { executeLookupQuery } from "../../../../common/services/formulaService";
import type { ChartConfigSettings, GeoMapConfigSettings } from "../../../dashboard/types/DashboardConfig.types";
import { DEFAULT_CHART_CONFIG, DEFAULT_MAP_CONFIG, COLOR_THEMES } from "../../../dashboard/types/DashboardConfig.types";

// ─── Helpers & Constants ──────────────────────────────────────────────────────

const emptyMapping = (defaultFormId: number = 101): DashboardConfigurationMappingItem => ({
  formId: defaultFormId,
  placementRowIndex: 0,
  placementColumnIndex: 0,
  displayOrder: 1,
  width: 4,
  height: 250,
});

/**
 * Strips out unused and irrelevant chart settings so only usable properties
 * for the specific chart type are persisted in ChartSettingsJson.
 */
export function buildCleanChartSettingsJson(
  chartConfig: ChartConfigSettings,
  componentTypeId: number,
  chartType?: string | null
): string | null {
  const typeId = Number(componentTypeId);
  const isChart = [3, 4, 5, 6, 7, 8, 9].includes(typeId);
  if (!isChart) return null;

  const resolvedType = (chartType || "").toLowerCase();
  const isPie = typeId === 6 || resolvedType === "pie";
  const isDonut = typeId === 7 || resolvedType === "doughnut" || resolvedType === "donut" || resolvedType === "halfdoughnut" || resolvedType === "half-doughnut" || resolvedType === "halfdonut";
  const isPieOrDonut = isPie || isDonut;
  const isGauge = typeId === 9 || resolvedType === "gauge";
  const isLine = typeId === 4 || resolvedType === "line";
  const isArea = typeId === 5 || resolvedType === "area" || resolvedType === "stackedarea";
  const isLineOrArea = isLine || isArea;
  const isFunnel = typeId === 8 || resolvedType === "funnel";
  const isBar = (typeId === 3 || resolvedType.includes("bar")) && !isFunnel;
  const isCartesian = !isPieOrDonut && !isGauge && !isFunnel;

  const clean: Record<string, any> = {};

  // 0. Selected Chart Type (from Dropdown or Config)
  const activeSelectedType = chartType || chartConfig.chartType || (isFunnel ? "funnel" : resolvedType);
  if (activeSelectedType) {
    clean.chartType = activeSelectedType;
  }

  // 1. Color Theme & Base Appearance
  clean.colorTheme = chartConfig.colorTheme || "default";
  clean.borderWidth = chartConfig.borderWidth ?? 1.5;

  // 2. Funnel Appearance
  if (isFunnel) {
    clean.barGapWidth = chartConfig.barGapWidth ?? 35;
    clean.borderWidth = chartConfig.borderWidth ?? 1.5;
    clean.overlap = chartConfig.overlap ?? 25;
  }

  // 2.5 Gauge Appearance
  if (isGauge) {
    clean.gaugeMin = chartConfig.gaugeMin ?? 0;
    clean.gaugeMax = chartConfig.gaugeMax ?? 100;
    clean.gaugeTarget = chartConfig.gaugeTarget ?? 75;
    if (chartConfig.gaugeValue !== undefined) clean.gaugeValue = chartConfig.gaugeValue;
    clean.gaugeLowThreshold = chartConfig.gaugeLowThreshold ?? 50;
    clean.gaugeMidThreshold = chartConfig.gaugeMidThreshold ?? 75;
    clean.showGaugeTarget = chartConfig.showGaugeTarget !== false;
  }

  // 3. Cartesian Appearance (Bar & Line/Area)
  if (isCartesian) {
    if (isBar) {
      clean.borderRadius = chartConfig.borderRadius ?? 6;
      clean.barGapWidth = chartConfig.barGapWidth ?? 40;
      clean.overlap = chartConfig.overlap ?? 25;
    }
    if (isLineOrArea) {
      clean.tension = chartConfig.tension ?? 0.3;
    }
  }

  // 3. Radial / Pie / Donut Appearance
  if (isPieOrDonut) {
    clean.hoverDimming = chartConfig.hoverDimming ?? true;
    if (chartConfig.rotation) clean.rotation = chartConfig.rotation;
    if (chartConfig.sliceSpacing) clean.sliceSpacing = chartConfig.sliceSpacing;
    if (isDonut) clean.cutoutPercentage = chartConfig.cutoutPercentage ?? 50;
  }

  // 4. Legend
  clean.showLegend = !!chartConfig.showLegend;
  if (chartConfig.showLegend) {
    clean.legendPosition = chartConfig.legendPosition || "right";
    clean.legendAlign = chartConfig.legendAlign || "center";
    clean.legendFontSize = chartConfig.legendFontSize ?? 11;
    clean.legendBoxStyle = chartConfig.legendBoxStyle || "clean";
    if (isPieOrDonut) {
      clean.legendShowValues = !!chartConfig.legendShowValues;
      clean.legendShowPercents = !!chartConfig.legendShowPercents;
    }
    if (chartConfig.swapSeriesGroups) {
      clean.swapSeriesGroups = true;
    }
  }

  // 5. Titles (only include if enabled and non-empty)
  if (chartConfig.showTitle && chartConfig.customTitle?.trim()) {
    clean.showTitle = true;
    clean.customTitle = chartConfig.customTitle.trim();
    clean.titlePosition = chartConfig.titlePosition || "top";
  }
  if (chartConfig.showSubtitle && chartConfig.customSubtitle?.trim()) {
    clean.showSubtitle = true;
    clean.customSubtitle = chartConfig.customSubtitle.trim();
  }

  // 6. Tooltips
  clean.enableTooltips = chartConfig.enableTooltips !== false;
  if (clean.enableTooltips) {
    clean.tooltipMode = chartConfig.tooltipMode || "nearest";
    clean.tooltipIntersect = !!chartConfig.tooltipIntersect;
  }

  // 7. Gridlines & Axes (Cartesian only)
  if (isCartesian) {
    clean.showGridLines = chartConfig.showGridLines !== false;
    clean.beginAtZero = chartConfig.beginAtZero !== false;
    clean.isStacked = !!chartConfig.isStacked;
    if (chartConfig.xAxisTitle?.trim()) clean.xAxisTitle = chartConfig.xAxisTitle.trim();
    if (chartConfig.yAxisTitle?.trim()) clean.yAxisTitle = chartConfig.yAxisTitle.trim();
  }

  // 8. Data Labels
  clean.showDataLabels = !!chartConfig.showDataLabels;
  if (chartConfig.showDataLabels) {
    clean.showValues = chartConfig.showValues !== false;
    clean.showLabels = chartConfig.showLabels !== false;
    clean.dataLabelPosition = chartConfig.dataLabelPosition || "inside";
    clean.labelFormat = chartConfig.labelFormat || "both";

    if (isPieOrDonut) {
      clean.showLeaderLine = chartConfig.showLeaderLine !== false;
      clean.labelsOnSides = chartConfig.labelsOnSides !== false;
      clean.showPieName = !!chartConfig.showPieName;
    }
  }

  // 9. Animation
  clean.animationEnabled = chartConfig.animationEnabled !== false;
  if (clean.animationEnabled) {
    clean.animationSpeed = chartConfig.animationSpeed ?? 800;
  }

  return JSON.stringify(clean);
}

export const CHART_TYPE_OPTIONS = [
  { label: "Vertical Bar", value: "bar" },
  { label: "Horizontal Bar", value: "horizontalbar" },
  { label: "Stacked Bar", value: "stackedbar" },
  { label: "Horizontal Stacked Bar", value: "horizontalstackedbar" },
  { label: "Stacked Bar (Groups)", value: "stackedbargroups" },
  { label: "Floating Bar", value: "floatingbar" },
  { label: "Line", value: "line" },
  { label: "Progressive Line", value: "progressiveline" },
  { label: "Area", value: "area" },
  { label: "Funnel", value: "funnel" },
  { label: "Donut", value: "doughnut" },
  { label: "Half Donut", value: "halfdoughnut" },
  { label: "Gauge", value: "gauge" },
  { label: "Pie", value: "pie" },
  { label: "Polar", value: "polararea" },
];

const TABS = ["Basic Info", "Mapping", "Chart Settings", "Map Settings", "Filters"] as const;
type Tab = (typeof TABS)[number];

const CHART_SUB_TABS = ["Appearance", "Titles", "Data Labels", "Legend", "Gridlines & Axes"] as const;
type ChartSubTab = (typeof CHART_SUB_TABS)[number];

const TITLE_POSITION_OPTIONS = [
  { label: "Top", value: "top" },
  { label: "Bottom", value: "bottom" },
  { label: "Left", value: "left" },
  { label: "Right", value: "right" },
];

const LEGEND_POSITION_OPTIONS = [
  { label: "Legend on Right Side", value: "right" },
  { label: "Legend on Top", value: "top" },
  { label: "Legend on Bottom", value: "bottom" },
  { label: "Legend on Left Side", value: "left" },
];

const LEGEND_ALIGN_OPTIONS = [
  { label: "Center", value: "center" },
  { label: "Start (Top/Left)", value: "start" },
  { label: "End (Bottom/Right)", value: "end" },
];

const TOOLTIP_MODE_OPTIONS = [
  { label: "Nearest Point", value: "nearest" },
  { label: "Index (All items at position)", value: "index" },
  { label: "Whole Dataset", value: "dataset" },
  { label: "Exact Point", value: "point" },
];

const ANIMATION_SPEED_OPTIONS = [
  { label: "Fast (400ms)", value: "400" },
  { label: "Normal (800ms)", value: "800" },
  { label: "Smooth (1200ms)", value: "1200" },
  { label: "Slow (2000ms)", value: "2000" },
];

// ─── Preview Subcomponents for Dedicated Component Types ─────────────────────

function FilterControlPreview({
  title,
  filters = [],
}: {
  title: string;
  filters?: DashboardComponentFilterItem[];
}) {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const filterCount = filters.length > 0 ? filters.length : 2;

  return (
    <div className="w-full bg-slate-50 dark:bg-[#0b101b] text-slate-800 dark:text-slate-100 rounded-2xl p-2 select-none border border-slate-200 dark:border-slate-800 shadow-sm dark:shadow-xl overflow-hidden relative space-y-2.5">
      {/* Informative Header / Tag */}
      <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-slate-800/80">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-500 dark:bg-emerald-400 animate-pulse" />
          <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
            Top Header Filter Control Preview
          </span>
        </div>
        <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-purple-100 dark:bg-purple-500/20 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-500/30">
          Component Type 21: Filter
        </span>
      </div>

      {/* Realistic Dashboard Top Header (Matching Screenshot 2) */}
      <div className="bg-white dark:bg-[#0f172a] rounded-xl p-3 border border-slate-200 dark:border-slate-700/60 shadow-xs dark:shadow-md flex items-center justify-between gap-3">
        {/* Left: Title & Subtitle */}
        <div className="min-w-0">
          <h2 className="text-base sm:text-lg font-bold text-slate-800 dark:text-white leading-tight">
            {title || "Dashboard"}
          </h2>
          <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5 truncate">
            Welcome back, here&apos;s what&apos;s happening.
          </p>
        </div>

        {/* Right: Action Buttons with Red-Box Highlight on Filter Button */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Top Filter Button (Exact replica of Screenshot 2) */}
          <button
            type="button"
            onClick={() => setIsDrawerOpen(!isDrawerOpen)}
            className="relative flex items-center gap-1.5 px-3 py-1.5 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 border-2 border-red-500 hover:border-red-400 rounded-full shadow-xs text-xs font-semibold text-slate-700 dark:text-slate-200 transition-all cursor-pointer ring-2 ring-red-500/20"
            title="Click to preview Filter Drawer"
          >
            <img
              src={filterIcon}
              alt="Filter"
              className="w-3.5 h-3.5 dark:brightness-0 dark:invert opacity-90"
            />
            <span>Filter</span>
            <span className="inline-flex items-center justify-center min-w-[17px] h-[17px] px-1 text-[9px] font-bold text-white bg-sky-500 rounded-full leading-none shadow-xs ml-0.5">
              {filterCount}
            </span>
          </button>

          {/* Settings Button */}
          <div className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-full shadow-xs text-xs font-medium text-slate-600 dark:text-slate-300 opacity-80">
            <FontAwesomeIcon icon={faCog} className="w-3 h-3 text-slate-400" />
            <span>Settings</span>
          </div>
        </div>
      </div>

      {/* Miniature Dashboard Background Widgets (Matching Screenshot 2 Mockup) */}
      <div className="relative rounded-xl border border-slate-200 dark:border-slate-800/80 bg-slate-100/60 dark:bg-slate-950/60 p-3 space-y-2 overflow-hidden">
        {/* Mini KPI Stat Cards Row */}
        <div className="grid grid-cols-4 gap-2">
          <div className="p-2 rounded-lg bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800/80 shadow-xs">
            <span className="text-[9px] text-slate-500 dark:text-slate-400 block">Total Calls</span>
            <span className="text-sm font-bold text-slate-800 dark:text-white">2,094</span>
          </div>
          <div className="p-2 rounded-lg bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800/80 shadow-xs">
            <span className="text-[9px] text-slate-500 dark:text-slate-400 block">Open Calls</span>
            <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400">7</span>
          </div>
          <div className="p-2 rounded-lg bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800/80 shadow-xs">
            <span className="text-[9px] text-slate-500 dark:text-slate-400 block">Assigned Calls</span>
            <span className="text-sm font-bold text-sky-600 dark:text-sky-400">235</span>
          </div>
          <div className="p-2 rounded-lg bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800/80 shadow-xs">
            <span className="text-[9px] text-slate-500 dark:text-slate-400 block">Scheduled Calls</span>
            <span className="text-sm font-bold text-purple-600 dark:text-purple-400">10</span>
          </div>
        </div>

        {/* Mini Chart Mock Cards */}
        <div className="grid grid-cols-2 gap-2">
          <div className="p-2.5 rounded-lg bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800/80 h-24 flex flex-col justify-between shadow-xs">
            <span className="text-[10px] font-semibold text-slate-700 dark:text-slate-300">Service Requests - Daily Trend</span>
            <div className="flex items-end gap-1 h-12 w-full pt-2">
              {[30, 45, 60, 40, 75, 50, 90, 65, 80, 55, 70].map((h, i) => (
                <div key={i} className="flex-1 bg-emerald-500/70 rounded-t-sm" style={{ height: `${h}%` }} />
              ))}
            </div>
          </div>
          <div className="p-2.5 rounded-lg bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800/80 h-24 flex flex-col justify-between shadow-xs">
            <span className="text-[10px] font-semibold text-slate-700 dark:text-slate-300">Closure Summary</span>
            <div className="flex items-center justify-center h-12">
              <div className="w-10 h-10 rounded-full border-4 border-emerald-400 border-t-red-400 border-r-amber-400" />
            </div>
          </div>
        </div>

        {/* Filter Drawer Slide-out Overlay / Preview */}
        {isDrawerOpen && (
          <div className="absolute inset-0 bg-slate-900/40 dark:bg-slate-950/80 backdrop-blur-xs flex justify-end z-10 animate-fade-in">
            <div className="w-full max-w-[280px] bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-700 p-3 flex flex-col justify-between shadow-2xl animate-in slide-in-from-right duration-200">
              <div>
                <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-slate-800 mb-3">
                  <div className="flex items-center gap-1.5">
                    <img src={filterIcon} alt="" className="w-3.5 h-3.5 dark:brightness-0 dark:invert opacity-90" />
                    <span className="text-xs font-bold text-slate-800 dark:text-white">Global Dashboard Filters</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsDrawerOpen(false)}
                    className="w-5 h-5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-700 dark:hover:text-white flex items-center justify-center text-xs"
                  >
                    ✕
                  </button>
                </div>

                <div className="space-y-2">
                  {filters.length > 0 ? (
                    filters.map((f, i) => (
                      <div key={i} className="space-y-1">
                        <label className="text-[10px] font-semibold text-slate-600 dark:text-slate-300 block">
                          {f.fieldCaption || f.controlName || `Filter ${i + 1}`}
                          {f.isMandatory && <span className="text-red-500 dark:text-red-400 ml-0.5">*</span>}
                        </label>
                        <div className="h-7 px-2 bg-slate-50 dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700 rounded-md text-[10px] text-slate-600 dark:text-slate-400 flex items-center justify-between">
                          <span>{f.defaultValue || "All"}</span>
                          <span className="text-[8px] text-slate-400 dark:text-slate-500">▼</span>
                        </div>
                      </div>
                    ))
                  ) : (
                    <>
                      <div className="space-y-1">
                        <label className="text-[10px] font-semibold text-slate-600 dark:text-slate-300 block">Date Range</label>
                        <div className="h-7 px-2 bg-slate-50 dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700 rounded-md text-[10px] text-slate-600 dark:text-slate-300 flex items-center justify-between">
                          <span>Last 30 Days</span>
                          <span className="text-[8px] text-slate-400">📅</span>
                        </div>
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-semibold text-slate-600 dark:text-slate-300 block">Status</label>
                        <div className="h-7 px-2 bg-slate-50 dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700 rounded-md text-[10px] text-slate-600 dark:text-slate-300 flex items-center justify-between">
                          <span>All Active Statuses</span>
                          <span className="text-[8px] text-slate-400">▼</span>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  className="flex-1 py-1 text-[11px] font-semibold rounded-md bg-sky-500 text-white shadow-xs"
                >
                  Apply
                </button>
                <button
                  type="button"
                  onClick={() => setIsDrawerOpen(false)}
                  className="px-2.5 py-1 text-[11px] font-semibold rounded-md bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Helper Footer Note */}
      <div className="flex items-start gap-2 p-2.5 rounded-lg bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800/40 text-sky-800 dark:text-sky-200">
        <span className="text-xs">💡</span>
        <p className="text-[10px] leading-relaxed">
          <strong className="text-slate-900 dark:text-white">Dashboard Behavior:</strong> Component Type <strong>Filter (21)</strong> appears as the <strong>Filter</strong> button in the Dashboard Top Header. It does not occupy a widget grid space, and instead controls the global slide-out filter panel to filter all dashboard components. Click the <strong>Filter</strong> button above to test the drawer.
        </p>
      </div>
    </div>
  );
}

function ReportTemplateControlPreview({
  title,
  filters = [],
}: {
  title: string;
  filters?: DashboardComponentFilterItem[];
}) {
  return (
    <div className="w-full bg-white rounded-xl p-2 select-none space-y-2">
      {/* Component Title Header */}
      <div className="flex items-center justify-between pb-2 border-b border-slate-100">
        <div>
          <h4 className="text-xs font-bold text-slate-800">{title || "Report Template"}</h4>
          <p className="text-[10px] text-slate-400">Crystal Report generation, template selection, and export actions</p>
        </div>
        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
          Report Control
        </span>
      </div>

      {/* Filters Grid */}
      <div className="grid grid-cols-12 gap-2">
        {filters.length > 0 ? (
          filters.map((f, idx) => {
            const label = f.fieldCaption || f.controlName || `Filter ${idx + 1}`;
            return (
              <div key={f.dashboardComponentFilterId || idx} className="lg:col-span-2 col-span-12">
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                  {label}
                  {f.isMandatory && <span className="text-red-500 ml-0.5">*</span>}
                </label>
                <div className="h-8 px-2.5 bg-white border border-slate-200 rounded-lg text-[11px] text-slate-400 flex items-center justify-between shadow-xs">
                  <span>Select...</span>
                  <FontAwesomeIcon icon={faChevronDown} className="text-[9px] text-slate-400" />
                </div>
              </div>
            );
          })
        ) : (
          <>
            <div className="lg:col-span-2 col-span-12">
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">Sample Filter 1</label>
              <div className="h-8 px-2.5 bg-white border border-slate-200 rounded-lg text-[11px] text-slate-400 flex items-center justify-between shadow-xs">
                <span>Select...</span>
                <FontAwesomeIcon icon={faChevronDown} className="text-[9px] text-slate-400" />
              </div>
            </div>
            <div className="lg:col-span-2 col-span-12">
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">Sample Filter 2</label>
              <div className="h-8 px-2.5 bg-white border border-slate-200 rounded-lg text-[11px] text-slate-400 flex items-center justify-between shadow-xs">
                <span>Select...</span>
                <FontAwesomeIcon icon={faChevronDown} className="text-[9px] text-slate-400" />
              </div>
            </div>
          </>
        )}

        {/* Select Template & Format & Actions */}
        <div className="flex flex-wrap items-end justify-end col-span-12 gap-2 pt-2">
          <div className="w-[260px]">
            <label className="block text-[11px] font-semibold text-slate-700 mb-1">Select Template</label>
            <div className="h-9 px-3 bg-white border border-slate-200 rounded-lg text-xs text-slate-700 flex items-center justify-between shadow-xs">
              <span>185_Lead1.rpt</span>
              <FontAwesomeIcon icon={faChevronDown} className="text-[10px] text-slate-400" />
            </div>
          </div>

          <div className="w-[140px]">
            <label className="block text-[11px] font-semibold text-slate-700 mb-1">Format</label>
            <div className="h-9 px-3 bg-white border border-slate-200 rounded-lg text-xs text-slate-700 flex items-center justify-between shadow-xs">
              <span>PDF</span>
              <FontAwesomeIcon icon={faChevronDown} className="text-[10px] text-slate-400" />
            </div>
          </div>

          <button
            type="button"
            className="h-9 px-3 border border-indigo-200 text-indigo-600 bg-white rounded-xl flex items-center justify-center gap-1.5 text-xs font-bold transition-all shadow-sm pointer-events-none"
            title="Print Report"
          >
            <FontAwesomeIcon icon={faPrint} />
            <span>Print</span>
          </button>
          <button
            type="button"
            className="h-9 px-3 border border-rose-200 text-rose-600 bg-white rounded-xl flex items-center justify-center gap-1.5 text-xs font-bold transition-all shadow-sm pointer-events-none"
            title="Send Email"
          >
            <FontAwesomeIcon icon={faEnvelope} />
            <span>Mail</span>
          </button>
          <button
            type="button"
            className="h-9 px-3 border border-emerald-200 text-emerald-600 bg-white rounded-xl flex items-center justify-center gap-1.5 text-xs font-bold transition-all shadow-sm pointer-events-none"
            title="Send WhatsApp"
          >
            <svg
              className="w-3.5 h-3.5 fill-current"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.06 5.348 5.397.01 12.008.01c3.202.001 6.212 1.246 8.477 3.514 2.266 2.268 3.507 5.28 3.505 8.484-.004 6.657-5.34 11.997-11.953 11.997-2.005-.001-3.973-.502-5.724-1.455L0 24zm6.59-4.846c1.6.95 3.498 1.45 5.437 1.451 5.485 0 9.948-4.463 9.952-9.953.002-2.66-1.033-5.161-2.91-7.04C17.25 1.773 14.75 1.038 12.007 1.038c-5.49 0-9.956 4.464-9.96 9.959-.001 1.93.501 3.81 1.452 5.416l-.955 3.486 3.57-.936zm12.59-6.305c-.3-.15-1.77-.875-2.045-.975-.276-.1-.476-.15-.676.15-.2.3-.775.975-.95 1.175-.175.2-.35.225-.65.075-.3-.15-1.265-.467-2.41-1.485-.89-.795-1.49-1.77-1.665-2.07-.175-.3-.02-.46.13-.61.135-.135.3-.35.45-.525.15-.175.2-.3.3-.5.1-.2.05-.375-.025-.525-.075-.15-.675-1.625-.925-2.225-.244-.589-.496-.589-.676-.589H7.96c-.2 0-.525.075-.8.375-.275.3-1.05 1.025-1.05 2.5s1.075 2.9 1.225 3.1c.15.2 2.11 3.22 5.11 4.52.714.31 1.27.495 1.7.632.716.227 1.37.195 1.885.118.575-.085 1.77-.725 2.02-1.39.25-.665.25-1.23.175-1.39-.075-.16-.275-.26-.575-.41z" />
            </svg>
            <span>WhatsApp</span>
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Types & Interfaces ───────────────────────────────────────────────────────

interface AddDashboardComponentProps {
  isOpen: boolean;
  onClose: () => void;
  editingId: number | null;
  onSaveSuccess: (msg: string) => void;
  onSaveError: (msg: string) => void;
  formId: number;
  isViewMode?: boolean;
  isCloneMode?: boolean;
  canUpdate?: boolean;
}

interface FormState extends Omit<DashboardComponentItem, "componentTypeName"> {
  placementRowIndex: number;
  placementColumnIndex: number;
  displayOrder: number;
  width: number;
  height: number;
}

const emptyForm = (): FormState => ({
  dashboardComponentId: 0,
  componentTitle: "",
  componentTypeId: 1,
  chartType: "bar",
  resultStoreProcedure: "",
  drilldownStoreProcedure: "",
  resultApiUrl: "",
  refreshIntervalSecond: 300,
  isFilterEnabled: false,
  isFullscreenEnabled: false,
  isExcelExportEnabled: false,
  isPdfExportEnabled: false,
  sourceFormId: 101,
  placementRowIndex: 0,
  placementColumnIndex: 0,
  displayOrder: 1,
  width: 4,
  height: 250,
  isActive: true,
});

// ─── Component Function ───────────────────────────────────────────────────────

export default function AddDashboardComponent({
  isOpen,
  onClose,
  editingId,
  onSaveSuccess,
  onSaveError,
  formId,
  isViewMode = false,
  isCloneMode = false,
  canUpdate: _canUpdate = false,
}: AddDashboardComponentProps) {
  // Auth Context
  const { user } = useAuth();
  const u = user as Record<string, unknown> | null;
  const userId = Number(u?.userMasterId ?? u?.userID ?? u?.userId ?? 0);
  const clientId = Number(u?.clientId ?? 1) || 1;
  const userRoleId = Number(u?.roleId ?? u?.userRoleId ?? 0);

  // Form Data & Related States
  const [form, setForm] = useState(emptyForm());
  const [componentTypes, setComponentTypes] = useState<{ label: string; value: string }[]>([]);
  const [chartConfig, setChartConfig] = useState<ChartConfigSettings>(DEFAULT_CHART_CONFIG);

  useEffect(() => {
    void getComponentTypes()
      .then((res) => {
        if (res?.code === 200 && Array.isArray(res.data)) {
          setComponentTypes(
            res.data.map((ct) => ({
              label: ct.componentTypeName,
              value: String(ct.componentTypeId),
            }))
          );
        }
      })
      .catch(() => {
        setComponentTypes([]);
      });
  }, []);
  const [mapConfig, setMapConfig] = useState<GeoMapConfigSettings>(DEFAULT_MAP_CONFIG);
  const [mapCountryOptions, setMapCountryOptions] = useState<{ label: string; value: string }[]>([]);
  const updateMapConfig = <K extends keyof GeoMapConfigSettings>(key: K, value: GeoMapConfigSettings[K]) => {
    setMapConfig((prev) => ({ ...prev, [key]: value }));
  };

  const handleCountriesLoaded = useCallback((countries: { label: string; value: string }[]) => {
    if (!countries || countries.length === 0) return;
    setMapCountryOptions((prev) => {
      // Don't overwrite an existing rich multi-country list with fewer countries
      if (prev.length > 1 && countries.length <= 1) {
        return prev;
      }
      return countries;
    });
  }, []);

  const isMapComponent = useMemo(() => {
    const typeId = Number(form.componentTypeId);
    const chartTypeLower = (form.chartType || "").toLowerCase();
    const titleLower = (form.componentTitle || "").toLowerCase();
    const spLower = (form.resultStoreProcedure || "").toLowerCase();
    return typeId === 16 || chartTypeLower.includes("map") || (typeId === 0 && (titleLower.includes("map") || spLower.includes("map")));
  }, [form.componentTypeId, form.chartType, form.componentTitle, form.resultStoreProcedure]);

  // Pre-load map countries when configuring a map component
  useEffect(() => {
    if (isMapComponent && form.resultStoreProcedure?.trim() && mapCountryOptions.length <= 1) {
      const cleanSp = form.resultStoreProcedure.trim();
      const spCall = cleanSp.toUpperCase().startsWith("EXEC")
        ? cleanSp
        : `EXEC ${cleanSp} @groupBy='CountryWise'`;
      executeLookupQuery(spCall)
        .then((data: any) => {
          let rowsData: any[] = [];
          if (Array.isArray(data)) rowsData = data;
          else if (data && typeof data === "object") {
            if (Array.isArray(data.data)) rowsData = data.data;
            else if (Array.isArray(data.table)) rowsData = data.table;
            else if (Array.isArray(data.Table)) rowsData = data.Table;
            else if (Array.isArray(data.tables?.[0])) rowsData = data.tables[0];
          }
          if (rowsData.length > 0) {
            const opts = extractCountryOptions(rowsData);
            if (opts.length > 1) {
              setMapCountryOptions(opts);
            }
          }
        })
        .catch(() => { });
    }
  }, [isMapComponent, form.resultStoreProcedure, mapCountryOptions.length]);
  const [mappings, setMappings] = useState<DashboardConfigurationMappingItem[]>([
    emptyMapping(formId || 101),
  ]);
  const [filters, setFilters] = useState<DashboardComponentFilterItem[]>([]);
  const [deletedFilterIds, setDeletedFilterIds] = useState<number[]>([]);

  // Loading/Submitting States
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [previewLoading, setPreviewLoading] = useState(false);

  // Errors & Validation States
  const [errors, setErrors] = useState<Record<string, string>>({});

  // UI States
  const [activeTab, setActiveTab] = useState<Tab>("Basic Info");
  const [chartSubTab, setChartSubTab] = useState<ChartSubTab>("Appearance");
  const [localIsViewMode, setLocalIsViewMode] = useState(isViewMode);
  const [formOptions, setFormOptions] = useState<{ label: string; value: string }[]>([
    { label: "Main Dashboard (Form 101)", value: "101" },
  ]);

  const [deleteConfirm, setDeleteConfirm] = useState<{
    isOpen: boolean;
    type: "filter" | "mapping" | null;
    index: number | null;
    itemName: string;
  }>({
    isOpen: false,
    type: null,
    index: null,
    itemName: "",
  });

  const [toastMessage, setToastMessage] = useState<{ message: string; variant: "success" | "danger" | "info" } | null>(null);

  const [masterFilters, setMasterFilters] = useState<DashboardComponentFilterItem[]>([]);
  const [selectedMasterFilterId, setSelectedMasterFilterId] = useState<string>("");
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);
  const [editingMasterFilter, setEditingMasterFilter] = useState<DashboardComponentFilterItem | null>(null);

  const masterFilterOptions = useMemo(() => {
    const map = new Map<string, DashboardComponentFilterItem>();
    masterFilters.forEach((mf) => {
      const key = `${mf.controlName}_${mf.controlType}_${mf.fieldCaption}`;
      if (!map.has(key)) {
        map.set(key, mf);
      }
    });
    const unique = Array.from(map.values());
    return [
      { label: "-- Select Master Filter to Bind --", value: "" },
      ...unique.map((mf) => ({
        label: `${mf.fieldCaption || mf.controlName} (${mf.controlType})`,
        value: String(mf.dashboardComponentFilterId),
      })),
    ];
  }, [masterFilters]);

  // Derived Mode Flags
  const isEditMode = !isCloneMode && editingId !== null && editingId > 0;

  const canvasTitle = localIsViewMode
    ? "View Dashboard Component"
    : isCloneMode
      ? "Clone Dashboard Component"
      : isEditMode
        ? "Edit Dashboard Component"
        : "Add Dashboard Component";

  // Derived Chart Classification Flags for Adaptive Settings Display
  const currentTypeId = Number(form.componentTypeId);
  const currentChartType = (
    form.chartType ||
    chartConfig.chartType ||
    (currentTypeId === 9 ? "gauge" : currentTypeId === 8 ? "funnel" : currentTypeId === 7 ? "doughnut" : currentTypeId === 6 ? "pie" : currentTypeId === 5 ? "area" : currentTypeId === 4 ? "line" : "bar")
  ).toLowerCase();

  const isGauge = useMemo(() => {
    return (
      currentTypeId === 9 ||
      currentChartType.includes("gauge") ||
      currentChartType.includes("speedometer")
    );
  }, [currentTypeId, currentChartType]);

  const isPieOrDonut = useMemo(() => {
    return (
      !isGauge && (
        currentTypeId === 6 ||
        currentTypeId === 7 ||
        currentChartType.includes("pie") ||
        currentChartType.includes("donut") ||
        currentChartType.includes("doughnut") ||
        currentChartType.includes("polar")
      )
    );
  }, [currentTypeId, currentChartType, isGauge]);

  const isArea = useMemo(() => {
    return (
      currentTypeId === 5 ||
      currentChartType.includes("area")
    );
  }, [currentTypeId, currentChartType]);

  const isLine = useMemo(() => {
    return (
      (currentTypeId === 4 || currentChartType.includes("line")) && !isArea
    );
  }, [currentTypeId, currentChartType, isArea]);

  const isLineOrArea = isLine || isArea;

  const isFunnel = useMemo(() => {
    return (
      currentTypeId === 8 ||
      currentChartType.includes("funnel")
    );
  }, [currentTypeId, currentChartType]);

  const isBar = useMemo(() => {
    return (
      (currentTypeId === 3 || currentChartType.includes("bar")) &&
      !isPieOrDonut &&
      !isLineOrArea &&
      !isFunnel &&
      !isGauge
    );
  }, [currentTypeId, currentChartType, isPieOrDonut, isLineOrArea, isFunnel, isGauge]);

  const isCartesian = (isBar || isLineOrArea) && !isFunnel && !isGauge;

  const availableChartSubTabs = useMemo<ChartSubTab[]>(() => {
    if (isPieOrDonut || isFunnel || isGauge) {
      return ["Appearance", "Titles", "Data Labels", "Legend"];
    }
    return ["Appearance", "Titles", "Data Labels", "Legend", "Gridlines & Axes"];
  }, [isPieOrDonut, isFunnel, isGauge]);

  // ─── useEffect Hooks ──────────────────────────────────────────────────────

  // Reset SubTab if current one is not available for active chart type
  useEffect(() => {
    if ((isPieOrDonut || isFunnel) && chartSubTab === "Gridlines & Axes") {
      setChartSubTab("Appearance");
    }
  }, [isPieOrDonut, isFunnel, chartSubTab]);

  // Load menu form options
  useEffect(() => {
    const loadForms = async () => {
      try {
        const res = await menuMasterGet(userRoleId, clientId);
        if (res?.code === 200 && Array.isArray(res.data)) {
          const opts: { label: string; value: string }[] = [];
          const visitMenuNodes = (nodes: any[]) => {
            nodes.forEach((item: any) => {
              const fId = Number(item.formId ?? item.FormId ?? 0);
              const pId = Number(
                item.parentId ?? item.ParentId ?? item.parentFormId ?? item.ParentFormId ?? item.parentFormID ?? 0
              );
              const menuType = String(item.menuType ?? item.MenuType ?? "").trim().toUpperCase();
              const caption = String(item.menuText ?? item.MenuText ?? item.menuCaption ?? item.MenuCaption ?? "").trim();

              if (fId && fId !== 1 && menuType !== "R") {
                const isDashboard =
                  fId === 2 ||
                  pId === 2;
                const isReportTemplate =
                  fId === 215 ||
                  pId === 215;

                if (isDashboard || isReportTemplate) {
                  if (!opts.some((o) => o.value === String(fId))) {
                    opts.push({
                      label: `${caption || "Form"} (Form ${fId})`,
                      value: String(fId),
                    });
                  }
                }
              }

              const children = item.children || item.subItems;
              if (Array.isArray(children) && children.length > 0) {
                visitMenuNodes(children);
              }
            });
          };
          visitMenuNodes(res.data);
          setFormOptions(opts);
        }
      } catch {
        // Fallback
      }
    };
    loadForms();
  }, [userRoleId, clientId]);

  // Fetch master filters pool on open
  useEffect(() => {
    if (isOpen) {
      dashboardComponentFiltersGet(0)
        .then((res) => {
          if (res && res.code === 200 && Array.isArray(res.data)) {
            setMasterFilters(res.data);
          }
        })
        .catch((err) => console.error("Error fetching master filter pool", err));
    }
  }, [isOpen]);

  // Sync view mode prop changes
  useEffect(() => {
    setLocalIsViewMode(isViewMode);
  }, [isViewMode, isOpen]);

  // Load dashboard component data on edit / clone / mount
  useEffect(() => {
    if (!isOpen) return;
    setActiveTab("Basic Info");
    setErrors({});
    setDeletedFilterIds([]);

    const shouldLoad = editingId !== null && editingId > 0;
    if (shouldLoad) {
      setLoading(true);
      Promise.all([
        dashboardComponentMasterGet(editingId!, 0),
        dashboardComponentFiltersGet(editingId!),
      ])
        .then(([compRes, filterRes]) => {
          if (compRes?.code === 200 && compRes.data) {
            const d = compRes.data as any;
            // Parse Chart Config from chartSettingsJson (or fallback to resultApiUrl if legacy)
            let loadedConfig: ChartConfigSettings = { ...DEFAULT_CHART_CONFIG };
            const settingsJson = (d as any).chartSettingsJson ?? (d as any).ChartSettingsJson ?? d.resultApiUrl ?? d.resultAPIURL ?? "";
            if (settingsJson && (settingsJson.startsWith("{") || settingsJson.startsWith("["))) {
              try {
                const parsed = JSON.parse(settingsJson);
                if (parsed && typeof parsed === "object") {
                  loadedConfig = { ...DEFAULT_CHART_CONFIG, ...parsed };
                }
              } catch { }
            }
            // Parse Geo Map Config if Geo Map (16)
            if (Number(d.componentTypeId) === 16 && settingsJson && settingsJson.startsWith("{")) {
              try {
                const parsedMap = JSON.parse(settingsJson);
                if (parsedMap && typeof parsedMap === "object") {
                  setMapConfig({ ...DEFAULT_MAP_CONFIG, ...parsedMap });
                }
              } catch { }
            }

            if (d.dashboardComponentId) {
              try {
                const cached = localStorage.getItem(`ec_chart_config_${d.dashboardComponentId}`);
                if (cached) {
                  const parsedCached = JSON.parse(cached);
                  loadedConfig = { ...loadedConfig, ...parsedCached };
                }
              } catch { }
            }

            const typeId = Number(d.componentTypeId ?? 1);
            const legacyTypeMap: Record<number, string> = {
              3: "bar",
              4: "line",
              5: "area",
              6: "pie",
              7: "doughnut",
              8: "funnel",
              9: "gauge",
            };
            const spName = (d.resultStoreProcedure ?? "").toLowerCase();
            const titleName = (d.componentTitle ?? "").toLowerCase();
            const inferredType = spName.includes("pie") || titleName.includes("pie")
              ? "pie"
              : (spName.includes("half") && (spName.includes("doughnut") || spName.includes("donut"))) || titleName.includes("half donut") || titleName.includes("halfdonut")
                ? "halfdoughnut"
                : spName.includes("doughnut") || spName.includes("donut") || titleName.includes("donut")
                  ? "doughnut"
                  : spName.includes("funnel") || titleName.includes("funnel")
                    ? "funnel"
                    : spName.includes("gauge") || titleName.includes("gauge")
                      ? "gauge"
                      : spName.includes("trend") || spName.includes("line") || titleName.includes("trend")
                        ? "line"
                        : (typeId === 3 ? "bar" : "");

            const loadedChartType =
              (loadedConfig as any)?.chartType ||
              d.chartType ||
              d.ChartType ||
              legacyTypeMap[typeId] ||
              inferredType;

            if (loadedChartType) {
              loadedConfig.chartType = loadedChartType;
            }
            setChartConfig(loadedConfig);

            setForm({
              dashboardComponentId: isCloneMode ? 0 : d.dashboardComponentId,
              componentTitle: isCloneMode ? `${d.componentTitle} (Copy)` : d.componentTitle,
              componentTypeId: d.componentTypeId ?? 1,
              chartType: loadedChartType,
              resultStoreProcedure: d.resultStoreProcedure ?? "",
              drilldownStoreProcedure: d.drilldownStoreProcedure ?? "",
              resultApiUrl: (d.resultApiUrl ?? d.resultAPIURL ?? "").startsWith("{") ? "" : (d.resultApiUrl ?? d.resultAPIURL ?? ""),
              refreshIntervalSecond: d.refreshIntervalSecond ?? null,
              isFilterEnabled: !!d.isFilterEnabled,
              isFullscreenEnabled: !!d.isFullscreenEnabled,
              isExcelExportEnabled: !!d.isExcelExportEnabled,
              isPdfExportEnabled: !!d.isPdfExportEnabled,
              sourceFormId: d.sourceFormId ?? 101,
              placementRowIndex: d.placementRowIndex ?? d.PlacementRowIndex ?? 0,
              placementColumnIndex: d.placementColumnIndex ?? d.PlacementColumnIndex ?? 0,
              displayOrder: d.displayOrder ?? d.DisplayOrder ?? 1,
              width: d.width ?? d.Width ?? 4,
              height: d.height ?? d.Height ?? 250,
              isActive: d.isActive ?? true,
            });

            // Parse Mappings JSON
            let loadedMappings: DashboardConfigurationMappingItem[] = [];
            const rawJson = d.mappingListJson || d.MappingListJson || d.mappingJson || d.MappingJson;
            if (rawJson) {
              try {
                const parsed = typeof rawJson === "string" ? JSON.parse(rawJson) : rawJson;
                if (Array.isArray(parsed) && parsed.length > 0) {
                  loadedMappings = parsed.map((m: any) => ({
                    dashboardConfigurationId: isCloneMode ? 0 : (m.DashboardConfigurationId ?? m.dashboardConfigurationId),
                    formId: m.FormId ?? m.formId ?? 101,
                    placementRowIndex: m.PlacementRowIndex ?? m.placementRowIndex ?? 0,
                    placementColumnIndex: m.PlacementColumnIndex ?? m.placementColumnIndex ?? 0,
                    displayOrder: m.DisplayOrder ?? m.displayOrder ?? 1,
                    width: m.Width ?? m.width ?? 4,
                    height: m.Height ?? m.height ?? 250,
                  }));
                }
              } catch (err) {
                console.error("[DashboardComponent Mapping JSON Parse Error]:", err);
              }
            }
            if (loadedMappings.length === 0) {
              loadedMappings = [
                {
                  formId: d.sourceFormId ?? formId ?? 101,
                  placementRowIndex: d.placementRowIndex ?? d.PlacementRowIndex ?? 0,
                  placementColumnIndex: d.placementColumnIndex ?? d.PlacementColumnIndex ?? 0,
                  displayOrder: d.displayOrder ?? d.DisplayOrder ?? 1,
                  width: d.width ?? d.Width ?? 4,
                  height: d.height ?? d.Height ?? 250,
                },
              ];
            }
            setMappings(loadedMappings);
          }
          if (filterRes?.code === 200 && Array.isArray(filterRes.data)) {
            setFilters(
              filterRes.data.map((f: any) => {
                const isLookupOptions = f.lookupSource === "LookupOptions";
                const fName = isLookupOptions && f.lookupCode ? f.lookupCode : (f.fieldName || "");
                const cName = f.controlName?.trim() || fName || f.fieldCaption || "";
                return {
                  ...f,
                  fieldName: fName,
                  controlName: cName,
                  dashboardComponentFilterId: isCloneMode ? 0 : f.dashboardComponentFilterId,
                  dashboardComponentId: isCloneMode ? 0 : f.dashboardComponentId,
                };
              })
            );
          } else {
            setFilters([]);
          }
        })
        .catch(() => onSaveError("Failed to load component"))
        .finally(() => setLoading(false));
    } else {
      setChartConfig(DEFAULT_CHART_CONFIG);
      setMapConfig(DEFAULT_MAP_CONFIG);
      setForm({ ...emptyForm(), sourceFormId: formId || 101 });
      setMappings([emptyMapping(formId || 101)]);
      setFilters([]);
    }
  }, [isOpen, editingId]);

  // ─── Handler Functions ────────────────────────────────────────────────────

  const promptDeleteFilter = (i: number) => {
    const f = filters[i];
    const name = f.fieldCaption || f.controlName || `Filter #${i + 1}`;
    setDeleteConfirm({
      isOpen: true,
      type: "filter",
      index: i,
      itemName: name,
    });
  };

  const promptDeleteMapping = (i: number) => {
    const m = mappings[i];
    const formOpt = formOptions.find((o) => o.value === String(m.formId));
    const name = formOpt ? formOpt.label : `Form Mapping #${i + 1}`;
    setDeleteConfirm({
      isOpen: true,
      type: "mapping",
      index: i,
      itemName: name,
    });
  };

  const handleConfirmDeleteRow = async () => {
    if (deleteConfirm.type === "filter" && deleteConfirm.index !== null) {
      const idx = deleteConfirm.index;
      const target = filters[idx];
      if (target) {
        if (target.dashboardComponentFilterId > 0 && form.dashboardComponentId > 0) {
          try {
            await dashboardComponentFilterDelete({
              dashboardComponentFilterId: target.dashboardComponentFilterId,
              dashboardComponentId: form.dashboardComponentId,
              userMasterId: userId,
              deletedDeviceId: getDeviceName(),
            });
          } catch (err) {
            console.error("Error unbinding filter:", err);
          }
        }
        removeFilter(idx);
        setToastMessage({ message: `Filter "${deleteConfirm.itemName}" unbound successfully`, variant: "success" });
      }
    } else if (deleteConfirm.type === "mapping" && deleteConfirm.index !== null) {
      removeMapping(deleteConfirm.index);
      setToastMessage({ message: `Page mapping "${deleteConfirm.itemName}" deleted successfully`, variant: "success" });
    }
    setDeleteConfirm({ isOpen: false, type: null, index: null, itemName: "" });
  };

  const handleFetchLivePreview = async () => {
    setPreviewLoading(true);
    try {
      if (form.resultStoreProcedure?.trim()) {
        const cleanSp = form.resultStoreProcedure.trim();
        const spCall = cleanSp.toUpperCase().startsWith("EXEC")
          ? cleanSp
          : `EXEC ${cleanSp} @groupBy='CountryWise'`;
        const data = await executeLookupQuery(spCall);
        let rowsData: any[] = [];
        if (Array.isArray(data)) rowsData = data;
        else if (data && typeof data === "object") {
          if (Array.isArray((data as any).data)) rowsData = (data as any).data;
          else if (Array.isArray((data as any).table)) rowsData = (data as any).table;
          else if (Array.isArray((data as any).Table)) rowsData = (data as any).Table;
          else if (Array.isArray((data as any).tables?.[0])) rowsData = (data as any).tables[0];
        }
        if (rowsData.length > 0) {
          const opts = extractCountryOptions(rowsData);
          if (opts.length > 1) {
            setMapCountryOptions(opts);
          }
        }
        setToastMessage({ message: "Live chart preview refreshed with query data", variant: "success" });
      } else {
        setToastMessage({ message: "Live chart preview data refreshed successfully", variant: "success" });
      }
    } catch {
      setToastMessage({ message: "Failed to fetch live chart preview", variant: "danger" });
    } finally {
      setPreviewLoading(false);
    }
  };

  const bindMasterFilter = (filterIdStr: string) => {
    if (!filterIdStr) return;
    const fId = Number(filterIdStr);
    const existing = masterFilters.find((m) => Number(m.dashboardComponentFilterId) === fId);
    if (existing) {
      const isLookupOptions = existing.lookupSource === "LookupOptions";
      const fName = isLookupOptions && existing.lookupCode ? existing.lookupCode : (existing.fieldName || "");
      const cName = existing.controlName?.trim() || fName || existing.fieldCaption || "";
      setFilters((prev) => [
        ...prev,
        {
          dashboardComponentFilterId: existing.dashboardComponentFilterId,
          dashboardComponentId: form.dashboardComponentId || 0,
          controlName: cName,
          controlType: existing.controlType,
          fieldName: fName,
          fieldCaption: existing.fieldCaption,
          dataType: existing.dataType,
          lookupSource: existing.lookupSource,
          lookupCode: existing.lookupCode,
          displayOrder: prev.length + 1,
          isActive: true,
        },
      ]);
    }
    setSelectedMasterFilterId("");
  };

  const set = <K extends keyof typeof form>(key: K, val: (typeof form)[K]) => {
    setForm((p) => ({ ...p, [key]: val }));
    setErrors((e) => ({ ...e, [key]: "" }));
  };

  const updateChartConfig = <K extends keyof ChartConfigSettings>(key: K, value: ChartConfigSettings[K]) => {
    setChartConfig((prev) => ({ ...prev, [key]: value }));
  };

  const addMapping = () => {
    setMappings((prev) => [
      ...prev,
      emptyMapping(101),
    ]);
  };

  const updateMapping = (
    idx: number,
    patch: Partial<DashboardConfigurationMappingItem>
  ) => {
    setMappings((prev) =>
      prev.map((m, i) => (i === idx ? { ...m, ...patch } : m))
    );
  };

  const removeMapping = (idx: number) => {
    setMappings((prev) => prev.filter((_, i) => i !== idx));
  };

  const updateFilter = (
    idx: number,
    patch: Partial<DashboardComponentFilterItem>
  ) =>
    setFilters((p) => p.map((f, i) => (i === idx ? { ...f, ...patch } : f)));

  const removeFilter = (idx: number) => {
    const f = filters[idx];
    if (f.dashboardComponentFilterId > 0) {
      setDeletedFilterIds((p) => [...p, f.dashboardComponentFilterId]);
    }
    setFilters((p) => p.filter((_, i) => i !== idx));
  };

  const moveFilter = (idx: number, dir: "up" | "down") => {
    const next = [...filters];
    const swap = dir === "up" ? idx - 1 : idx + 1;
    if (swap < 0 || swap >= next.length) return;
    [next[idx], next[swap]] = [next[swap], next[idx]];
    next.forEach((f, i) => (f.displayOrder = i + 1));
    setFilters(next);
  };

  const validate = (): { isValid: boolean; errs: Record<string, string> } => {
    const errs: Record<string, string> = {};
    if (!form.componentTitle.trim()) errs.componentTitle = "Title is required";
    if (!form.componentTypeId) errs.componentTypeId = "Type is required";

    mappings.forEach((m, i) => {
      if (!m.formId) errs[`mapping_formId_${i}`] = "Target Form is required";
    });

    filters.forEach((f, i) => {
      const isLookupOptions = f.lookupSource === "LookupOptions";
      const fName = isLookupOptions && f.lookupCode ? f.lookupCode : (f.fieldName || "");
      const cName = f.controlName?.trim() || fName || f.fieldCaption?.trim();
      if (!cName) errs[`filter_controlName_${i}`] = "Required";
      if (!f.controlType) errs[`filter_controlType_${i}`] = "Required";
      if (!f.fieldCaption?.trim()) errs[`filter_fieldCaption_${i}`] = "Required";
    });

    setErrors(errs);
    return { isValid: Object.keys(errs).length === 0, errs };
  };

  const handleSave = async () => {
    if (localIsViewMode) return;
    const { isValid, errs } = validate();
    if (!isValid) {
      const hasBasicError = errs.componentTitle || errs.componentTypeId;
      const hasMappingError = Object.keys(errs).some((k) => k.startsWith("mapping_"));
      const hasFilterError = Object.keys(errs).some((k) => k.startsWith("filter_"));
      if (hasBasicError) setActiveTab("Basic Info");
      else if (hasMappingError) setActiveTab("Mapping");
      else if (hasFilterError) setActiveTab("Filters");

      setToastMessage({
        message: "Please fill in all required fields marked with *",
        variant: "danger",
      });
      return;
    }

    setSaving(true);
    try {
      const isChart = [3, 4, 5, 6, 7, 8, 9].includes(Number(form.componentTypeId));
      const isMap = Number(form.componentTypeId) === 16;
      const primaryFormId = mappings.length > 0 ? Number(mappings[0].formId) : Number(form.sourceFormId || 101);
      const finalChartType = isChart ? (form.chartType || chartConfig.chartType || "bar") : null;
      const chartSettingsJsonPayload = isMap
        ? JSON.stringify(mapConfig)
        : buildCleanChartSettingsJson(
          chartConfig,
          Number(form.componentTypeId),
          finalChartType
        );

      const payload: DashboardComponentSavePayload = {
        dashboardComponentId: isCloneMode ? 0 : form.dashboardComponentId,
        componentTitle: form.componentTitle.trim(),
        componentTypeId: Number(form.componentTypeId),
        chartType: finalChartType,
        resultStoreProcedure: form.resultStoreProcedure || null,
        drilldownStoreProcedure: form.drilldownStoreProcedure || null,
        resultApiUrl: form.resultApiUrl || null,
        chartSettingsJson: chartSettingsJsonPayload,
        refreshIntervalSecond: form.refreshIntervalSecond
          ? Number(form.refreshIntervalSecond)
          : null,
        isFilterEnabled: form.isFilterEnabled,
        isFullscreenEnabled: form.isFullscreenEnabled,
        isExcelExportEnabled: form.isExcelExportEnabled,
        isPdfExportEnabled: form.isPdfExportEnabled,
        sourceFormId: primaryFormId,
        placementRowIndex: mappings.length > 0 ? Number(mappings[0].placementRowIndex) : 0,
        placementColumnIndex: mappings.length > 0 ? Number(mappings[0].placementColumnIndex) : 0,
        displayOrder: mappings.length > 0 ? Number(mappings[0].displayOrder) : 1,
        width: mappings.length > 0 ? Number(mappings[0].width) : 4,
        height: mappings.length > 0 ? Number(mappings[0].height) : 250,
        mappingJson: mappings.length > 0 ? JSON.stringify(mappings) : null,
        isActive: form.isActive,
        isDeleted: false,
        clientId,
        entryUserMasterId: userId,
        createdByUserMasterId: userId,
        updatedByUserMasterId: userId,
        createdDeviceId: getDeviceName(),
        createdAppVersion: getConfig().APP_VERSION,
        updatedDeviceId: getDeviceName(),
        updatedAppVersion: getConfig().APP_VERSION,
      };

      const res = await dashboardComponentMasterSave(payload);
      if (res?.code !== 200) {
        const errorMsg = res?.message || "Failed to save component";
        setToastMessage({ message: errorMsg, variant: "danger" });
        onSaveError(errorMsg);
        return;
      }

      const savedId = res.data ?? form.dashboardComponentId;
      if (savedId && isChart) {
        localStorage.setItem(`ec_chart_config_${savedId}`, JSON.stringify({ ...chartConfig, chartType: finalChartType }));
      }

      // Delete removed filters
      for (const fid of deletedFilterIds) {
        await dashboardComponentFilterDelete({
          dashboardComponentFilterId: fid,
          dashboardComponentId: savedId,
          userMasterId: userId,
          deletedDeviceId: getDeviceName(),
        });
      }

      // Save each filter
      for (const [i, f] of filters.entries()) {
        const isLookupOptions = f.lookupSource === "LookupOptions";
        const fName = isLookupOptions && f.lookupCode ? f.lookupCode : (f.fieldName || null);
        const cName = f.controlName?.trim() || fName || f.fieldCaption?.trim() || "";
        const fp: DashboardComponentFilterSavePayload = {
          dashboardComponentFilterId: f.dashboardComponentFilterId,
          dashboardComponentId: savedId,
          controlName: cName,
          controlType: f.controlType,
          fieldName: fName,
          fieldCaption: f.fieldCaption || null,
          dataType: f.dataType || null,
          lookupSource: f.lookupSource || null,
          lookupCode: f.lookupCode || null,
          lookupQuery: f.lookupQuery || null,
          defaultValue: f.defaultValue || null,
          defaultQuery: f.defaultQuery || null,
          displayOrder: f.displayOrder || (i + 1),
          isMandatory: !!(f.isMandatory ?? f.IsMandatory),
          isActive: true,
          isDeleted: false,
        };
        await dashboardComponentFilterSave(fp);
      }

      clearDashboardComponentFiltersCache(savedId);

      onSaveSuccess(res.message || "Dashboard component saved successfully");
    } catch {
      setToastMessage({ message: "Error occurred while saving component", variant: "danger" });
      onSaveError("Error while saving");
    } finally {
      setSaving(false);
    }
  };

  const tabHasError = (tab: Tab): boolean => {
    if (tab === "Basic Info")
      return !!(errors.componentTitle || errors.componentTypeId || errors.sourceFormId);
    if (tab === "Filters")
      return Object.keys(errors).some((k) => k.startsWith("filter_"));
    return false;
  };

  const Toggle = ({
    on, onToggle, disabled = false, label,
  }: { on: boolean; onToggle: () => void; disabled?: boolean; label?: string }) => (
    <label className="flex items-center gap-2 cursor-pointer select-none">
      <button
        type="button"
        onClick={disabled ? undefined : onToggle}
        disabled={disabled}
        className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer"} ${on ? "bg-primary" : "bg-gray-200 dark:bg-slate-700"}`}
      >
        <span className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white dark:!bg-white shadow transition-transform ${on ? "translate-x-[18px]" : "translate-x-[2px]"}`} />
      </button>
      {label && (
        <span className="text-[12px] font-medium text-[#1E293B] dark:text-slate-200">{label}</span>
      )}
    </label>
  );

  const SliderWithSpinner = ({
    label,
    value,
    min = 0,
    max = 100,
    step = 1,
    unit = "",
    onChange,
    disabled = false,
  }: {
    label: string;
    value: number;
    min?: number;
    max?: number;
    step?: number;
    unit?: string;
    onChange: (val: number) => void;
    disabled?: boolean;
  }) => (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-2.5 rounded-lg border border-slate-200/60 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-900/40">
      <div className="min-w-[140px]">
        <span className="text-xs font-semibold text-slate-700 dark:text-slate-200 block">{label}</span>
      </div>
      <div className="flex items-center gap-3 flex-1 max-w-[280px]">
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(parseFloat(e.target.value) || 0)}
          disabled={disabled}
          className="w-full accent-primary h-1.5 bg-slate-200 dark:bg-slate-700 rounded-lg cursor-pointer disabled:opacity-50"
        />
        <div className="flex items-center gap-1 shrink-0">
          <input
            type="number"
            min={min}
            max={max}
            step={step}
            value={value}
            onChange={(e) => onChange(parseFloat(e.target.value) || 0)}
            disabled={disabled}
            className="w-16 px-2 py-1 text-xs font-bold text-center border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 focus:border-primary disabled:opacity-50"
          />
          {unit && <span className="text-[10px] text-slate-400 dark:text-slate-500 font-semibold">{unit}</span>}
        </div>
      </div>
    </div>
  );

  // ─── JSX ──────────────────────────────────────────────────────────────────

  if (!isOpen) return null;

  return (
    <div className="bg-slate-50/50 dark:bg-slate-950/50 min-h-[calc(100vh-4rem)] space-y-2 p-2">
      {/* Top Header Card */}
      <div className="bg-white dark:bg-[#0f172a] rounded-xl border border-slate-200/80 dark:border-slate-800 p-2 shadow-sm flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
            title="Back to List"
          >
            <FontAwesomeIcon icon={faArrowLeft} className="text-sm" />
          </button>
          <div>
            <h1 className="text-base font-bold text-slate-800 dark:text-slate-100">{canvasTitle}</h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">Configure widget basic info, UI features, filters, and target form mappings</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors"
          >
            {localIsViewMode ? "Close" : "Cancel"}
          </button>

          {!localIsViewMode && (
            <button
              type="button"
              onClick={() => handleSave()}
              disabled={saving || loading}
              className="px-5 py-2 text-xs font-semibold text-white bg-primary hover:bg-primary/90 rounded-lg shadow-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 min-w-[90px] justify-center"
            >
              {saving && <FontAwesomeIcon icon={faSpinner} spin className="text-[12px]" />}
              {saving ? "Saving..." : "Save Component"}
            </button>
          )}
        </div>
      </div>

      {/* Main Content Card */}
      <div className="bg-white dark:bg-[#0f172a] rounded-xl border border-slate-200/80 dark:border-slate-800 p-2 shadow-sm space-y-2">
        {/* Tabs Header */}
        <div className="flex border-b border-slate-200 dark:border-slate-800 mb-2 gap-1 overflow-x-auto no-scrollbar bg-slate-50/60 dark:bg-slate-900/60 p-1.5 rounded-xl border border-slate-200/60 dark:border-slate-800">
          {(() => {
            const isChartComponent = [3, 4, 5, 6, 7, 8, 9].includes(Number(form.componentTypeId));
            return TABS.filter((tab) =>
              (tab !== "Filters" || form.isFilterEnabled) &&
              (tab !== "Chart Settings" || isChartComponent) &&
              (tab !== "Map Settings" || isMapComponent)
            ).map((tab) => {
              const isSelected = activeTab === tab;
              const badgeVal =
                tab === "Filters"
                  ? filters.length
                  : tab === "Mapping"
                    ? mappings.length
                    : null;

              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveTab(tab)}
                  className={`relative flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg transition-all duration-150 whitespace-nowrap ${isSelected
                    ? "bg-white dark:bg-slate-800 text-primary shadow-sm border border-slate-200/80 dark:border-slate-700"
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-100/60 dark:hover:bg-slate-800/60"
                    }`}
                >
                  <span>{tab}</span>

                  {badgeVal !== null && badgeVal > 0 && (
                    <span
                      className={`px-1.5 py-0.5 text-[10px] font-bold rounded-full transition-colors ${isSelected
                        ? "bg-primary/10 text-primary"
                        : "bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-transparent dark:border-slate-700"
                        }`}
                    >
                      {badgeVal}
                    </span>
                  )}

                  {tabHasError(tab) && (
                    <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                  )}
                </button>
              );
            });
          })()}
        </div>

        {/* ── Basic Info, Chart Settings & Map Settings Tabs ── */}
        {(activeTab === "Basic Info" || activeTab === "Chart Settings" || activeTab === "Map Settings") && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-2 px-1">
            {activeTab === "Basic Info" ? (
              /* Left Column (Basic Info Inputs) */
              <div className="lg:col-span-6 space-y-2">
                {/* Component Title */}
                <FormInput
                  label="Component Title *"
                  value={form.componentTitle}
                  onChange={(v) => set("componentTitle", v)}
                  disabled={localIsViewMode}
                  error={errors.componentTitle}
                  placeholder="e.g. Total Revenue"
                />

                {/* Component Type (Primary Selector) */}
                <FormSelect
                  label="Component Type *"
                  value={String(form.componentTypeId)}
                  onChange={(v) => {
                    const typeId = Number(v);
                    set("componentTypeId", typeId);
                    if (typeId === 3 || [3, 4, 5, 6, 7, 8, 9].includes(typeId)) {
                      const defaultType = form.chartType || "bar";
                      set("chartType", defaultType);
                      updateChartConfig("chartType", defaultType);
                    }
                  }}
                  options={componentTypes}
                  disabled={localIsViewMode}
                  error={errors.componentTypeId}
                />

                {/* Result SP */}
                <FormInput
                  label="Result Stored Procedure"
                  value={form.resultStoreProcedure ?? ""}
                  onChange={(v) => set("resultStoreProcedure", v)}
                  disabled={localIsViewMode}
                  placeholder="e.g. ECSP_GetTotalRevenue"
                />

                {/* Drilldown SP */}
                <FormInput
                  label="Drilldown Stored Procedure"
                  value={form.drilldownStoreProcedure ?? ""}
                  onChange={(v) => set("drilldownStoreProcedure", v)}
                  disabled={localIsViewMode}
                  placeholder="e.g. ECSP_DrilldownGetTotalRevenue"
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {/* Display Order */}
                  <FormInput
                    label="Display Order"
                    type="number"
                    value={String(form.displayOrder || 1)}
                    onChange={(v) => set("displayOrder", Number(v))}
                    disabled={localIsViewMode}
                    placeholder="1"
                  />

                  {/* Refresh Interval */}
                  <FormInput
                    label="Refresh Interval (sec)"
                    type="number"
                    value={form.refreshIntervalSecond != null ? String(form.refreshIntervalSecond) : ""}
                    onChange={(v) => set("refreshIntervalSecond", v ? Number(v) : null)}
                    disabled={localIsViewMode}
                    placeholder="e.g. 60"
                  />
                </div>

                {/* Component Status Toggle */}
                <div className="flex items-center justify-between bg-slate-50/70 dark:bg-slate-900/60 p-3 rounded-xl border border-slate-200/80 dark:border-slate-800">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">Component Status</span>
                  <div className="flex items-center gap-3">
                    <Toggle
                      on={form.isActive}
                      onToggle={() => set("isActive", !form.isActive)}
                      disabled={localIsViewMode}
                    />
                    <span
                      className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${form.isActive
                        ? "bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/60"
                        : "bg-slate-100 text-slate-500 border border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700"
                        }`}
                    >
                      {form.isActive ? "Active" : "Inactive"}
                    </span>
                  </div>
                </div>

                {/* Widget UI Features */}
                <div className="pt-2 border-t border-slate-200/80 dark:border-slate-800 mt-2">
                  <h3 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider mb-2.5">
                    Widget UI Features
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {[
                      { key: "isFilterEnabled" as const, label: "Filter Panel", desc: "Show filter bar & controls on widget" },
                      { key: "isFullscreenEnabled" as const, label: "Fullscreen Expand", desc: "Allow expanding widget to modal" },
                      { key: "isExcelExportEnabled" as const, label: "Excel Export", desc: "Enable exporting widget to Excel" },
                      { key: "isPdfExportEnabled" as const, label: "PDF Export", desc: "Enable exporting widget to PDF" },
                    ].map(({ key, label, desc }) => (
                      <div
                        key={key}
                        className="flex items-center justify-between p-3 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900/60 hover:border-primary/40 hover:shadow-sm transition-all"
                      >
                        <div>
                          <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">{label}</p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{desc}</p>
                        </div>
                        <Toggle
                          on={form[key]}
                          onToggle={() => {
                            const nextVal = !form[key];
                            set(key, nextVal);
                            if (key === "isFilterEnabled" && !nextVal && (activeTab as Tab) === "Filters") {
                              setActiveTab("Basic Info");
                            }
                          }}
                          disabled={localIsViewMode}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : activeTab === "Chart Settings" ? (
              /* Left Column (Chart Settings Sub-Tabs matching Screenshots) */
              <div className="lg:col-span-6 space-y-2 max-h-[750px] overflow-y-auto pr-1.5 scrollbar-thin">
                {/* Header Info Banner */}
                <div className="p-3 bg-gradient-to-r from-blue-50/70 to-indigo-50/70 dark:from-blue-950/30 dark:to-indigo-950/30 rounded-xl border border-blue-100 dark:border-blue-900/50 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-blue-500 text-white flex items-center justify-center text-xs shadow-sm">
                      <FontAwesomeIcon icon={faChartPie} />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200">Chart Options & Settings</h4>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 capitalize">
                          {isGauge
                            ? "Gauge Chart"
                            : isFunnel
                              ? "Funnel Chart"
                              : isPieOrDonut
                                ? (currentChartType.includes("half") ? "Half Donut Chart" : (currentTypeId === 7 || currentChartType.includes("donut") || currentChartType.includes("doughnut") ? "Donut Chart" : "Pie Chart"))
                                : isLineOrArea
                                  ? (currentTypeId === 5 ? "Area Chart" : "Line Chart")
                                  : "Bar Chart"}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">Live preview reflects your changes instantly</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setChartConfig(DEFAULT_CHART_CONFIG)}
                    disabled={localIsViewMode}
                    className="text-[11px] font-semibold text-slate-600 dark:text-slate-400 hover:text-primary transition-colors underline decoration-dotted"
                  >
                    Reset Defaults
                  </button>
                </div>

                {/* Sub-Tab Navigation Bar (Filtered dynamically by Chart Type) */}
                <div className="flex items-center gap-1.5 p-1.5 bg-slate-100/90 dark:bg-slate-900/90 rounded-xl border border-slate-200/80 dark:border-slate-800 overflow-x-auto scrollbar-none">
                  {availableChartSubTabs.map((subTab) => {
                    const isActive = chartSubTab === subTab;
                    return (
                      <button
                        key={subTab}
                        type="button"
                        onClick={() => setChartSubTab(subTab)}
                        className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all whitespace-nowrap ${isActive
                          ? "bg-white dark:bg-slate-800 text-primary shadow-xs border border-slate-200/80 dark:border-slate-700 ring-1 ring-black/5"
                          : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-white/60 dark:hover:bg-slate-800/60"
                          }`}
                      >
                        {subTab}
                      </button>
                    );
                  })}
                </div>

                {/* ── SubTab 1: Appearance ── */}
                {chartSubTab === "Appearance" && (
                  <div className="space-y-2.5">

                    {/* Pie / Donut Appearance Controls (ONLY for Pie/Donut) */}
                    {isPieOrDonut && (
                      <div className="p-3.5 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900/60 space-y-2 shadow-xs">
                        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
                          <h5 className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full bg-emerald-500" />
                            Pie & Slice Appearance (Tilt, Depth, Rotation, Explode)
                          </h5>
                        </div>

                        <div className="space-y-2.5">
                          <SliderWithSpinner
                            label="Rotation:"
                            value={chartConfig.rotation ?? 0}
                            min={0}
                            max={360}
                            unit="°"
                            onChange={(v) => updateChartConfig("rotation", v)}
                            disabled={localIsViewMode}
                          />

                          <SliderWithSpinner
                            label="Explode (Spacing):"
                            value={chartConfig.sliceSpacing ?? 0}
                            min={0}
                            max={30}
                            unit="px"
                            onChange={(v) => updateChartConfig("sliceSpacing", v)}
                            disabled={localIsViewMode}
                          />

                          <SliderWithSpinner
                            label="Cutout Hole (Donut):"
                            value={chartConfig.cutoutPercentage ?? 0}
                            min={0}
                            max={85}
                            step={5}
                            unit="%"
                            onChange={(v) => updateChartConfig("cutoutPercentage", v)}
                            disabled={localIsViewMode}
                          />
                        </div>

                        {/* Action Buttons: 2D Circular Pie & Restore All Slices */}
                        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                          <button
                            type="button"
                            onClick={() => {
                              updateChartConfig("cutoutPercentage", 0);
                              updateChartConfig("sliceSpacing", 0);
                              updateChartConfig("tilt", 0);
                              updateChartConfig("depth", 0);
                            }}
                            disabled={localIsViewMode}
                            className="px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg border border-slate-200 dark:border-slate-700 transition-colors"
                          >
                            2D Circular Pie
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              updateChartConfig("sliceSpacing", 0);
                            }}
                            disabled={localIsViewMode}
                            className="px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg border border-slate-200 dark:border-slate-700 transition-colors"
                          >
                            Restore All Slices
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Funnel Dimensions & Spacing (ONLY for Funnel Chart) */}
                    {isFunnel && (
                      <div className="p-3.5 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900/60 space-y-2 shadow-xs">
                        <h5 className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5 border-b border-slate-100 dark:border-slate-800 pb-2">
                          <span className="w-2 h-2 rounded-full bg-blue-500" />
                          Funnel Dimensions & Spacing
                        </h5>

                        <div className="space-y-2.5">
                          <SliderWithSpinner
                            label="Slice Gap Width:"
                            value={chartConfig.barGapWidth ?? 35}
                            min={0}
                            max={100}
                            unit="%"
                            onChange={(v) => updateChartConfig("barGapWidth", v)}
                            disabled={localIsViewMode}
                          />

                          <SliderWithSpinner
                            label="Border / Separator Width:"
                            value={chartConfig.borderWidth ?? 1.5}
                            min={0}
                            max={6}
                            step={0.5}
                            unit="px"
                            onChange={(v) => updateChartConfig("borderWidth", v)}
                            disabled={localIsViewMode}
                          />

                          <SliderWithSpinner
                            label="Funnel Taper Width:"
                            value={chartConfig.overlap ?? 25}
                            min={0}
                            max={60}
                            unit="%"
                            onChange={(v) => updateChartConfig("overlap", v)}
                            disabled={localIsViewMode}
                          />
                        </div>
                      </div>
                    )}

                    {/* Gauge Chart Dimensions & Thresholds (ONLY for Gauge Chart) */}
                    {isGauge && (
                      <div className="p-3.5 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900/60 space-y-2 shadow-xs">
                        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
                          <h5 className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full bg-cyan-500" />
                            Gauge Target, Value & Zones (Speedometer)
                          </h5>
                        </div>

                        <div className="space-y-2.5">
                          <SliderWithSpinner
                            label="Target Value:"
                            value={chartConfig.gaugeTarget ?? 75}
                            min={0}
                            max={100}
                            unit="%"
                            onChange={(v) => updateChartConfig("gaugeTarget", v)}
                            disabled={localIsViewMode}
                          />

                          <SliderWithSpinner
                            label="Red Zone Ceiling (Low Threshold):"
                            value={chartConfig.gaugeLowThreshold ?? 50}
                            min={0}
                            max={100}
                            unit="%"
                            onChange={(v) => updateChartConfig("gaugeLowThreshold", v)}
                            disabled={localIsViewMode}
                          />

                          <SliderWithSpinner
                            label="Yellow Zone Ceiling (Mid Threshold):"
                            value={chartConfig.gaugeMidThreshold ?? 75}
                            min={0}
                            max={100}
                            unit="%"
                            onChange={(v) => updateChartConfig("gaugeMidThreshold", v)}
                            disabled={localIsViewMode}
                          />

                          <div className="flex items-center justify-between p-2.5 rounded-lg border border-slate-200/60 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-950/40 mt-1">
                            <div>
                              <span className="text-xs font-semibold text-slate-700 dark:text-slate-200 block">Show Target Pointer</span>
                              <span className="text-[10px] text-slate-400 dark:text-slate-500">Display orange target arrow</span>
                            </div>
                            <Toggle
                              on={chartConfig.showGaugeTarget !== false}
                              onToggle={() => updateChartConfig("showGaugeTarget", chartConfig.showGaugeTarget === false ? true : false)}
                              disabled={localIsViewMode}
                            />
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Bar & Line Dimensions (ONLY for Cartesian: Bar, Line, Area) */}
                    {isCartesian && (
                      <div className="p-3.5 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900/60 space-y-2 shadow-xs">
                        <h5 className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5 border-b border-slate-100 dark:border-slate-800 pb-2">
                          <span className="w-2 h-2 rounded-full bg-cyan-500" />
                          {isArea ? "Area Dimensions, Shading & Curve" : (isLine ? "Line Dimensions & Curve" : "Bar Dimensions & Spacing")}
                        </h5>

                        <div className="space-y-2.5">
                          {isBar && (
                            <>
                              <SliderWithSpinner
                                label="Overlap:"
                                value={chartConfig.overlap ?? 25}
                                min={0}
                                max={100}
                                unit="%"
                                onChange={(v) => updateChartConfig("overlap", v)}
                                disabled={localIsViewMode}
                              />

                              <SliderWithSpinner
                                label="Gap Width:"
                                value={chartConfig.barGapWidth ?? 40}
                                min={0}
                                max={100}
                                unit="%"
                                onChange={(v) => updateChartConfig("barGapWidth", v)}
                                disabled={localIsViewMode}
                              />

                              <SliderWithSpinner
                                label="Corner Radius:"
                                value={chartConfig.borderRadius ?? 6}
                                min={0}
                                max={20}
                                unit="px"
                                onChange={(v) => updateChartConfig("borderRadius", v)}
                                disabled={localIsViewMode}
                              />
                            </>
                          )}

                          <SliderWithSpinner
                            label={isArea ? "Boundary Stroke Width:" : "Border Width:"}
                            value={chartConfig.borderWidth ?? (isArea ? 2 : 1.5)}
                            min={0}
                            max={5}
                            step={0.5}
                            unit="px"
                            onChange={(v) => updateChartConfig("borderWidth", v)}
                            disabled={localIsViewMode}
                          />

                          {isLineOrArea && (
                            <SliderWithSpinner
                              label={isArea ? "Area Curve Tension:" : "Line Tension (Curve):"}
                              value={chartConfig.tension ?? 0.3}
                              min={0}
                              max={0.5}
                              step={0.05}
                              onChange={(v) => updateChartConfig("tension", v)}
                              disabled={localIsViewMode}
                            />
                          )}
                        </div>
                      </div>
                    )}

                    {/* Color Palette / Theme */}
                    <div className="p-3.5 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900/60 space-y-2 shadow-xs">
                      <h5 className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5 border-b border-slate-100 dark:border-slate-800 pb-2">
                        <span className="w-2 h-2 rounded-full bg-pink-500" />
                        Color Palette / Theme
                      </h5>
                      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                        {Object.entries(COLOR_THEMES).map(([themeName, palette]) => {
                          const isSelected = chartConfig.colorTheme === themeName;
                          return (
                            <button
                              key={themeName}
                              type="button"
                              onClick={() => updateChartConfig("colorTheme", themeName as any)}
                              disabled={localIsViewMode}
                              className={`p-2 rounded-xl border text-left transition-all flex flex-col gap-1.5 ${isSelected
                                ? "border-primary bg-primary/5 dark:bg-primary/10 ring-2 ring-primary/20 shadow-xs"
                                : "border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-white dark:bg-slate-950/40"
                                }`}
                            >
                              <div className="flex items-center justify-between">
                                <span className="text-[11px] font-bold capitalize text-slate-700 dark:text-slate-200">{themeName}</span>
                                {isSelected && <FontAwesomeIcon icon={faCheck} className="text-primary text-[10px]" />}
                              </div>
                              <div className="flex items-center gap-1">
                                {palette.map((c, idx) => (
                                  <span
                                    key={idx}
                                    className="w-3.5 h-3.5 rounded-full border border-white dark:border-slate-700 shadow-xs"
                                    style={{ backgroundColor: c }}
                                  />
                                ))}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}

                {/* ── SubTab 2: Titles (Screenshot 2) ── */}
                {chartSubTab === "Titles" && (
                  <div className="p-3.5 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900/60 space-y-2 shadow-xs">
                    <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
                      <h5 className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-violet-500" />
                        Title & Subtitle Settings
                      </h5>
                      <Toggle
                        on={chartConfig.showTitle}
                        onToggle={() => updateChartConfig("showTitle", !chartConfig.showTitle)}
                        disabled={localIsViewMode}
                      />
                    </div>

                    <div className="space-y-2 pt-1">
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div className="sm:col-span-2">
                          <FormInput
                            label="Title Text"
                            placeholder="e.g. Total Revenue Analysis"
                            value={chartConfig.customTitle || ""}
                            onChange={(v) => updateChartConfig("customTitle", v)}
                            disabled={localIsViewMode || !chartConfig.showTitle}
                          />
                        </div>
                        <div>
                          <FormSelect
                            label="Position"
                            value={chartConfig.titlePosition || "top"}
                            onChange={(v) => updateChartConfig("titlePosition", v as any)}
                            options={TITLE_POSITION_OPTIONS}
                            disabled={localIsViewMode || !chartConfig.showTitle}
                            showSearch={false}
                            showPlaceholderOption={false}
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end pt-2 border-t border-slate-100 dark:border-slate-800">
                        <div className="sm:col-span-2">
                          <FormInput
                            label="Subtitle Text"
                            placeholder="e.g. Current Financial Year"
                            value={chartConfig.customSubtitle || ""}
                            onChange={(v) => updateChartConfig("customSubtitle", v)}
                            disabled={localIsViewMode || !chartConfig.showSubtitle}
                          />
                        </div>
                        <div className="flex items-center justify-between p-2 rounded-lg border border-slate-200/60 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-950/40">
                          <span className="text-[11px] font-semibold text-slate-700 dark:text-slate-200">Display Subtitle</span>
                          <Toggle
                            on={chartConfig.showSubtitle}
                            onToggle={() => updateChartConfig("showSubtitle", !chartConfig.showSubtitle)}
                            disabled={localIsViewMode}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* ── SubTab 3: Data Labels (Screenshot 3) ── */}
                {chartSubTab === "Data Labels" && (
                  <div className="p-3.5 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900/60 space-y-2 shadow-xs">
                    <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
                      <h5 className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-amber-500" />
                        Data Labels (Values, Percentages, Leader Lines)
                      </h5>
                      <Toggle
                        on={chartConfig.showDataLabels}
                        onToggle={() => updateChartConfig("showDataLabels", !chartConfig.showDataLabels)}
                        disabled={localIsViewMode}
                      />
                    </div>

                    <div className="space-y-2.5">
                      {/* Show Values Block */}
                      <div className="p-3 rounded-lg border border-slate-200/70 dark:border-slate-800 bg-slate-50/30 dark:bg-slate-950/40 space-y-2">
                        <div className="flex items-center justify-between">
                          <label className="flex items-center gap-2 cursor-pointer select-none">
                            <input
                              type="checkbox"
                              checked={chartConfig.showValues}
                              onChange={(e) => updateChartConfig("showValues", e.target.checked)}
                              disabled={localIsViewMode || !chartConfig.showDataLabels}
                              className="rounded border-slate-300 dark:border-slate-600 dark:bg-slate-800 text-primary focus:ring-primary h-4 w-4"
                            />
                            <span className="text-xs font-bold text-slate-800 dark:text-slate-200">Show Values</span>
                          </label>

                          <label className="flex items-center gap-2 cursor-pointer select-none">
                            <input
                              type="checkbox"
                              checked={chartConfig.labelFormat === "percentage" || chartConfig.labelFormat === "both"}
                              onChange={(e) => {
                                const nextFmt = e.target.checked
                                  ? (chartConfig.showValues ? "both" : "percentage")
                                  : "value";
                                updateChartConfig("labelFormat", nextFmt);
                              }}
                              disabled={localIsViewMode || !chartConfig.showDataLabels}
                              className="rounded border-slate-300 dark:border-slate-600 dark:bg-slate-800 text-primary focus:ring-primary h-4 w-4"
                            />
                            <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">As Percentage</span>
                          </label>
                        </div>

                        {/* Inside vs Outside Radio Group */}
                        <div className="pl-6 flex items-center gap-6 pt-1">
                          <label className="flex items-center gap-2 cursor-pointer select-none text-xs text-slate-700 dark:text-slate-300">
                            <input
                              type="radio"
                              name="valPosition"
                              checked={chartConfig.dataLabelPosition === "inside"}
                              onChange={() => updateChartConfig("dataLabelPosition", "inside")}
                              disabled={localIsViewMode || !chartConfig.showDataLabels || !chartConfig.showValues}
                              className="text-primary focus:ring-primary dark:bg-slate-800 dark:border-slate-600"
                            />
                            <span>{isPieOrDonut ? "On Slices" : "Inside / On Bars"}</span>
                          </label>
                          <label className="flex items-center gap-2 cursor-pointer select-none text-xs text-slate-700 dark:text-slate-300">
                            <input
                              type="radio"
                              name="valPosition"
                              checked={chartConfig.dataLabelPosition === "outside"}
                              onChange={() => updateChartConfig("dataLabelPosition", "outside")}
                              disabled={localIsViewMode || !chartConfig.showDataLabels || !chartConfig.showValues}
                              className="text-primary focus:ring-primary dark:bg-slate-800 dark:border-slate-600"
                            />
                            <span>{isPieOrDonut ? "Outside Slices" : "Outside / Above"}</span>
                          </label>
                        </div>
                      </div>

                      {/* Show Labels (Series/Category Names) Block */}
                      <div className="p-3 rounded-lg border border-slate-200/70 dark:border-slate-800 bg-slate-50/30 dark:bg-slate-950/40 space-y-2">
                        <label className="flex items-center gap-2 cursor-pointer select-none">
                          <input
                            type="checkbox"
                            checked={chartConfig.showLabels}
                            onChange={(e) => updateChartConfig("showLabels", e.target.checked)}
                            disabled={localIsViewMode || !chartConfig.showDataLabels}
                            className="rounded border-slate-300 dark:border-slate-600 dark:bg-slate-800 text-primary focus:ring-primary h-4 w-4"
                          />
                          <span className="text-xs font-bold text-slate-800 dark:text-slate-200">Show Labels</span>
                        </label>

                        <div className="pl-6 flex items-center gap-6 pt-1">
                          <label className="flex items-center gap-2 cursor-pointer select-none text-xs text-slate-700 dark:text-slate-300">
                            <input
                              type="radio"
                              name="labelPosition"
                              checked={chartConfig.dataLabelPosition === "inside"}
                              onChange={() => updateChartConfig("dataLabelPosition", "inside")}
                              disabled={localIsViewMode || !chartConfig.showDataLabels || !chartConfig.showLabels}
                              className="text-primary focus:ring-primary dark:bg-slate-800 dark:border-slate-600"
                            />
                            <span>{isPieOrDonut ? "On Slices" : isFunnel ? "Inside Funnel" : "Inside / On Bars"}</span>
                          </label>
                          <label className="flex items-center gap-2 cursor-pointer select-none text-xs text-slate-700 dark:text-slate-300">
                            <input
                              type="radio"
                              name="labelPosition"
                              checked={chartConfig.dataLabelPosition === "outside"}
                              onChange={() => updateChartConfig("dataLabelPosition", "outside")}
                              disabled={localIsViewMode || !chartConfig.showDataLabels || !chartConfig.showLabels}
                              className="text-primary focus:ring-primary dark:bg-slate-800 dark:border-slate-600"
                            />
                            <span>{isPieOrDonut ? "Outside Slices" : isFunnel ? "Outside / Left" : "Outside / Above"}</span>
                          </label>
                        </div>
                      </div>

                      {/* Leader Lines & Additional Options (ONLY for Pie / Donut) */}
                      {isPieOrDonut && (
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                          <div className="p-2.5 rounded-lg border border-slate-200/60 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-950/40">
                            <label className="flex items-center gap-2 cursor-pointer select-none">
                              <input
                                type="checkbox"
                                checked={chartConfig.showLeaderLine}
                                onChange={(e) => updateChartConfig("showLeaderLine", e.target.checked)}
                                disabled={localIsViewMode || !chartConfig.showDataLabels}
                                className="rounded border-slate-300 dark:border-slate-600 dark:bg-slate-800 text-primary focus:ring-primary h-4 w-4"
                              />
                              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">Show Leader Lines</span>
                            </label>
                          </div>

                          <div className="p-2.5 rounded-lg border border-slate-200/60 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-950/40">
                            <label className="flex items-center gap-2 cursor-pointer select-none">
                              <input
                                type="checkbox"
                                checked={chartConfig.labelsOnSides ?? true}
                                onChange={(e) => updateChartConfig("labelsOnSides", e.target.checked)}
                                disabled={localIsViewMode || !chartConfig.showDataLabels}
                                className="rounded border-slate-300 dark:border-slate-600 dark:bg-slate-800 text-primary focus:ring-primary h-4 w-4"
                              />
                              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">Labels on Sides</span>
                            </label>
                          </div>

                          <div className="p-2.5 rounded-lg border border-slate-200/60 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-950/40">
                            <label className="flex items-center gap-2 cursor-pointer select-none">
                              <input
                                type="checkbox"
                                checked={chartConfig.showPieName ?? false}
                                onChange={(e) => updateChartConfig("showPieName", e.target.checked)}
                                disabled={localIsViewMode || !chartConfig.showDataLabels}
                                className="rounded border-slate-300 dark:border-slate-600 dark:bg-slate-800 text-primary focus:ring-primary h-4 w-4"
                              />
                              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">Show Pie Name</span>
                            </label>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* ── SubTab 4: Legend (Screenshot 2 & 4) ── */}
                {chartSubTab === "Legend" && (
                  <div className="p-3.5 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900/60 space-y-2 shadow-xs">
                    <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
                      <h5 className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-emerald-500" />
                        Legend Options & Layout
                      </h5>
                      <Toggle
                        on={chartConfig.showLegend}
                        onToggle={() => updateChartConfig("showLegend", !chartConfig.showLegend)}
                        disabled={localIsViewMode}
                      />
                    </div>

                    <div className="space-y-2.5">
                      {/* Checkbox Options (Show Legend, Values, Percents) */}
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div className="p-2.5 rounded-lg border border-slate-200/60 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-950/40">
                          <label className="flex items-center gap-2 cursor-pointer select-none">
                            <input
                              type="checkbox"
                              checked={chartConfig.showLegend}
                              onChange={(e) => updateChartConfig("showLegend", e.target.checked)}
                              disabled={localIsViewMode}
                              className="rounded border-slate-300 dark:border-slate-600 dark:bg-slate-800 text-primary focus:ring-primary h-4 w-4"
                            />
                            <span className="text-xs font-bold text-slate-800 dark:text-slate-200">Show Legend</span>
                          </label>
                        </div>

                        <div className="p-2.5 rounded-lg border border-slate-200/60 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-950/40">
                          <label className="flex items-center gap-2 cursor-pointer select-none">
                            <input
                              type="checkbox"
                              checked={chartConfig.legendShowValues}
                              onChange={(e) => updateChartConfig("legendShowValues", e.target.checked)}
                              disabled={localIsViewMode || !chartConfig.showLegend}
                              className="rounded border-slate-300 dark:border-slate-600 dark:bg-slate-800 text-primary focus:ring-primary h-4 w-4"
                            />
                            <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">Show Values</span>
                          </label>
                        </div>

                        <div className="p-2.5 rounded-lg border border-slate-200/60 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-950/40">
                          <label className="flex items-center gap-2 cursor-pointer select-none">
                            <input
                              type="checkbox"
                              checked={chartConfig.legendShowPercents}
                              onChange={(e) => updateChartConfig("legendShowPercents", e.target.checked)}
                              disabled={localIsViewMode || !chartConfig.showLegend}
                              className="rounded border-slate-300 dark:border-slate-600 dark:bg-slate-800 text-primary focus:ring-primary h-4 w-4"
                            />
                            <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">Show Percents</span>
                          </label>
                        </div>
                      </div>

                      {/* Dropdowns (Layout, Alignment, Font Size) */}
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                        <div>
                          <FormSelect
                            label="Layout / Position"
                            value={chartConfig.legendPosition || "right"}
                            onChange={(v) => updateChartConfig("legendPosition", v as any)}
                            options={LEGEND_POSITION_OPTIONS}
                            disabled={localIsViewMode || !chartConfig.showLegend}
                            showSearch={false}
                            showPlaceholderOption={false}
                          />
                        </div>

                        <div>
                          <FormSelect
                            label="Alignment"
                            value={chartConfig.legendAlign || "center"}
                            onChange={(v) => updateChartConfig("legendAlign", v as any)}
                            options={LEGEND_ALIGN_OPTIONS}
                            disabled={localIsViewMode || !chartConfig.showLegend}
                            showSearch={false}
                            showPlaceholderOption={false}
                          />
                        </div>

                        <div>
                          <FormInput
                            label="Font Size (px)"
                            type="number"
                            value={String(chartConfig.legendFontSize ?? 11)}
                            onChange={(v) => updateChartConfig("legendFontSize", parseInt(v) || 11)}
                            disabled={localIsViewMode || !chartConfig.showLegend}
                          />
                        </div>
                      </div>

                      {/* Swap Series / Groups Checkbox (Screenshot 2) */}
                      <div className="p-2.5 rounded-lg border border-slate-200/60 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-950/40">
                        <label className="flex items-center gap-2 cursor-pointer select-none">
                          <input
                            type="checkbox"
                            checked={chartConfig.swapSeriesGroups ?? false}
                            onChange={(e) => updateChartConfig("swapSeriesGroups", e.target.checked)}
                            disabled={localIsViewMode || !chartConfig.showLegend}
                            className="rounded border-slate-300 dark:border-slate-600 dark:bg-slate-800 text-primary focus:ring-primary h-4 w-4"
                          />
                          <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">Swap Series / Groups</span>
                        </label>
                      </div>
                    </div>
                  </div>
                )}

                {/* ── SubTab 5: Gridlines & Axes (Screenshot 1) ── */}
                {chartSubTab === "Gridlines & Axes" && (
                  <div className="p-3.5 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900/60 space-y-2 shadow-xs">
                    <div className="border-b border-slate-100 dark:border-slate-800 pb-2">
                      <h5 className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-cyan-500" />
                        Axes, Gridlines & Tooltip Options
                      </h5>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div className="flex items-center justify-between p-2.5 rounded-lg border border-slate-200/60 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-950/40 hover:border-slate-300 dark:hover:border-slate-700 transition-colors">
                        <div>
                          <span className="text-xs font-semibold text-slate-700 dark:text-slate-200 block">Show Gridlines</span>
                          <span className="text-[10px] text-slate-400 dark:text-slate-500">Dashed grid canvas</span>
                        </div>
                        <Toggle
                          on={chartConfig.showGridLines}
                          onToggle={() => updateChartConfig("showGridLines", !chartConfig.showGridLines)}
                          disabled={localIsViewMode}
                        />
                      </div>

                      <div className="flex items-center justify-between p-2.5 rounded-lg border border-slate-200/60 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-950/40 hover:border-slate-300 dark:hover:border-slate-700 transition-colors">
                        <div>
                          <span className="text-xs font-semibold text-slate-700 dark:text-slate-200 block">Begin At Zero</span>
                          <span className="text-[10px] text-slate-400 dark:text-slate-500">Y-axis zero start</span>
                        </div>
                        <Toggle
                          on={chartConfig.beginAtZero}
                          onToggle={() => updateChartConfig("beginAtZero", !chartConfig.beginAtZero)}
                          disabled={localIsViewMode}
                        />
                      </div>

                      <div className="flex items-center justify-between p-2.5 rounded-lg border border-slate-200/60 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-950/40 hover:border-slate-300 dark:hover:border-slate-700 transition-colors">
                        <div>
                          <span className="text-xs font-semibold text-slate-700 dark:text-slate-200 block">Stacked Series</span>
                          <span className="text-[10px] text-slate-400 dark:text-slate-500">Stack datasets vertically</span>
                        </div>
                        <Toggle
                          on={chartConfig.isStacked}
                          onToggle={() => updateChartConfig("isStacked", !chartConfig.isStacked)}
                          disabled={localIsViewMode}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                      <div>
                        <FormInput
                          label="X-Axis Custom Title"
                          placeholder="e.g. Month, Category, Status"
                          value={chartConfig.xAxisTitle || ""}
                          onChange={(v) => updateChartConfig("xAxisTitle", v)}
                          disabled={localIsViewMode}
                        />
                      </div>
                      <div>
                        <FormInput
                          label="Y-Axis Custom Title"
                          placeholder="e.g. Amount (INR), Total Count"
                          value={chartConfig.yAxisTitle || ""}
                          onChange={(v) => updateChartConfig("yAxisTitle", v)}
                          disabled={localIsViewMode}
                        />
                      </div>
                    </div>

                    {/* Tooltip & Animation Settings */}
                    <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="p-2.5 rounded-lg border border-slate-200/60 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-950/40 space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">Enable Tooltips</span>
                            <Toggle
                              on={chartConfig.enableTooltips}
                              onToggle={() => updateChartConfig("enableTooltips", !chartConfig.enableTooltips)}
                              disabled={localIsViewMode}
                            />
                          </div>
                          {chartConfig.enableTooltips && (
                            <FormSelect
                              label="Tooltip Mode"
                              value={chartConfig.tooltipMode || "nearest"}
                              onChange={(v) => updateChartConfig("tooltipMode", v as any)}
                              options={TOOLTIP_MODE_OPTIONS}
                              disabled={localIsViewMode}
                              showSearch={false}
                              showPlaceholderOption={false}
                            />
                          )}
                        </div>

                        <div className="p-2.5 rounded-lg border border-slate-200/60 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-950/40 space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">Animation Transitions</span>
                            <Toggle
                              on={chartConfig.animationEnabled}
                              onToggle={() => updateChartConfig("animationEnabled", !chartConfig.animationEnabled)}
                              disabled={localIsViewMode}
                            />
                          </div>
                          {chartConfig.animationEnabled && (
                            <FormSelect
                              label="Animation Speed"
                              value={String(chartConfig.animationSpeed || 800)}
                              onChange={(v) => updateChartConfig("animationSpeed", parseInt(v) || 800)}
                              options={ANIMATION_SPEED_OPTIONS}
                              disabled={localIsViewMode}
                              showSearch={false}
                              showPlaceholderOption={false}
                            />
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              /* Left Column (Map Settings Tab Content) */
              <div className="lg:col-span-6 space-y-2 max-h-[750px] overflow-y-auto pr-1.5 scrollbar-thin">
                {/* Header Info Banner */}
                <div className="p-3 bg-gradient-to-r from-emerald-50/70 to-teal-50/70 dark:from-emerald-950/30 dark:to-teal-950/30 rounded-xl border border-emerald-100 dark:border-emerald-900/50 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-emerald-500 text-white flex items-center justify-center text-xs shadow-sm">
                      <FontAwesomeIcon icon={faCog} />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200">Geo Map Display & Visualization Settings</h4>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                          Geo Map
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">Configure what elements to show or hide on the map widget</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setMapConfig(DEFAULT_MAP_CONFIG)}
                    disabled={localIsViewMode}
                    className="text-[11px] font-semibold text-slate-600 dark:text-slate-400 hover:text-primary transition-colors underline decoration-dotted"
                  >
                    Reset Defaults
                  </button>
                </div>

                {/* Card 1: View Modes & Base Layer */}
                <div className="p-2 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900/60 space-y-2 shadow-xs">
                  <h5 className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5 border-b border-slate-100 dark:border-slate-800 pb-2">
                    <span className="w-2 h-2 rounded-full bg-indigo-500" />
                    View Modes & Navigation Controls
                  </h5>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <FormSelect
                      label="Default View Mode"
                      value={mapConfig.defaultViewMode || "map"}
                      onChange={(v) => updateMapConfig("defaultViewMode", v as any)}
                      options={[
                        { label: "2D Interactive Map", value: "map" },
                        { label: "3D Spherical Globe", value: "globe" },
                        { label: "Data List Table View", value: "list" },
                      ]}
                      disabled={localIsViewMode}
                    />
                    <FormSelect
                      label="Base Map Layer"
                      value={mapConfig.mapTileLayer || "street"}
                      onChange={(v) => updateMapConfig("mapTileLayer", v as any)}
                      options={[
                        { label: "Esri World Street (English)", value: "street" },
                        { label: "Esri Dark Canvas", value: "dark" },
                        { label: "Esri Light Canvas", value: "light" },
                        { label: "OpenStreetMap Standard", value: "osm" },
                      ]}
                      disabled={localIsViewMode}
                    />
                  </div>

                  <div className="space-y-2 pt-1 border-t border-slate-100 dark:border-slate-800">
                    <div className="flex items-center justify-between p-2 rounded-lg border border-slate-200/60 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-950/40">
                      <div>
                        <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">Show 3D Globe Button</span>
                        <p className="text-[10px] text-slate-400">Display 3D interactive rotating globe toggle</p>
                      </div>
                      <Toggle
                        on={mapConfig.show3DGlobeButton !== false}
                        onToggle={() => updateMapConfig("show3DGlobeButton", mapConfig.show3DGlobeButton === false)}
                        disabled={localIsViewMode}
                      />
                    </div>

                    <div className="flex items-center justify-between p-2 rounded-lg border border-slate-200/60 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-950/40">
                      <div>
                        <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">Show 2D Map Button</span>
                        <p className="text-[10px] text-slate-400">Display 2D flat world map toggle</p>
                      </div>
                      <Toggle
                        on={mapConfig.show2DMapButton !== false}
                        onToggle={() => updateMapConfig("show2DMapButton", mapConfig.show2DMapButton === false)}
                        disabled={localIsViewMode}
                      />
                    </div>

                    <div className="flex items-center justify-between p-2 rounded-lg border border-slate-200/60 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-950/40">
                      <div>
                        <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">Show List View Button</span>
                        <p className="text-[10px] text-slate-400">Display tabular sales list view toggle</p>
                      </div>
                      <Toggle
                        on={mapConfig.showListViewButton !== false}
                        onToggle={() => updateMapConfig("showListViewButton", mapConfig.showListViewButton === false)}
                        disabled={localIsViewMode}
                      />
                    </div>

                    <div className="flex items-center justify-between p-2 rounded-lg border border-slate-200/60 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-950/40">
                      <div>
                        <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">Show Reset View Button</span>
                        <p className="text-[10px] text-slate-400">Allow users to reset zoom & center in 1 click</p>
                      </div>
                      <Toggle
                        on={mapConfig.showResetViewButton !== false}
                        onToggle={() => updateMapConfig("showResetViewButton", mapConfig.showResetViewButton === false)}
                        disabled={localIsViewMode}
                      />
                    </div>

                    <div className="flex items-center justify-between p-2 rounded-lg border border-slate-200/60 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-950/40">
                      <div>
                        <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">Show Level Switcher (Country / State)</span>
                        <p className="text-[10px] text-slate-400">Display Country vs State view toggle pills</p>
                      </div>
                      <Toggle
                        on={mapConfig.showLevelToggle !== false}
                        onToggle={() => updateMapConfig("showLevelToggle", mapConfig.showLevelToggle === false)}
                        disabled={localIsViewMode}
                      />
                    </div>
                  </div>
                </div>

                {/* Card 2: Focus & Interactivity */}
                <div className="p-2 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900/60 space-y-2 shadow-xs">
                  <h5 className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5 border-b border-slate-100 dark:border-slate-800 pb-2">
                    <span className="w-2 h-2 rounded-full bg-amber-500" />
                    Country Focus & Click Interactions
                  </h5>

                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between p-2 rounded-lg border border-slate-200/60 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-950/40">
                      <div>
                        <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">Show Focus Country Dropdown</span>
                        <p className="text-[10px] text-slate-400">Searchable dropdown to zoom directly to any country</p>
                      </div>
                      <Toggle
                        on={mapConfig.showCountryFocusDropdown !== false}
                        onToggle={() => updateMapConfig("showCountryFocusDropdown", mapConfig.showCountryFocusDropdown === false)}
                        disabled={localIsViewMode}
                      />
                    </div>

                    <FormSelect
                      label="Default Country Focus (Initial Load)"
                      value={mapConfig.defaultFocusCountry || ""}
                      onChange={(v) => updateMapConfig("defaultFocusCountry", (!v || v === "0") ? "" : String(v))}
                      options={[
                        { label: "Global View (No focus)", value: "" },
                        ...mapCountryOptions.filter((c) => c.value && c.value !== "0"),
                        ...(mapConfig.defaultFocusCountry && !mapCountryOptions.some((c) => c.value?.toLowerCase() === (mapConfig.defaultFocusCountry || "").toLowerCase())
                          ? [{ label: mapConfig.defaultFocusCountry, value: mapConfig.defaultFocusCountry }]
                          : [])
                      ]}
                      disabled={localIsViewMode}
                    />

                    <div className="flex items-center justify-between p-2 rounded-lg border border-slate-200/60 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-950/40">
                      <div>
                        <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">Enable Map Click Drilldown</span>
                        <p className="text-[10px] text-slate-400">Clicking country drills into states; state opens city report</p>
                      </div>
                      <Toggle
                        on={mapConfig.enableDrilldown !== false}
                        onToggle={() => updateMapConfig("enableDrilldown", mapConfig.enableDrilldown === false)}
                        disabled={localIsViewMode}
                      />
                    </div>
                  </div>
                </div>

                {/* Card 3: Labels, Badges & Summaries */}
                <div className="p-2 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900/60 space-y-2 shadow-xs">
                  <h5 className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5 border-b border-slate-100 dark:border-slate-800 pb-2">
                    <span className="w-2 h-2 rounded-full bg-cyan-500" />
                    Map Overlays, Badges & Tooltips
                  </h5>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between p-2 rounded-lg border border-slate-200/60 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-950/40">
                      <div>
                        <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">Show State / Territory Names</span>
                        <p className="text-[10px] text-slate-400">Display floating state titles above regions</p>
                      </div>
                      <Toggle
                        on={mapConfig.showStateNames !== false}
                        onToggle={() => updateMapConfig("showStateNames", mapConfig.showStateNames === false)}
                        disabled={localIsViewMode}
                      />
                    </div>

                    <div className="flex items-center justify-between p-2 rounded-lg border border-slate-200/60 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-950/40">
                      <div>
                        <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">Show Value / City Metric Badges</span>
                        <p className="text-[10px] text-slate-400">Display pill badges with city count / sales value</p>
                      </div>
                      <Toggle
                        on={mapConfig.showStateBadges !== false}
                        onToggle={() => updateMapConfig("showStateBadges", mapConfig.showStateBadges === false)}
                        disabled={localIsViewMode}
                      />
                    </div>

                    <div className="flex items-center justify-between p-2 rounded-lg border border-slate-200/60 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-950/40">
                      <div>
                        <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">Show Hover Tooltips</span>
                        <p className="text-[10px] text-slate-400">Hovering country or state shows detailed popup stats</p>
                      </div>
                      <Toggle
                        on={mapConfig.showTooltips !== false}
                        onToggle={() => updateMapConfig("showTooltips", mapConfig.showTooltips === false)}
                        disabled={localIsViewMode}
                      />
                    </div>

                    <div className="flex items-center justify-between p-2 rounded-lg border border-slate-200/60 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-950/40">
                      <div>
                        <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">Show Footer Summary Pills</span>
                        <p className="text-[10px] text-slate-400">Display ranking summary pills below the map</p>
                      </div>
                      <Toggle
                        on={mapConfig.showFooterSummary !== false}
                        onToggle={() => updateMapConfig("showFooterSummary", mapConfig.showFooterSummary === false)}
                        disabled={localIsViewMode}
                      />
                    </div>

                    {mapConfig.showFooterSummary !== false && (
                      <div className="pt-2">
                        <FormSelect
                          label="Summary Item Count"
                          value={String(mapConfig.summaryCount || 5)}
                          onChange={(v) => updateMapConfig("summaryCount", Number(v) || 5)}
                          options={[
                            { label: "Top 3 items", value: "3" },
                            { label: "Top 5 items", value: "5" },
                            { label: "Top 8 items", value: "8" },
                            { label: "Top 10 items", value: "10" },
                          ]}
                          disabled={localIsViewMode}
                        />
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Right Column (Live Chart Preview Card) */}
            <div className="lg:col-span-6 flex flex-col">
              <div className="bg-slate-50/60 dark:bg-slate-900/60 rounded-2xl border border-slate-200/90 dark:border-slate-800 p-2 flex flex-col justify-between h-full min-h-[460px] shadow-sm">
                {/* Live Preview Card Header */}
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                    <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">
                      {(() => {
                        const typeId = Number(form.componentTypeId);
                        const matched = componentTypes.find((c) => Number(c.value) === typeId);
                        return `Live ${matched?.label || "Widget"} Preview`;
                      })()}
                    </h3>
                  </div>
                  <span className="px-2.5 py-0.5 text-[11px] font-bold bg-emerald-100/80 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 rounded-full border border-emerald-200/60 dark:border-emerald-800/60">
                    Live Widget View
                  </span>
                </div>

                {/* Live Dashboard Widget Canvas Area */}
                <div className="flex-1 bg-white dark:bg-[#0b101b] rounded-xl border border-slate-200/80 dark:border-slate-800/80 p-3 shadow-sm flex flex-col justify-center min-h-[320px] overflow-hidden">
                  {previewLoading ? (
                    <div className="flex flex-col items-center justify-center py-16 text-primary gap-2">
                      <FontAwesomeIcon icon={faSpinner} spin className="text-2xl" />
                      <span className="text-xs font-medium text-slate-600 dark:text-slate-400">Fetching live query data...</span>
                    </div>
                  ) : (() => {
                    const typeId = Number(form.componentTypeId);
                    const chartTypeLower = (form.chartType || "").toLowerCase();
                    const titleLower = (form.componentTitle || "").toLowerCase();
                    const spLower = (form.resultStoreProcedure || "").toLowerCase();

                    const isMap = typeId === 16 || chartTypeLower.includes("map") || (typeId === 0 && (titleLower.includes("map") || spLower.includes("map")));
                    const isCalendar = typeId === 10 || chartTypeLower.includes("calendar") || chartTypeLower.includes("timeline") || (typeId === 0 && (titleLower.includes("calendar") || spLower.includes("calendar") || titleLower.includes("timeline") || spLower.includes("timeline")));

                    if (typeId === 11) {
                      return (
                        <GanttChartWidget
                          title={form.componentTitle || "Gantt Timeline Schedule"}
                          height={320}
                          componentId={form.dashboardComponentId}
                          controlName={form.resultStoreProcedure || "previewWidget"}
                          isExcel={form.isExcelExportEnabled}
                          isPdf={form.isPdfExportEnabled}
                        />
                      );
                    }
                    if (typeId === 12) {
                      return (
                        <KanbanBoardWidget
                          title={form.componentTitle || "Kanban Board"}
                          height={320}
                          componentId={form.dashboardComponentId}
                          controlName={form.resultStoreProcedure || "previewWidget"}
                          isExcel={form.isExcelExportEnabled}
                          isPdf={form.isPdfExportEnabled}
                        />
                      );
                    }
                    if (typeId === 14) {
                      return (
                        <TaskListWidget
                          title={form.componentTitle || "Task List"}
                          height={320}
                          componentId={form.dashboardComponentId}
                          controlName={form.resultStoreProcedure || "previewWidget"}
                          isExcel={form.isExcelExportEnabled}
                          isPdf={form.isPdfExportEnabled}
                        />
                      );
                    }
                    if (typeId === 17) {
                      return (
                        <EmbeddedReportWidget
                          title={form.componentTitle || "Embedded Report"}
                          height={320}
                          componentId={form.dashboardComponentId}
                          controlName={form.resultStoreProcedure || "previewWidget"}
                          isExcel={form.isExcelExportEnabled}
                          isPdf={form.isPdfExportEnabled}
                        />
                      );
                    }
                    if (typeId === 18) {
                      return (
                        <KpiGroupWidget
                          title={form.componentTitle || "KPI Group Widget"}
                          height={200}
                          componentId={form.dashboardComponentId}
                          controlName={form.resultStoreProcedure || "previewWidget"}
                          isExcel={form.isExcelExportEnabled}
                          isPdf={form.isPdfExportEnabled}
                        />
                      );
                    }
                    if (typeId === 19) {
                      return (
                        <ReportTemplateControlPreview
                          title={form.componentTitle || "Report Template"}
                          filters={filters}
                        />
                      );
                    }
                    if (typeId === 21) {
                      return (
                        <FilterControlPreview
                          title={form.componentTitle || "Dashboard"}
                          filters={filters}
                        />
                      );
                    }

                    const WidgetComp = typeId === 1
                      ? DashboardStatCard
                      : typeId === 2
                        ? RecentProspectsTable
                        : isMap
                          ? WorldMapWidget
                          : isCalendar
                            ? CallActivityTimeline
                            : typeId === 20
                              ? InfoDashboardProfileSidebar
                              : (typeId === 13 || typeId === 15)
                                ? GenericListWidget
                                : GenericChartWidget;

                    const resolvedChartType = (() => {
                      if (form.chartType) return form.chartType;
                      if (chartConfig.chartType) return chartConfig.chartType;
                      if (typeId === 9) return "gauge";
                      if (typeId === 8) return "funnel";
                      if (typeId === 7) return "doughnut";
                      if (typeId === 6) return "pie";
                      if (typeId === 5) return "area";
                      if (typeId === 4) return "line";
                      return "bar";
                    })();

                    return (
                      <div className="w-full">
                        <WidgetComp
                          title={form.componentTitle || "Live Widget Preview"}
                          controlName={form.resultStoreProcedure || "previewWidget"}
                          chartType={resolvedChartType}
                          componentTypeId={form.componentTypeId}
                          isFilterEnabled={form.isFilterEnabled}
                          isFullscreen={form.isFullscreenEnabled}
                          isExcel={form.isExcelExportEnabled}
                          isPdf={form.isPdfExportEnabled}
                          drilldownStoreProcedure={form.drilldownStoreProcedure || undefined}
                          componentId={form.dashboardComponentId}
                          formId={formId || 101}
                          componentFilters={filters}
                          chartConfig={isMap ? (mapConfig as any) : chartConfig}
                          mapConfig={mapConfig}
                          onCountriesLoaded={handleCountriesLoaded}
                          onCountryFocusChange={(country: string) => {
                            updateMapConfig("defaultFocusCountry", country);
                          }}
                          onChartTypeChange={(newType) => {
                            set("chartType", newType);
                            updateChartConfig("chartType", newType);
                          }}
                        />
                      </div>
                    );
                  })()}
                </div>

                {/* Action Footer */}
                <div className="flex items-center justify-end pt-3 border-t border-slate-200/80 dark:border-slate-800 mt-3">
                  <button
                    type="button"
                    onClick={handleFetchLivePreview}
                    disabled={previewLoading}
                    className="px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 rounded-xl shadow-sm transition-all flex items-center gap-2"
                  >
                    <FontAwesomeIcon icon={faRotate} className={previewLoading ? "animate-spin" : ""} />
                    <span>Fetch Live Preview</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── Filters Tab ── */}
        {activeTab === "Filters" && form.isFilterEnabled && (
          <div className="space-y-2.5 px-1">
            <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-50/70 dark:bg-slate-900/60 p-3 rounded-xl border border-slate-200/80 dark:border-slate-800">
              <p className="text-xs text-slate-600 dark:text-slate-400 font-medium">
                Bind existing master filters or create new custom filter controls for this component.
              </p>
              {!localIsViewMode && (
                <div className="flex items-center gap-2">
                  {/* Bind Master Filter Dropdown */}
                  <div className="w-72">
                    <FormSelect
                      value={selectedMasterFilterId}
                      onChange={(val) => {
                        setSelectedMasterFilterId(val);
                        if (val) bindMasterFilter(val);
                      }}
                      options={masterFilterOptions}
                      disabled={localIsViewMode}
                      showSearch={true}
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setEditingMasterFilter(null);
                      setIsFilterModalOpen(true);
                    }}
                    className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-primary hover:bg-primary/90 rounded-lg transition-all shadow-sm active:scale-95 whitespace-nowrap"
                  >
                    <FontAwesomeIcon icon={faPlus} className="text-[11px]" />
                    Add New Master Filter
                  </button>
                </div>
              )}
            </div>

            {filters.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-2xl bg-slate-50/50 dark:bg-slate-900/40">
                <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400 mb-2 text-lg">
                  🔍
                </div>
                <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">No filters bound to this component</p>
                {!localIsViewMode && (
                  <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-0.5">Select a master filter above to bind it or click "+ Add New Master Filter"</p>
                )}
              </div>
            ) : (
              <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-x-auto bg-white dark:bg-[#0f172a] shadow-sm">
                <table className="w-full text-left text-xs border-collapse min-w-[1100px]">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-slate-900/80 border-b border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 font-semibold uppercase text-[11px] tracking-wider">
                      <th className="py-2.5 px-3 w-10 text-center">#</th>
                      <th className="py-2.5 px-3 w-28 text-center">Display Order</th>
                      <th className="py-2.5 px-3 min-w-[150px]">Control Name</th>
                      <th className="py-2.5 px-3 min-w-[130px]">Control Type</th>
                      <th className="py-2.5 px-3 min-w-[160px]">Field Caption</th>
                      <th className="py-2.5 px-3 min-w-[140px]">Field Name</th>
                      <th className="py-2.5 px-3 min-w-[110px]">Data Type</th>
                      <th className="py-2.5 px-3 min-w-[150px]">Lookup Source</th>
                      <th className="py-2.5 px-3 min-w-[140px]">Lookup Code</th>
                      <th className="py-2.5 px-3 w-28 text-center">Is Mandatory</th>
                      {!localIsViewMode && <th className="py-2.5 px-3 min-w-[130px] text-center">Action</th>}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {filters.map((f, i) => (
                      <tr key={i} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition-colors">
                        <td className="py-2.5 px-3 text-center text-slate-400 font-medium">
                          {i + 1}
                        </td>
                        <td className="py-2 px-2 w-28">
                          <input
                            type="number"
                            value={String(f.displayOrder ?? i + 1)}
                            onChange={(e) => updateFilter(i, { displayOrder: e.target.value === "" ? i + 1 : Number(e.target.value) })}
                            disabled={localIsViewMode}
                            className="w-full px-2.5 py-1.5 text-xs font-semibold text-center rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                          />
                        </td>
                        <td className="py-2.5 px-3 font-semibold text-slate-800 dark:text-slate-200">
                          {f.controlName || (f.lookupSource === "LookupOptions" ? f.lookupCode : f.fieldName) || f.fieldCaption || "—"}
                        </td>
                        <td className="py-2.5 px-3">
                          <span className="px-2 py-0.5 text-[11px] font-semibold rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                            {f.controlType || "—"}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 font-medium text-slate-700 dark:text-slate-300">
                          {f.fieldCaption || "—"}
                        </td>
                        <td className="py-2.5 px-3 text-slate-600 dark:text-slate-400 font-mono text-[11px]">
                          {f.fieldName || "—"}
                        </td>
                        <td className="py-2.5 px-3 text-slate-600 dark:text-slate-400">
                          {f.dataType || "string"}
                        </td>
                        <td className="py-2.5 px-3 text-slate-500 dark:text-slate-400">
                          {f.lookupSource || "—"}
                        </td>
                        <td className="py-2.5 px-3 text-slate-600 dark:text-slate-400 font-mono text-[11px]">
                          {f.lookupCode || (f.lookupSource === "LookupOptions" ? f.fieldName : "—")}
                        </td>
                        <td className="py-2.5 px-3 text-center">
                          <div className="flex justify-center">
                            <FormCheckbox
                              checked={!!(f.isMandatory ?? f.IsMandatory)}
                              onChange={(val) => updateFilter(i, { isMandatory: val })}
                              disabled={localIsViewMode}
                            />
                          </div>
                        </td>
                        {!localIsViewMode && (
                          <td className="py-2.5 px-3 text-center">
                            <div className="flex items-center justify-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingMasterFilter(f);
                                  setIsFilterModalOpen(true);
                                }}
                                className="p-1.5 text-slate-500 dark:text-slate-400 hover:text-primary hover:bg-primary/10 rounded-lg transition-colors"
                                title="Edit Master Filter Definition"
                              >
                                <FontAwesomeIcon icon={faEdit} className="text-xs" />
                              </button>
                              <button
                                type="button"
                                onClick={() => moveFilter(i, "up")}
                                disabled={i === 0}
                                className="p-1.5 text-slate-400 dark:text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-20 rounded-lg transition-colors"
                                title="Move Up"
                              >
                                <FontAwesomeIcon icon={faChevronUp} className="text-[10px]" />
                              </button>
                              <button
                                type="button"
                                onClick={() => moveFilter(i, "down")}
                                disabled={i === filters.length - 1}
                                className="p-1.5 text-slate-400 dark:text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-20 rounded-lg transition-colors"
                                title="Move Down"
                              >
                                <FontAwesomeIcon icon={faChevronDown} className="text-[10px]" />
                              </button>
                              <button
                                type="button"
                                onClick={() => promptDeleteFilter(i)}
                                className="p-1.5 text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/40 rounded-lg transition-colors"
                                title="Delete Filter Row"
                              >
                                <FontAwesomeIcon icon={faTrash} className="text-xs" />
                              </button>
                            </div>
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* ── Mapping Tab ── */}
        {activeTab === "Mapping" && (
          <div className="space-y-2 px-1">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                  Target Dashboard Forms ({mappings.length})
                </span>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Bind this component widget to one or multiple dashboard pages with custom grid layouts.
                </p>
              </div>
              {!localIsViewMode && (
                <button
                  type="button"
                  onClick={addMapping}
                  className="px-3.5 py-1.5 text-xs font-semibold text-primary bg-primary/10 hover:bg-primary/20 rounded-lg transition-colors flex items-center gap-1.5 border border-primary/20 active:scale-95"
                >
                  <FontAwesomeIcon icon={faPlus} className="text-[10px]" />
                  Add Page Mapping Row
                </button>
              )}
            </div>

            {mappings.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-2xl bg-slate-50/50 dark:bg-slate-900/40">
                <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400 mb-2 text-lg">
                  📌
                </div>
                <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">No page mappings configured</p>
                {!localIsViewMode && (
                  <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-0.5">Click "Add Page Mapping Row" to bind this component to a dashboard page</p>
                )}
              </div>
            ) : (
              <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-x-auto bg-white dark:bg-[#0f172a] shadow-sm">
                <table className="w-full text-left text-xs border-collapse min-w-[850px]">
                  <thead>
                    <tr className="bg-slate-50/90 dark:bg-slate-900/80 border-b border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 font-semibold uppercase text-[10px] tracking-wider">
                      <th className="py-3 px-3 w-12 text-center">#</th>
                      <th className="py-3 px-3 min-w-[280px]">Target Form (Where Widget Binds) *</th>
                      <th className="py-3 px-3 w-32 text-center">Row Index</th>
                      <th className="py-3 px-3 w-32 text-center">Col Index</th>
                      <th className="py-3 px-3 w-32 text-center">Display Order</th>
                      <th className="py-3 px-3 w-32 text-center">Width (1-12)</th>
                      <th className="py-3 px-3 w-32 text-center">Height (px)</th>
                      {!localIsViewMode && <th className="py-3 px-3 w-16 text-center">Action</th>}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {mappings.map((m, i) => (
                      <tr key={i} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors">
                        <td className="py-3 px-3 text-center text-slate-400 font-semibold">
                          {i + 1}
                        </td>
                        <td className="py-2.5 px-3 min-w-[280px]">
                          <FormSelect
                            value={String(m.formId || 101)}
                            onChange={(v) => updateMapping(i, { formId: Number(v) || 101 })}
                            options={formOptions}
                            disabled={localIsViewMode}
                            showSearch={true}
                            error={errors[`mapping_formId_${i}`]}
                          />
                        </td>
                        <td className="py-2.5 px-3">
                          <input
                            type="number"
                            value={String(m.placementRowIndex ?? 0)}
                            onChange={(e) => updateMapping(i, { placementRowIndex: e.target.value === "" ? 0 : Number(e.target.value) })}
                            disabled={localIsViewMode}
                            className="w-full px-3 py-2 text-xs font-semibold text-center rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                          />
                        </td>
                        <td className="py-2.5 px-3">
                          <input
                            type="number"
                            value={String(m.placementColumnIndex ?? 0)}
                            onChange={(e) => updateMapping(i, { placementColumnIndex: e.target.value === "" ? 0 : Number(e.target.value) })}
                            disabled={localIsViewMode}
                            className="w-full px-3 py-2 text-xs font-semibold text-center rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                          />
                        </td>
                        <td className="py-2.5 px-3">
                          <input
                            type="number"
                            value={String(m.displayOrder ?? 1)}
                            onChange={(e) => updateMapping(i, { displayOrder: e.target.value === "" ? 1 : Number(e.target.value) })}
                            disabled={localIsViewMode}
                            className="w-full px-3 py-2 text-xs font-semibold text-center rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                          />
                        </td>
                        <td className="py-2.5 px-3">
                          <input
                            type="number"
                            value={String(m.width ?? 4)}
                            onChange={(e) => updateMapping(i, { width: e.target.value === "" ? 4 : Number(e.target.value) })}
                            disabled={localIsViewMode}
                            className="w-full px-3 py-2 text-xs font-semibold text-center rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                          />
                        </td>
                        <td className="py-2.5 px-3">
                          <input
                            type="number"
                            value={String(m.height ?? 250)}
                            onChange={(e) => updateMapping(i, { height: e.target.value === "" ? 250 : Number(e.target.value) })}
                            disabled={localIsViewMode}
                            className="w-full px-3 py-2 text-xs font-semibold text-center rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                          />
                        </td>
                        {!localIsViewMode && (
                          <td className="py-2.5 px-3 text-center">
                            <button
                              type="button"
                              onClick={() => promptDeleteMapping(i)}
                              className="p-1.5 text-rose-500 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg transition-colors"
                              title="Delete Row"
                            >
                              <FontAwesomeIcon icon={faTrash} className="text-xs" />
                            </button>
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>

      {deleteConfirm.isOpen && (
        <DeleteModal
          isOpen={deleteConfirm.isOpen}
          title={deleteConfirm.type === "filter" ? "Delete Filter Row" : "Delete Page Mapping Row"}
          message={`Are you sure you want to delete ${deleteConfirm.type === "filter" ? "filter row" : "page mapping row"}`}
          itemName={deleteConfirm.itemName}
          onClose={() => setDeleteConfirm({ isOpen: false, type: null, index: null, itemName: "" })}
          onConfirm={handleConfirmDeleteRow}
        />
      )}

      {toastMessage && (
        <Toast
          message={toastMessage.message}
          variant={toastMessage.variant}
          onClose={() => setToastMessage(null)}
        />
      )}

      <MasterFilterModal
        isOpen={isFilterModalOpen}
        onClose={() => setIsFilterModalOpen(false)}
        filterToEdit={editingMasterFilter}
        onSaveSuccess={(savedFilter) => {
          setMasterFilters((prev) => {
            const idx = prev.findIndex((p) => Number(p.dashboardComponentFilterId) === Number(savedFilter.dashboardComponentFilterId));
            if (idx >= 0) {
              const updated = [...prev];
              updated[idx] = savedFilter;
              return updated;
            }
            return [...prev, savedFilter];
          });
          setFilters((prev) => {
            const existingIdx = prev.findIndex((p) => Number(p.dashboardComponentFilterId) === Number(savedFilter.dashboardComponentFilterId));
            if (existingIdx >= 0) {
              const updated = [...prev];
              updated[existingIdx] = { ...updated[existingIdx], ...savedFilter };
              return updated;
            }
            return [
              ...prev,
              {
                ...savedFilter,
                displayOrder: prev.length + 1,
                isActive: true,
              },
            ];
          });
        }}
      />
    </div>
  );
}
