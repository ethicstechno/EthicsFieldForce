export interface DashboardComponent {
  dashboardComponentId: number;
  componentTitle: string;
  componentTypeId: number; // 1 = Stat, 2 = Chart, 3 = List/Table
  resultStoreProcedure: string | null;
  drilldownStoreProcedure?: string | null;
  resultApiUrl: string | null;
  chartSettingsJson?: string | null;
  refreshIntervalSecond: number | null;
  isFilterEnabled: boolean;
  isFullscreenEnabled: boolean;
  isExcelExportEnabled: boolean;
  isPdfExportEnabled: boolean;
  isActive: boolean;
  widgetKey: string; // Internal key to match widget config (e.g., "totalrevenuecard")
  chartType?: string | null;
  placementRowIndex?: number;
  placementColumnIndex?: number;
  displayOrder?: number;
  width?: number;
  height?: number;
}

export interface DashboardConfiguration {
  dashboardConfigurationId: number;
  formId: number;
  dashboardComponentId: number;
  placementRowIndex: number;
  placementColumnIndex: number;
  displayOrder: number;
  width: number; // grid col-span (1-12)
  height: number; // height (optional / min-height)
  isActive: boolean; // toggle show/hide
}

export interface DashboardComponentFilter {
  dashboardComponentFilterId: number;
  dashboardComponentId: number;
  controlName: string;
  controlType: string;
  fieldName?: string | null;
  fieldCaption?: string | null;
  dataType?: string | null;
  lookupSource?: string | null;
  lookupCode?: string | null;
  LookupCode?: string | null;
  defaultValue?: string | null;
  defaultQuery?: string | null;
  searchCriteria?: string | null;
  displayOrder: number;
  isMandatory?: boolean | null;
  IsMandatory?: boolean | null;
  isActive: boolean;
}

export interface ChartConfigSettings {
  chartType?: string;
  // 1. General & Layout
  maintainAspectRatio: boolean;
  aspectRatio: number;

  // 2. Legend
  showLegend: boolean;
  legendPosition: "top" | "bottom" | "left" | "right";
  legendAlign: "start" | "center" | "end";
  legendFontSize: number;
  legendShowValues: boolean;
  legendShowPercents: boolean;
  legendBoxStyle: "frame" | "clean" | "pill";

  // 3. Title & Subtitle
  showTitle: boolean;
  customTitle?: string;
  titlePosition: "top" | "bottom" | "left" | "right";
  showSubtitle: boolean;
  customSubtitle?: string;

  // 4. Tooltip
  enableTooltips: boolean;
  tooltipMode: "index" | "nearest" | "point" | "dataset";
  tooltipIntersect: boolean;

  // 5. Scales & Axes
  showGridLines: boolean;
  beginAtZero: boolean;
  xAxisTitle?: string;
  yAxisTitle?: string;
  isStacked: boolean;

  // 6. Colors & Styling (Appearance)
  colorTheme: "default" | "ocean" | "forest" | "sunset" | "monochrome";
  borderRadius: number;
  borderWidth: number;
  tension: number;
  cutoutPercentage: number;
  hoverDimming: boolean;
  rotation: number;
  sliceSpacing: number;
  barGapWidth: number;
  tilt?: number;
  depth?: number;
  overlap?: number;
  useDepth?: boolean;

  // 7. Data Labels & Animation
  showDataLabels: boolean;
  showValues: boolean;
  showLabels: boolean;
  dataLabelPosition: "inside" | "outside";
  labelFormat: "both" | "percentage" | "value";
  showLeaderLine: boolean;
  labelsOnSides?: boolean;
  showPieName?: boolean;
  swapSeriesGroups?: boolean;
  animationEnabled: boolean;
  animationSpeed: number;

  // 8. Gauge Chart Settings
  gaugeMin?: number;
  gaugeMax?: number;
  gaugeTarget?: number;
  gaugeValue?: number;
  gaugeLowThreshold?: number;
  gaugeMidThreshold?: number;
  gaugeRedColor?: string;
  gaugeYellowColor?: string;
  gaugeGreenColor?: string;
  gaugeNeedleColor?: string;
  gaugeTargetColor?: string;
  gaugeUnit?: string;
  showGaugeTarget?: boolean;
}

