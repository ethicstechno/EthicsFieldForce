import { getDeviceName, getConfig } from "../../../common/utils/configLoader";
import { useState, useEffect, useMemo, useCallback } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faPen,
  faTrash,
  faPlus,
  faSpinner,
  faEdit,
  faUnlink,
} from "@fortawesome/free-solid-svg-icons";
import Modal from "../../../common/components/Modal";
import DeleteModal from "../../../common/components/table/DeleteModal";
import { useAlert } from "../../../common/components/AlertModal";
import AddDashboardComponent from "../../master/dashboard/pages/AddDashboardComponent";
import {
  dashboardComponentMasterList,
  dashboardComponentMasterGet,
  dashboardComponentMasterSave,
  type DashboardComponentItem,
  type DashboardComponentSavePayload,
} from "../../master/dashboard/services/DashboardComponentSettingService";
import { useAuth } from "../../../common/hooks/useAuth";
import {
  deleteDashboardComponent,
} from "../services/DashboardService";
import { normalizeChartType } from "./DynamicChart";
import {
  COMPONENT_TYPE_LABELS,
  getTypeIcon,
} from "../../master/dashboard/pages/DashboardComponentPage";
import type {
  DashboardConfiguration,
} from "../types/DashboardConfig.types";

const isChartComponent = (typeId?: number): boolean => {
  if (!typeId) return false;
  return typeId === 3 || (typeId >= 4 && typeId <= 9);
};

export const CHART_TYPE_OPTIONS = [
  { value: "bar", label: "Vertical Bar Chart" },
  { value: "horizontalbar", label: "Horizontal Bar Chart" },
  { value: "stackedbar", label: "Stacked Bar Chart" },
  { value: "horizontalstackedbar", label: "Horizontal Stacked Bar Chart" },
  { value: "stackedbargroups", label: "Stacked Bar (Groups)" },
  { value: "floatingbar", label: "Floating Bar Chart" },
  { value: "line", label: "Line Chart" },
  { value: "progressiveline", label: "Progressive Line Chart" },
  { value: "funnel", label: "Funnel Chart" },
  { value: "doughnut", label: "Doughnut Chart" },
  { value: "halfdoughnut", label: "Half Donut Chart" },
  { value: "pie", label: "Pie Chart" },
  { value: "radar", label: "Radar Chart" },
  { value: "polararea", label: "Polar Area Chart" },
  { value: "area", label: "Area Chart" },
  { value: "gauge", label: "Gauge Chart" },
];

export function resolveEffectiveChartType(comp: any, compIdOverride?: number): string | null {
  if (!comp || !isChartComponent(comp.componentTypeId)) {
    return null;
  }

  const compId = compIdOverride || comp.dashboardComponentId || comp.DashboardComponentId || comp.componentId || comp.ComponentId;

  // 1. Check localStorage cache first (holds user's latest interactive chart type selection/settings)
  if (compId) {
    try {
      const cached = localStorage.getItem(`ec_chart_config_${compId}`);
      if (cached) {
        const parsed = JSON.parse(cached);
        const ct = parsed?.chartType || parsed?.ChartType;
        if (ct && typeof ct === "string" && ct.trim()) {
          const norm = normalizeChartType(ct, "");
          if (norm) return norm;
        }
      }
    } catch { }
  }

  // 2. Parse from chartSettingsJson or resultApiUrl (persisted user widget settings)
  const rawSettings =
    comp.chartSettingsJson ||
    comp.ChartSettingsJson ||
    comp.resultApiUrl ||
    comp.ResultAPIURL;
  if (rawSettings && typeof rawSettings === "string" && (rawSettings.startsWith("{") || rawSettings.startsWith("["))) {
    try {
      const parsed = JSON.parse(rawSettings);
      if (parsed && typeof parsed === "object") {
        const jsonType = parsed.chartType || parsed.ChartType || parsed.type || parsed.Type;
        if (jsonType && typeof jsonType === "string" && jsonType.trim()) {
          const norm = normalizeChartType(jsonType, "");
          if (norm) return norm;
        }
      }
    } catch { }
  }

  // 3. Direct chartType from component object or DB (if explicitly configured and not default "bar")
  const rawChartType = comp.chartType || comp.ChartType;
  if (rawChartType && typeof rawChartType === "string" && rawChartType.trim()) {
    const norm = normalizeChartType(rawChartType, "");
    if (norm && norm !== "bar") return norm;
  }

  // 4. Intelligent detection from Stored Procedure name or Widget Title
  const sp = (comp.resultStoreProcedure || comp.ResultStoreProcedure || "").toLowerCase();
  const title = (comp.componentTitle || comp.ComponentTitle || "").toLowerCase();
  const key = `${sp} ${title}`;

  if (key.includes("polar")) return "polararea";
  if (key.includes("pie")) return "pie";
  if (key.includes("half") && (key.includes("doughnut") || key.includes("donut"))) return "halfdoughnut";
  if (key.includes("halfdoughnut") || key.includes("halfdonut")) return "halfdoughnut";
  if (key.includes("doughnut") || key.includes("donut")) return "doughnut";
  if (key.includes("gauge") || key.includes("speedometer")) return "gauge";
  if (key.includes("funnel")) return "funnel";
  if (key.includes("progressiveline") || key.includes("progressive")) return "progressiveline";
  if (key.includes("area")) return "area";
  if (key.includes("trend") || key.includes("line")) return "line";
  if (key.includes("horizontal")) return "horizontalbar";

  // 5. Map from legacy componentTypeId
  const typeId = Number(comp.componentTypeId ?? 0);
  const legacyTypeMap: Record<number, string> = {
    4: "line",
    5: "area",
    6: "pie",
    7: "doughnut",
    8: "funnel",
    9: "gauge",
  };
  if (legacyTypeMap[typeId]) {
    return legacyTypeMap[typeId];
  }

  // 6. Fallback to rawChartType if it was "bar"
  if (rawChartType && typeof rawChartType === "string" && rawChartType.trim()) {
    const norm = normalizeChartType(rawChartType, "");
    if (norm) return norm;
  }

  return "bar";
}