export const DEFAULT_CHART_CONFIG: ChartConfigSettings = {
  chartType: "",
  maintainAspectRatio: false,
  aspectRatio: 2,
  showLegend: true,
  legendPosition: "right",
  legendAlign: "center",
  legendFontSize: 11,
  legendShowValues: true,
  legendShowPercents: true,
  legendBoxStyle: "clean",
  showTitle: false,
  customTitle: "",
  titlePosition: "top",
  showSubtitle: false,
  customSubtitle: "",
  enableTooltips: true,
  tooltipMode: "nearest",
  tooltipIntersect: false,
  showGridLines: true,
  beginAtZero: true,
  xAxisTitle: "",
  yAxisTitle: "",
  isStacked: false,
  colorTheme: "default",
  borderRadius: 6,
  borderWidth: 1.5,
  tension: 0.3,
  cutoutPercentage: 0,
  hoverDimming: true,
  rotation: 0,
  sliceSpacing: 0,
  barGapWidth: 40,
  tilt: 30,
  depth: 30,
  overlap: 25,
  useDepth: false,
  showDataLabels: true,
  showValues: true,
  showLabels: true,
  dataLabelPosition: "inside",
  labelFormat: "both",
  showLeaderLine: true,
  labelsOnSides: true,
  showPieName: false,
  swapSeriesGroups: false,
  animationEnabled: true,
  animationSpeed: 800,
  gaugeMin: 0,
  gaugeMax: 100,
  gaugeTarget: 75,
  gaugeValue: undefined,
  gaugeLowThreshold: 50,
  gaugeMidThreshold: 75,
  gaugeRedColor: "#EA6365",
  gaugeYellowColor: "#F4B942",
  gaugeGreenColor: "#56AB91",
  gaugeNeedleColor: "#0F172A",
  gaugeTargetColor: "#EA580C",
  gaugeUnit: "%",
  showGaugeTarget: true,
};

export const COLOR_THEMES: Record<string, string[]> = {
  default: ["#10B981", "#8B5CF6", "#F59E0B", "#EF4444", "#3B82F6"],
  ocean: ["#3B82F6", "#6366F1", "#0EA5E9", "#06B6D4", "#2563EB"],
  forest: ["#10B981", "#059669", "#34D399", "#14B8A6", "#047857"],
  sunset: ["#F59E0B", "#EF4444", "#EC4899", "#8B5CF6", "#F97316"],
  monochrome: ["#475569", "#64748B", "#94A3B8", "#334155", "#1E293B"],
};

// ─── Geo Map Configuration Types & Defaults ─────────────────────────────────
export interface GeoMapConfigSettings {
  defaultViewMode?: "map" | "globe" | "list";
  show3DGlobeButton?: boolean;
  show2DMapButton?: boolean;
  showListViewButton?: boolean;
  showResetViewButton?: boolean;
  showCountryFocusDropdown?: boolean;
  defaultFocusCountry?: string;
  showLevelToggle?: boolean;
  showStateBadges?: boolean;
  showStateNames?: boolean;
  showTooltips?: boolean;
  showFooterSummary?: boolean;
  enableDrilldown?: boolean;
  mapTileLayer?: "street" | "dark" | "light" | "osm";
  summaryCount?: number;
}

export const DEFAULT_MAP_CONFIG: GeoMapConfigSettings = {
  defaultViewMode: "map",
  show3DGlobeButton: true,
  show2DMapButton: true,
  showListViewButton: true,
  showResetViewButton: true,
  showCountryFocusDropdown: true,
  defaultFocusCountry: "",
  showLevelToggle: true,
  showStateBadges: true,
  showStateNames: true,
  showTooltips: true,
  showFooterSummary: true,
  enableDrilldown: true,
  mapTileLayer: "street",
  summaryCount: 5,
};