export function getChartTypeLabel(rawType?: string | null): string {
  if (!rawType) return "—";
  const norm = normalizeChartType(rawType, "");
  if (!norm) return "—";
  const matched = CHART_TYPE_OPTIONS.find(
    (opt) =>
      opt.value.toLowerCase() === norm.toLowerCase() ||
      opt.value.replace(/[^a-z0-9]/g, "") === norm.replace(/[^a-z0-9]/g, "")
  );
  if (matched) {
    return matched.label.replace(" Chart", "");
  }
  return norm.charAt(0).toUpperCase() + norm.slice(1);
}

interface DashboardSettingsViewProps {
  onClose: () => void;
  formId: number;
  onSave: () => void;
  currentConfigs: DashboardConfiguration[];
  dbComponents?: Record<number, any>;
}

export default function DashboardSettingsView({
  onClose,
  formId,
  onSave,
  currentConfigs,
  dbComponents = {},
}: DashboardSettingsViewProps) {
  const { user } = useAuth();
  const { showAlert } = useAlert();
  const [searchTerm, setSearchTerm] = useState("");

  // Add Master Component Mapping State
  const [isAddMasterModalOpen, setIsAddMasterModalOpen] = useState(false);
  const [masterComponents, setMasterComponents] = useState<DashboardComponentItem[]>([]);
  const [loadingMasterList, setLoadingMasterList] = useState(false);
  const [mappingSavingId, setMappingSavingId] = useState<number | null>(null);
  const [masterSearchTerm, setMasterSearchTerm] = useState("");

  // Full Master Edit Modal State
  const [isMasterEditOpen, setIsMasterEditOpen] = useState(false);
  const [masterEditingId, setMasterEditingId] = useState<number | null>(null);

  // Delete Confirmation Modal State
  const [deleteModalState, setDeleteModalState] = useState<{
    isOpen: boolean;
    config: DashboardConfiguration | null;
    title: string;
    loading: boolean;
  }>({
    isOpen: false,
    config: null,
    title: "",
    loading: false,
  });

  const fetchMasterComponents = useCallback(async () => {
    setLoadingMasterList(true);
    try {
      const res = await dashboardComponentMasterList(1, 1000, "", 0, user?.userMasterId);
      if (res && res.code === 200 && res.data?.data) {
        setMasterComponents(res.data.data);
      }
    } catch (err) {
      console.error("Failed to load master component list:", err);
    } finally {
      setLoadingMasterList(false);
    }
  }, [user?.userMasterId]);

  // Local state for configurations to ensure instant UI reactivity in modals
  const [localConfigs, setLocalConfigs] = useState<DashboardConfiguration[]>(currentConfigs);

  useEffect(() => {
    setLocalConfigs(currentConfigs);
  }, [currentConfigs]);

  const handleMapComponentToDashboard = async (comp: DashboardComponentItem) => {
    setMappingSavingId(comp.dashboardComponentId);
    try {
      let existingMappings: any[] = [];
      // Fetch complete mapping list by passing formId 0
      const getRes = await dashboardComponentMasterGet(comp.dashboardComponentId, 0);
      if (getRes && getRes.code === 200 && getRes.data) {
        const rawJson = getRes.data.mappingListJson || (getRes.data as any).MappingListJson;
        if (rawJson) {
          try {
            const parsed = typeof rawJson === "string" ? JSON.parse(rawJson) : rawJson;
            if (Array.isArray(parsed)) {
              existingMappings = parsed.map((m: any) => ({
                dashboardConfigurationId: m.DashboardConfigurationId ?? m.dashboardConfigurationId ?? 0,
                formId: Number(m.FormId ?? m.formId ?? 101),
                placementRowIndex: Number(m.PlacementRowIndex ?? m.placementRowIndex ?? 0),
                placementColumnIndex: Number(m.PlacementColumnIndex ?? m.placementColumnIndex ?? 0),
                displayOrder: Number(m.DisplayOrder ?? m.displayOrder ?? 1),
                width: Number(m.Width ?? m.width ?? 4),
                height: Number(m.Height ?? m.height ?? 250),
              }));
            }
          } catch (e) {
            console.error("[DashboardSettingsView] Error parsing existing mappings:", e);
          }
        }
      }
      if (!Array.isArray(existingMappings)) existingMappings = [];

      const exists = existingMappings.some((m: any) => Number(m.formId) === Number(formId));
      if (!exists) {
        existingMappings.push({
          dashboardConfigurationId: 0,
          formId: Number(formId),
          placementRowIndex: 0,
          placementColumnIndex: 0,
          displayOrder: localConfigs.length + 1,
          width: comp.componentTypeId === 1 || comp.componentTypeId === 18 ? 2 : 4,
          height: 250,
          isActive: true,
        });
      }

      const payload: DashboardComponentSavePayload = {
        dashboardComponentId: comp.dashboardComponentId,
        componentTitle: comp.componentTitle,
        componentTypeId: comp.componentTypeId,
        chartType: comp.chartType || null,
        resultStoreProcedure: comp.resultStoreProcedure || null,
        drilldownStoreProcedure: comp.drilldownStoreProcedure || null,
        resultApiUrl: comp.resultApiUrl || null,
        chartSettingsJson: comp.chartSettingsJson || null,
        refreshIntervalSecond: comp.refreshIntervalSecond || null,
        isFilterEnabled: !!comp.isFilterEnabled,
        isFullscreenEnabled: comp.isFullscreenEnabled !== undefined ? comp.isFullscreenEnabled : true,
        isExcelExportEnabled: comp.isExcelExportEnabled !== undefined ? comp.isExcelExportEnabled : true,
        isPdfExportEnabled: comp.isPdfExportEnabled !== undefined ? comp.isPdfExportEnabled : true,
        sourceFormId: Number(formId),
        placementRowIndex: 0,
        placementColumnIndex: 0,
        displayOrder: localConfigs.length + 1,
        width: comp.componentTypeId === 1 || comp.componentTypeId === 18 ? 2 : 4,
        height: 250,
        mappingJson: JSON.stringify(existingMappings),
        isActive: comp.isActive,
        isDeleted: false,
        clientId: user?.clientId || 1,
        entryUserMasterId: user?.userMasterId || 0,
        createdByUserMasterId: user?.userMasterId || 0,
        updatedByUserMasterId: user?.userMasterId || 0,
        createdDeviceId: getDeviceName(),
        createdAppVersion: getConfig().APP_VERSION,
        updatedDeviceId: getDeviceName(),
        updatedAppVersion: getConfig().APP_VERSION,
      };

      const saveRes = await dashboardComponentMasterSave(payload);
      if (saveRes && saveRes.code === 200) {
        setLocalConfigs((prev) => {
          if (prev.some((c) => Number(c.dashboardComponentId) === Number(comp.dashboardComponentId))) return prev;
          const updated = [
            ...prev,
            {
              dashboardConfigurationId: 0,
              dashboardComponentId: comp.dashboardComponentId,
              formId: formId,
              placementRowIndex: 0,
              placementColumnIndex: 0,
              displayOrder: prev.length + 1,
              width: comp.componentTypeId === 1 || comp.componentTypeId === 18 ? 2 : 4,
              height: 250,
              isActive: true,
            },
          ];
          return updated;
        });
        await fetchMasterComponents();
        onSave();
      } else {
        showAlert(saveRes?.message || "Failed to map component to dashboard.", {
          title: "Dashboard Settings",
          variant: "danger",
        });
      }
    } catch (err) {
      console.error("[DashboardSettingsView] Error mapping component:", err);
      showAlert("An error occurred while mapping component to this dashboard.", {
        title: "Dashboard Settings",
        variant: "danger",
      });
    } finally {
      setMappingSavingId(null);
    }
  };

  const handleUnmapComponentFromDashboard = async (comp: DashboardComponentItem) => {
    setMappingSavingId(comp.dashboardComponentId);
    try {
      const delPayload = {
        id: comp.dashboardComponentId,
        dashboardComponentId: comp.dashboardComponentId,
        userMasterId: user?.userMasterId || 0,
        formId: formId,
        deletedDeviceId: getDeviceName(),
      };
      const res = await deleteDashboardComponent(delPayload);

      // Also update master component mappingJson to remove this formId mapping from backend
      try {
        const getRes = await dashboardComponentMasterGet(comp.dashboardComponentId, 0);
        if (getRes && getRes.code === 200 && getRes.data) {
          const rawJson = getRes.data.mappingListJson || (getRes.data as any).MappingListJson;
          let existingMappings: any[] = [];
          if (rawJson) {
            try {
              const parsed = typeof rawJson === "string" ? JSON.parse(rawJson) : rawJson;
              if (Array.isArray(parsed)) {
                existingMappings = parsed
                  .map((m: any) => ({
                    dashboardConfigurationId: m.DashboardConfigurationId ?? m.dashboardConfigurationId ?? 0,
                    formId: Number(m.FormId ?? m.formId ?? 101),
                    placementRowIndex: Number(m.PlacementRowIndex ?? m.placementRowIndex ?? 0),
                    placementColumnIndex: Number(m.PlacementColumnIndex ?? m.placementColumnIndex ?? 0),
                    displayOrder: Number(m.DisplayOrder ?? m.displayOrder ?? 1),
                    width: Number(m.Width ?? m.width ?? 4),
                    height: Number(m.Height ?? m.height ?? 250),
                  }))
                  .filter((m: any) => Number(m.formId) !== Number(formId));
              }
            } catch (e) {
              console.error("[DashboardSettingsView] Error parsing mappingJson during unmap:", e);
            }
          }

          const savePayload: DashboardComponentSavePayload = {
            dashboardComponentId: comp.dashboardComponentId,
            componentTitle: comp.componentTitle,
            componentTypeId: comp.componentTypeId,
            chartType: comp.chartType || null,
            resultStoreProcedure: comp.resultStoreProcedure || null,
            drilldownStoreProcedure: comp.drilldownStoreProcedure || null,
            resultApiUrl: comp.resultApiUrl || null,
            chartSettingsJson: comp.chartSettingsJson || null,
            refreshIntervalSecond: comp.refreshIntervalSecond || null,
            isFilterEnabled: !!comp.isFilterEnabled,
            isFullscreenEnabled: comp.isFullscreenEnabled !== undefined ? comp.isFullscreenEnabled : true,
            isExcelExportEnabled: comp.isExcelExportEnabled !== undefined ? comp.isExcelExportEnabled : true,
            isPdfExportEnabled: comp.isPdfExportEnabled !== undefined ? comp.isPdfExportEnabled : true,
            sourceFormId: Number(formId),
            placementRowIndex: 0,
            placementColumnIndex: 0,
            displayOrder: localConfigs.length,
            width: comp.componentTypeId === 1 || comp.componentTypeId === 18 ? 2 : 4,
            height: 250,
            mappingJson: JSON.stringify(existingMappings),
            isActive: comp.isActive,
            isDeleted: false,
            clientId: user?.clientId || 1,
            entryUserMasterId: user?.userMasterId || 0,
            createdByUserMasterId: user?.userMasterId || 0,
            updatedByUserMasterId: user?.userMasterId || 0,
            createdDeviceId: getDeviceName(),
            createdAppVersion: getConfig().APP_VERSION,
            updatedDeviceId: getDeviceName(),
            updatedAppVersion: getConfig().APP_VERSION,
          };
          await dashboardComponentMasterSave(savePayload);
        }
      } catch (masterErr) {
        console.error("[DashboardSettingsView] Error updating master mappingJson during unmap:", masterErr);
      }

      if (res && res.code === 200) {
        setLocalConfigs((prev) => {
          const updated = prev.filter((c) => Number(c.dashboardComponentId) !== Number(comp.dashboardComponentId));
          return updated;
        });
        const localKey = `dashboard_config_${formId}`;
        const localStored = localStorage.getItem(localKey);
        if (localStored) {
          try {
            const localStoredConfigs = JSON.parse(localStored) as DashboardConfiguration[];
            const updated = localStoredConfigs.filter(
              (l) => Number(l.dashboardComponentId) !== Number(comp.dashboardComponentId)
            );
            localStorage.setItem(localKey, JSON.stringify(updated));
          } catch (e) {
            console.error("[DashboardSettingsView] Failed to update local storage configurations during unmap:", e);
          }
        }
        await fetchMasterComponents();
        onSave();
      } else {
        showAlert(res?.message || "Failed to unmap component from dashboard.", {
          title: "Dashboard Settings",
          variant: "danger",
        });
      }
    } catch (err) {
      console.error("[DashboardSettingsView] Error unmapping component:", err);
      showAlert("An error occurred while unmapping component from this dashboard.", {
        title: "Dashboard Settings",
        variant: "danger",
      });
    } finally {
      setMappingSavingId(null);
    }
  };

  // Map components exclusively from dbComponents
  const allComponents = useMemo(() => {
    const list: any[] = [];
    Object.keys(dbComponents).forEach((key) => {
      const compId = Number(key);
      const dbComp = dbComponents[compId];
      const dbTitle = dbComp.componentTitle || dbComp.ComponentTitle || "";
      const dbTypeId = dbComp.componentTypeId || dbComp.ComponentTypeId || 1;
      const derivedKey = dbTypeId === 1
        ? (dbTitle.toLowerCase().replace(/[^a-z0-9]/g, "") + (dbTitle.toLowerCase().endsWith("card") ? "" : "card"))
        : dbTitle.toLowerCase().replace(/[^a-z0-9]/g, "");

      list.push({
        dashboardComponentId: compId,
        componentTitle: dbTitle,
        componentTypeId: dbTypeId,
        resultStoreProcedure: dbComp.resultStoreProcedure !== undefined ? dbComp.resultStoreProcedure : (dbComp.ResultStoreProcedure !== undefined ? dbComp.ResultStoreProcedure : null),
        resultApiUrl: dbComp.resultApiUrl || dbComp.ResultAPIURL || null,
        chartSettingsJson: dbComp.chartSettingsJson || dbComp.ChartSettingsJson || null,
        refreshIntervalSecond: dbComp.refreshIntervalSecond !== undefined ? dbComp.refreshIntervalSecond : (dbComp.RefreshIntervalSecond !== undefined ? dbComp.RefreshIntervalSecond : null),
        isFilterEnabled: dbComp.isFilterEnabled !== undefined ? dbComp.isFilterEnabled : (dbComp.IsFilterEnabled !== undefined ? dbComp.IsFilterEnabled : true),
        isFullscreenEnabled: dbComp.isFullscreenEnabled !== undefined ? dbComp.isFullscreenEnabled : (dbComp.IsFullscreenEnabled !== undefined ? dbComp.IsFullscreenEnabled : true),
        isExcelExportEnabled: dbComp.isExcelExportEnabled !== undefined ? dbComp.isExcelExportEnabled : (dbComp.IsExcelExportEnabled !== undefined ? dbComp.IsExcelExportEnabled : true),
        isPdfExportEnabled: dbComp.isPdfExportEnabled !== undefined ? dbComp.isPdfExportEnabled : (dbComp.IsPdfExportEnabled !== undefined ? dbComp.IsPdfExportEnabled : true),
        isActive: dbComp.isActive !== undefined ? dbComp.isActive : (dbComp.IsActive !== undefined ? dbComp.IsActive : true),
        widgetKey: dbComp.widgetKey || dbComp.WidgetKey || derivedKey,
        chartType: resolveEffectiveChartType(dbComp, compId) || dbComp.chartType || dbComp.ChartType || null,
      });
    });

    return list;
  }, [dbComponents]);

  const resolveComponent = useCallback(
    (config: DashboardConfiguration) => {
      const comp = allComponents.find(
        (c) => c.dashboardComponentId === config.dashboardComponentId
      );
      if (comp) return comp;
      const master = masterComponents.find(
        (m) => m.dashboardComponentId === config.dashboardComponentId
      );
      return master || null;
    },
    [allComponents, masterComponents]
  );

  const sortedConfigs = useMemo(() => {
    return [...localConfigs].sort((a, b) => {
      const rowA = Number(a.placementRowIndex ?? 0);
      const rowB = Number(b.placementRowIndex ?? 0);
      if (rowA !== rowB) return rowA - rowB;
      return a.displayOrder - b.displayOrder;
    });
  }, [localConfigs]);

  const filteredConfigs = useMemo(() => {
    return sortedConfigs.filter((config) => {
      const comp = resolveComponent(config);
      if (!comp) return false;

      const title = comp.componentTitle.toLowerCase();
      const sp = (comp.resultStoreProcedure || "").toLowerCase();
      const term = searchTerm.toLowerCase();

      return title.includes(term) || sp.includes(term);
    });
  }, [sortedConfigs, resolveComponent, searchTerm]);

  const handleEditClick = (config: DashboardConfiguration) => {
    setMasterEditingId(config.dashboardComponentId);
    setIsMasterEditOpen(true);
  };

  const handleDeleteClick = (config: DashboardConfiguration) => {
    const comp = resolveComponent(config);
    if (!comp) return;
    setDeleteModalState({
      isOpen: true,
      config,
      title: comp.componentTitle,
      loading: false,
    });
  };

  const confirmDeleteWidget = async () => {
    if (!deleteModalState.config) return;
    const config = deleteModalState.config;
    setDeleteModalState((prev) => ({ ...prev, loading: true }));

    try {
      const payload = {
        dashboardComponentId: config.dashboardComponentId,
        userMasterId: user?.userMasterId || 0,
        formId: formId,
        deletedDeviceId: getDeviceName(),
      };
      const res = await deleteDashboardComponent(payload);

      // Remove formId mapping from master component mappingJson
      const comp = resolveComponent(config);
      if (comp) {
        try {
          const getRes = await dashboardComponentMasterGet(config.dashboardComponentId, 0);
          if (getRes && getRes.code === 200 && getRes.data) {
            const rawJson = getRes.data.mappingListJson || (getRes.data as any).MappingListJson;
            let existingMappings: any[] = [];
            if (rawJson) {
              try {
                const parsed = typeof rawJson === "string" ? JSON.parse(rawJson) : rawJson;
                if (Array.isArray(parsed)) {
                  existingMappings = parsed
                    .map((m: any) => ({
                      dashboardConfigurationId: m.DashboardConfigurationId ?? m.dashboardConfigurationId ?? 0,
                      formId: Number(m.FormId ?? m.formId ?? 101),
                      placementRowIndex: Number(m.PlacementRowIndex ?? m.placementRowIndex ?? 0),
                      placementColumnIndex: Number(m.PlacementColumnIndex ?? m.placementColumnIndex ?? 0),
                      displayOrder: Number(m.DisplayOrder ?? m.displayOrder ?? 1),
                      width: Number(m.Width ?? m.width ?? 4),
                      height: Number(m.Height ?? m.height ?? 250),
                    }))
                    .filter((m: any) => Number(m.formId) !== Number(formId));
                }
              } catch (e) {
                console.error("Error parsing mappingJson during delete unmap:", e);
              }
            }

            const savePayload: DashboardComponentSavePayload = {
              dashboardComponentId: comp.dashboardComponentId,
              componentTitle: comp.componentTitle,
              componentTypeId: comp.componentTypeId,
              chartType: comp.chartType || null,
              resultStoreProcedure: comp.resultStoreProcedure || null,
              drilldownStoreProcedure: comp.drilldownStoreProcedure || null,
              resultApiUrl: comp.resultApiUrl || null,
              chartSettingsJson: comp.chartSettingsJson || null,
              refreshIntervalSecond: comp.refreshIntervalSecond || null,
              isFilterEnabled: !!comp.isFilterEnabled,
              isFullscreenEnabled: comp.isFullscreenEnabled !== undefined ? comp.isFullscreenEnabled : true,
              isExcelExportEnabled: comp.isExcelExportEnabled !== undefined ? comp.isExcelExportEnabled : true,
              isPdfExportEnabled: comp.isPdfExportEnabled !== undefined ? comp.isPdfExportEnabled : true,
              sourceFormId: Number(formId),
              placementRowIndex: 0,
              placementColumnIndex: 0,
              displayOrder: localConfigs.length,
              width: comp.componentTypeId === 1 || comp.componentTypeId === 18 ? 2 : 4,
              height: 250,
              mappingJson: JSON.stringify(existingMappings),
              isActive: comp.isActive,
              isDeleted: false,
              clientId: user?.clientId || 1,
              entryUserMasterId: user?.userMasterId || 0,
              createdByUserMasterId: user?.userMasterId || 0,
              updatedByUserMasterId: user?.userMasterId || 0,
              createdDeviceId: getDeviceName(),
              createdAppVersion: getConfig().APP_VERSION,
              updatedDeviceId: getDeviceName(),
              updatedAppVersion: getConfig().APP_VERSION,
            };
            await dashboardComponentMasterSave(savePayload);
          }
        } catch (masterErr) {
          console.error("Error updating master mappingJson during delete unmap:", masterErr);
        }
      }

      if (res && res.code === 200) {
        setLocalConfigs((prev) =>
          prev.filter((l) => Number(l.dashboardComponentId) !== Number(config.dashboardComponentId))
        );
        const localKey = `dashboard_config_${formId}`;
        const localStored = localStorage.getItem(localKey);
        if (localStored) {
          try {
            const localStoredConfigs = JSON.parse(localStored) as DashboardConfiguration[];
            const updated = localStoredConfigs.filter(
              (l) => Number(l.dashboardComponentId) !== Number(config.dashboardComponentId)
            );
            localStorage.setItem(localKey, JSON.stringify(updated));
          } catch (e) {
            console.error("Failed to update local storage configurations during delete", e);
          }
        }
        await fetchMasterComponents();
        onSave();
        setDeleteModalState({ isOpen: false, config: null, title: "", loading: false });
      } else {
        showAlert(res?.message || "Failed to unmap component from database.", {
          title: "Dashboard Settings",
          variant: "danger",
        });
      }
    } catch (err) {
      console.error(err);
      showAlert("An error occurred while trying to unmap the component.", {
        title: "Dashboard Settings",
        variant: "danger",
      });
    } finally {
      setDeleteModalState((prev) => ({ ...prev, loading: false }));
    }
  };

  if (isMasterEditOpen) {
    return (
      <div className="bg-white dark:bg-[#0f172a] rounded-[24px] border border-gray-100 dark:border-slate-800 p-2 sm:p-3 shadow-sm space-y-6 animate-fade-in w-full">
        <AddDashboardComponent
          isOpen={isMasterEditOpen}
          onClose={() => {
            setIsMasterEditOpen(false);
            setMasterEditingId(null);
          }}
          editingId={masterEditingId}
          onSaveSuccess={() => {
            setIsMasterEditOpen(false);
            setMasterEditingId(null);
            fetchMasterComponents();
            onSave();
          }}
          onSaveError={(msg) => console.error("Master edit save error:", msg)}
          formId={formId}
          canUpdate={true}
        />
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-[#0f172a] rounded-[24px] border border-gray-100 dark:border-slate-800 p-2 shadow-sm space-y-6 animate-fade-in w-full">
      <div className="space-y-2">
        <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
          <p className="text-xs text-gray-400 dark:text-slate-400">
            Manage database settings, Stored Procedure queries, chart types, and display ordering.
          </p>
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              onClick={() => {
                setMasterEditingId(null);
                setIsMasterEditOpen(true);
              }}
              className="px-3.5 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 shadow-sm transition-all flex items-center gap-1.5 shrink-0 active:scale-95"
              title="Create a brand new Master Component definition"
            >
              <FontAwesomeIcon icon={faPlus} className="text-[10px]" />
              <span>Create Component</span>
            </button>
            <button
              onClick={() => {
                setIsAddMasterModalOpen(true);
                fetchMasterComponents();
              }}
              className="px-3.5 py-2 rounded-xl bg-primary text-white text-xs font-semibold hover:bg-primary/95 shadow-sm transition-all flex items-center gap-1.5 shrink-0 active:scale-95"
            >
              <FontAwesomeIcon icon={faPlus} className="text-[10px]" />
              <span>Map Existing Widget</span>
            </button>
            <div className="relative w-full sm:w-64">
              <input
                type="text"
                placeholder="Search by widget title or SP..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full text-xs px-3.5 py-2 rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 focus:bg-white dark:focus:bg-slate-900 outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all placeholder:text-gray-400 dark:placeholder:text-slate-500"
              />
            </div>
          </div>
        </div>

        <div className="overflow-x-auto border border-gray-100 dark:border-slate-800 rounded-2xl bg-white dark:bg-slate-900 shadow-sm max-h-[450px]">
          <table className="min-w-full divide-y divide-gray-100 dark:divide-slate-800 text-left">
            <thead className="bg-gray-100 dark:bg-slate-800/90 sticky top-0 z-10">
              <tr>
                <th className="px-4 py-3 text-[11px] font-bold text-gray-600 dark:text-slate-300 tracking-wider">
                  Widget Title
                </th>
                <th className="px-4 py-3 text-[11px] font-bold text-gray-600 dark:text-slate-300 tracking-wider">
                  Type
                </th>
                <th className="px-4 py-3 text-[11px] font-bold text-gray-600 dark:text-slate-300 tracking-wider">
                  Stored Procedure / API URL
                </th>
                <th className="px-4 py-3 text-[11px] font-bold text-gray-600 dark:text-slate-300 tracking-wider">
                  Chart Type
                </th>
                <th className="px-4 py-3 text-[11px] font-bold text-gray-600 dark:text-slate-300 tracking-wider text-center">
                  Row
                </th>
                <th className="px-4 py-3 text-[11px] font-bold text-gray-600 dark:text-slate-300 tracking-wider text-center">
                  Order
                </th>
                <th className="px-4 py-3 text-[11px] font-bold text-gray-600 dark:text-slate-300 tracking-wider text-center">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-slate-800 bg-white dark:bg-slate-900">
              {filteredConfigs.map((config) => {
                const comp = resolveComponent(config);
                if (!comp) return null;

                return (
                  <tr
                    key={config.dashboardConfigurationId}
                    className="hover:bg-gray-50/80 dark:hover:bg-slate-800/60 transition-colors"
                  >
                    <td className="px-4 py-3 text-[13px] font-semibold text-gray-800 dark:text-slate-100">
                      <div className="flex items-center gap-2">
                        <span>{comp.componentTitle}</span>
                        <button
                          type="button"
                          onClick={() => {
                            setMasterEditingId(config.dashboardComponentId);
                            setIsMasterEditOpen(true);
                          }}
                          className="p-1 text-slate-400 hover:text-primary hover:bg-primary/10 dark:text-slate-500 dark:hover:text-primary dark:hover:bg-slate-800 rounded transition-colors"
                          title="Edit Master Component Definition, SP & Filters"
                        >
                          <FontAwesomeIcon icon={faEdit} className="text-[11px]" />
                        </button>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-[12px] text-gray-500 dark:text-slate-400">
                      {(() => {
                        const isChart = isChartComponent(comp.componentTypeId);
                        const effectiveChartType = isChart ? (resolveEffectiveChartType(comp, config.dashboardComponentId) || comp.chartType) : null;
                        const typeInfo = COMPONENT_TYPE_LABELS[comp.componentTypeId] ?? {
                          label: `Type ${comp.componentTypeId}`,
                          color: "bg-slate-100 text-slate-700 border-slate-200/80 dark:bg-slate-800/90 dark:text-slate-300 dark:border-slate-700",
                        };
                        const displayLabel = isChart
                          ? "Chart"
                          : typeInfo.label;

                        const badgeStyle = isChart
                          ? "bg-indigo-50 text-indigo-700 border-indigo-200/80 dark:bg-indigo-950/70 dark:text-indigo-300 dark:border-indigo-700/60"
                          : typeInfo.color;

                        return (
                          <span
                            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border shadow-2xs transition-colors ${badgeStyle}`}
                          >
                            {getTypeIcon(comp.componentTypeId, effectiveChartType || comp.chartType)}
                            {displayLabel}
                          </span>
                        );
                      })()}
                    </td>
                    <td className="px-4 py-3 text-[12px] font-mono text-gray-600 dark:text-slate-300 max-w-[200px] truncate">
                      {comp.resultStoreProcedure || comp.resultApiUrl || "—"}
                    </td>
                    <td className="px-4 py-3 text-[12px] text-gray-500 dark:text-slate-400 font-medium">
                      {(() => {
                        if (!isChartComponent(comp.componentTypeId)) return "—";
                        const effectiveChartType = resolveEffectiveChartType(comp, config.dashboardComponentId) || comp.chartType;
                        return getChartTypeLabel(effectiveChartType);
                      })()}
                    </td>
                    <td className="px-4 py-3 text-[13px] font-bold text-gray-700 dark:text-slate-200 text-center">
                      {config.placementRowIndex ?? 0}
                    </td>
                    <td className="px-4 py-3 text-[13px] font-bold text-gray-700 dark:text-slate-200 text-center">
                      {config.displayOrder}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          onClick={() => handleEditClick(config)}
                          className="w-7 h-7 rounded-lg text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 flex items-center justify-center transition-colors"
                          title="Edit Widget Settings"
                        >
                          <FontAwesomeIcon icon={faPen} className="text-[11px]" />
                        </button>
                        <button
                          onClick={() => handleDeleteClick(config)}
                          className="w-7 h-7 rounded-lg text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 flex items-center justify-center transition-colors"
                          title="Delete Widget"
                        >
                          <FontAwesomeIcon icon={faTrash} className="text-[11px]" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}

              {filteredConfigs.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-gray-400 dark:text-slate-500">
                    <span className="text-xl mb-1 block">🔍</span>
                    <p className="text-[12px] font-semibold">No widgets found</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="flex justify-end pt-4 border-t border-gray-100 dark:border-slate-800">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl border border-gray-200 dark:border-slate-700 text-sm font-semibold text-gray-600 dark:text-slate-300 bg-white dark:bg-slate-800 hover:bg-gray-50 dark:hover:bg-slate-700 transition-all active:scale-[0.98]"
          >
            Back to Dashboard
          </button>
        </div>
      </div>

      {/* Modal for mapping unmapped Master Widgets directly to this Dashboard */}
      {isAddMasterModalOpen && (
        <Modal
          isOpen={isAddMasterModalOpen}
          onClose={() => setIsAddMasterModalOpen(false)}
          title="Map Existing Component to Dashboard"
          size="lg"
          footer={
            <div className="flex justify-between items-center w-full">
              <button
                type="button"
                onClick={() => {
                  setIsAddMasterModalOpen(false);
                  setMasterEditingId(null);
                  setIsMasterEditOpen(true);
                }}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-sm transition-all flex items-center gap-1.5"
              >
                <FontAwesomeIcon icon={faPlus} className="text-[10px]" />
                <span>Create New Component</span>
              </button>
              <button
                onClick={() => setIsAddMasterModalOpen(false)}
                className="px-4 py-2 rounded-xl border border-gray-200 dark:border-slate-700 text-xs font-semibold text-gray-600 dark:text-slate-300 bg-white dark:bg-slate-800 hover:bg-gray-50 dark:hover:bg-slate-700 transition-all"
              >
                Close
              </button>
            </div>
          }
        >
          <div className="space-y-2">
            <p className="text-xs text-gray-500 dark:text-slate-400">
              Select any component from the master list to map it directly to Form {formId}.
            </p>

            <div className="relative w-full">
              <input
                type="text"
                placeholder="Search master components..."
                value={masterSearchTerm}
                onChange={(e) => setMasterSearchTerm(e.target.value)}
                className="w-full text-xs px-3.5 py-2 rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 placeholder:text-gray-400 dark:placeholder:text-slate-500 focus:bg-white dark:focus:bg-slate-900 outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
              />
            </div>

            {loadingMasterList ? (
              <div className="py-12 flex flex-col items-center justify-center text-primary gap-2">
                <FontAwesomeIcon icon={faSpinner} spin className="text-xl" />
                <span className="text-xs text-gray-500 dark:text-slate-400 font-medium">Loading master component list...</span>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[380px] overflow-y-auto pr-1">
                {masterComponents
                  .filter((m) => {
                    const term = masterSearchTerm.toLowerCase();
                    const title = m.componentTitle.toLowerCase();
                    const sp = (m.resultStoreProcedure || "").toLowerCase();
                    return title.includes(term) || sp.includes(term);
                  })
                  .map((m) => {
                    const isAlreadyMapped = localConfigs.some(
                      (cfg) => Number(cfg.dashboardComponentId) === Number(m.dashboardComponentId)
                    );
                    const isSaving = Number(mappingSavingId) === Number(m.dashboardComponentId);

                    return (
                      <div
                        key={m.dashboardComponentId}
                        className={`flex items-center justify-between p-3.5 rounded-2xl border transition-all ${isAlreadyMapped
                          ? "bg-gray-50/90 dark:bg-slate-800/90 border-gray-200 dark:border-slate-700/80 shadow-2xs"
                          : "bg-white dark:bg-slate-800/40 border-gray-100 dark:border-slate-700/60 hover:border-primary/40 dark:hover:border-primary/50 hover:shadow-sm"
                          }`}
                      >
                        <div className="min-w-0 pr-2">
                          <div className="flex items-center gap-2">
                            <h4 className="text-xs font-semibold text-gray-800 dark:text-slate-100 truncate">
                              {m.componentTitle}
                            </h4>
                          </div>
                          {m.resultStoreProcedure && (
                            <p className="text-[10px] font-mono text-slate-500 dark:text-slate-400 truncate mt-0.5">
                              SP: {m.resultStoreProcedure}
                            </p>
                          )}
                        </div>

                        {isAlreadyMapped ? (
                          <button
                            type="button"
                            disabled={isSaving}
                            onClick={() => handleUnmapComponentFromDashboard(m)}
                            className="px-3 py-1.5 rounded-xl text-xs font-semibold text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/60 hover:bg-red-100 dark:hover:bg-red-900/40 border border-red-200 dark:border-red-800/60 shadow-xs transition-all flex items-center gap-1.5 flex-shrink-0 disabled:opacity-50"
                            title="Unmap component from dashboard"
                          >
                            {isSaving ? (
                              <FontAwesomeIcon icon={faSpinner} spin className="text-[10px]" />
                            ) : (
                              <FontAwesomeIcon icon={faUnlink} className="text-[10px]" />
                            )}
                            <span>Unmap</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            disabled={isSaving}
                            onClick={() => handleMapComponentToDashboard(m)}
                            className="px-3 py-1.5 rounded-xl text-xs font-semibold text-white bg-primary hover:bg-primary/95 shadow-sm transition-all flex items-center gap-1.5 flex-shrink-0 disabled:opacity-50"
                          >
                            {isSaving ? (
                              <FontAwesomeIcon icon={faSpinner} spin className="text-[10px]" />
                            ) : (
                              <FontAwesomeIcon icon={faPlus} className="text-[10px]" />
                            )}
                            <span>Map Widget</span>
                          </button>
                        )}
                      </div>
                    );
                  })}
              </div>
            )}
          </div>
        </Modal>
      )}

      {/* Delete / Unmap Confirmation Modal */}
      <DeleteModal
        isOpen={deleteModalState.isOpen}
        title="Unmap Widget"
        message="Are you sure you want to unmap the widget"
        itemName={deleteModalState.title ? `"${deleteModalState.title}" from this dashboard?` : undefined}
        confirmText="Unmap"
        loading={deleteModalState.loading}
        onClose={() => setDeleteModalState({ isOpen: false, config: null, title: "", loading: false })}
        onConfirm={confirmDeleteWidget}
      />
    </div>
  );
}
