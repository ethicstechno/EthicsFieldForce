import { useState, useEffect, useMemo } from "react";
import Modal from "../../../common/components/Modal";
import {
  dashboardConfigService
} from "../services/dashboardConfigService";
import type { DashboardConfiguration } from "../types/DashboardConfig.types";

interface CustomizeWidgetsModalProps {
  isOpen: boolean;
  onClose: () => void;
  formId: number;
  onSave: () => void;
  currentConfigs: DashboardConfiguration[];
  dbComponents?: Record<number, any>;
}

export default function CustomizeWidgetsModal({
  isOpen,
  onClose,
  formId,
  onSave,
  currentConfigs,
  dbComponents = {},
}: CustomizeWidgetsModalProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState<"all" | "stat" | "chart" | "list">("all");

  // Local state for configurations while editing
  const [tempConfigs, setTempConfigs] = useState<DashboardConfiguration[]>([]);

  // Load configuration on open
  useEffect(() => {
    if (isOpen) {
      setTempConfigs(currentConfigs);
    }
  }, [isOpen, currentConfigs]);

  // Handle individual component toggle
  const handleToggle = (componentId: number) => {
    setTempConfigs(prev =>
      prev.map(cfg => {
        if (cfg.dashboardComponentId === componentId) {
          return { ...cfg, isActive: !cfg.isActive };
        }
        return cfg;
      })
    );
  };

  // Select all or Deselect all
  const handleSelectAll = (select: boolean) => {
    setTempConfigs(prev =>
      prev.map(cfg => ({ ...cfg, isActive: select }))
    );
  };

  // Save changes
  const handleSave = () => {
    dashboardConfigService.saveDashboardConfigurations(formId, tempConfigs);
    onSave();
    onClose();
  };

  // Map components exclusively from dbComponents
  const allComponents = useMemo(() => {
    const list: any[] = [];
    Object.keys(dbComponents).forEach(key => {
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
        resultStoreProcedure: dbComp.resultStoreProcedure || dbComp.ResultStoreProcedure,
        resultApiUrl: dbComp.resultApiUrl || dbComp.ResultAPIURL,
        refreshIntervalSecond: dbComp.refreshIntervalSecond || dbComp.RefreshIntervalSecond,
        isFilterEnabled: dbComp.isFilterEnabled !== undefined ? dbComp.isFilterEnabled : (dbComp.IsFilterEnabled !== undefined ? dbComp.IsFilterEnabled : true),
        isFullscreenEnabled: dbComp.isFullscreenEnabled !== undefined ? dbComp.isFullscreenEnabled : (dbComp.IsFullscreenEnabled !== undefined ? dbComp.IsFullscreenEnabled : true),
        isExcelExportEnabled: dbComp.isExcelExportEnabled !== undefined ? dbComp.isExcelExportEnabled : (dbComp.IsExcelExportEnabled !== undefined ? dbComp.IsExcelExportEnabled : true),
        isPdfExportEnabled: dbComp.isPdfExportEnabled !== undefined ? dbComp.isPdfExportEnabled : (dbComp.IsPdfExportEnabled !== undefined ? dbComp.IsPdfExportEnabled : true),
        isActive: dbComp.isActive !== undefined ? dbComp.isActive : (dbComp.IsActive !== undefined ? dbComp.IsActive : true),
        widgetKey: dbComp.widgetKey || dbComp.WidgetKey || derivedKey,
      });
    });
    return list;
  }, [dbComponents]);

  // Filter components list
  const filteredComponents = useMemo(() => {
    return allComponents.filter(comp => {
      // 1. Search term filter
      const matchesSearch = comp.componentTitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (comp.resultStoreProcedure && comp.resultStoreProcedure.toLowerCase().includes(searchTerm.toLowerCase()));

      if (!matchesSearch) return false;

      // 2. Tab filter
      if (activeTab === "stat") return comp.componentTypeId === 1 || comp.componentTypeId === 18;
      if (activeTab === "chart") return (comp.componentTypeId >= 3 && comp.componentTypeId <= 9) || comp.componentTypeId === 16;
      if (activeTab === "list") return comp.componentTypeId === 2 || comp.componentTypeId === 10 || comp.componentTypeId === 13 || comp.componentTypeId === 15;
      return true;
    });
  }, [allComponents, searchTerm, activeTab]);

  // Map helper to check if a component is active in our temporary state
  const isComponentActive = (componentId: number) => {
    const config = tempConfigs.find(c => c.dashboardComponentId === componentId);
    return config ? config.isActive : false;
  };

  const footer = (
    <div className="flex items-center justify-between gap-2">
      <div className="flex gap-2">
        <button
          onClick={() => handleSelectAll(true)}
          className="px-3 py-1.5 rounded-lg border border-gray-200 dark:border-slate-700 text-xs font-semibold text-gray-600 dark:text-slate-300 bg-white dark:bg-slate-800 hover:bg-gray-50 dark:hover:bg-slate-700 transition-all active:scale-[0.98]"
        >
          Select All
        </button>
        <button
          onClick={() => handleSelectAll(false)}
          className="px-3 py-1.5 rounded-lg border border-gray-200 dark:border-slate-700 text-xs font-semibold text-gray-600 dark:text-slate-300 bg-white dark:bg-slate-800 hover:bg-gray-50 dark:hover:bg-slate-700 transition-all active:scale-[0.98]"
        >
          Deselect All
        </button>
      </div>
      <div className="flex gap-2">
        <button
          onClick={onClose}
          className="px-4 py-2 rounded-xl border border-gray-200 dark:border-slate-700 text-sm font-semibold text-gray-600 dark:text-slate-300 bg-white dark:bg-slate-800 hover:bg-gray-50 dark:hover:bg-slate-700 transition-all active:scale-[0.98]"
        >
          Cancel
        </button>
        <button
          onClick={handleSave}
          className="px-4 py-2 rounded-xl text-sm font-semibold text-white bg-primary hover:bg-primary/95 shadow-md hover:shadow-lg transition-all active:scale-[0.98]"
        >
          Save Layout
        </button>
      </div>
    </div>
  );

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Customize Dashboard Layout"
      size="lg"
      footer={footer}
    >
      <div className="space-y-2">
        <p className="text-xs text-gray-400">
          Configure which active components and charts are displayed on your dashboard. Changes will be saved to your layout configuration.
        </p>

        {/* Search & Tabs */}
        <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
          {/* Tabs */}
          <div className="flex bg-gray-100/80 dark:bg-slate-800 p-0.5 rounded-xl w-full sm:w-auto">
            {(["all", "stat", "chart", "list"] as const).map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`flex-1 sm:flex-none px-4 py-1.5 rounded-lg text-xs font-semibold tracking-wider transition-all duration-200 ${activeTab === tab
                  ? "bg-white dark:bg-slate-900 text-gray-800 dark:text-slate-100 shadow-sm"
                  : "text-gray-400 hover:text-gray-600 dark:hover:text-slate-200"
                  }`}
              >
                {tab === "all" ? "All" : tab === "stat" ? "Stats" : tab === "chart" ? "Charts" : "Lists & Tables"}
              </button>
            ))}
          </div>

          {/* Search bar */}
          <div className="relative w-full sm:w-64">
            <input
              type="text"
              placeholder="Search component name..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full text-xs px-3.5 py-2 rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-gray-800 dark:text-slate-200 focus:bg-white dark:focus:bg-slate-900 outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
            />
          </div>
        </div>

        {/* Widgets Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[420px] overflow-y-auto pr-1">
          {filteredComponents.map(comp => {
            const active = isComponentActive(comp.dashboardComponentId);
            return (
              <div
                key={comp.dashboardComponentId}
                onClick={() => handleToggle(comp.dashboardComponentId)}
                className={`flex items-center justify-between p-3.5 rounded-2xl border cursor-pointer transition-all duration-200 hover:shadow-md hover:border-gray-300 dark:hover:border-slate-600 select-none ${active
                  ? "bg-primary/[0.04] dark:bg-primary/15 border-primary/30 shadow-sm"
                  : "bg-white dark:bg-slate-900 border-gray-100 dark:border-slate-800"
                  }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  {/* Type Icon indicator */}
                  <div className={`w-8 h-8 rounded-xl flex items-center justify-center font-semibold text-[11px] flex-shrink-0 ${(comp.componentTypeId === 1 || comp.componentTypeId === 18)
                      ? "bg-amber-50 text-amber-600 border border-amber-100"
                      : ((comp.componentTypeId >= 3 && comp.componentTypeId <= 9) || comp.componentTypeId === 16)
                        ? "bg-indigo-50 text-indigo-600 border-indigo-100"
                        : "bg-emerald-50 text-emerald-600 border-emerald-100"
                    }`}>
                    {(comp.componentTypeId === 1 || comp.componentTypeId === 18) ? "123" : ((comp.componentTypeId >= 3 && comp.componentTypeId <= 9) || comp.componentTypeId === 16) ? "📊" : "📋"}
                  </div>

                  <div className="min-w-0">
                    <h4 className="text-[13px] font-semibold text-gray-800 dark:text-slate-100 leading-snug truncate">
                      {comp.componentTitle}
                    </h4>
                    {comp.resultStoreProcedure ? (
                      <p className="text-[10px] text-gray-400 font-mono mt-0.5 truncate">
                        SP: {comp.resultStoreProcedure}
                      </p>
                    ) : comp.resultApiUrl ? (
                      <p className="text-[10px] text-gray-400 font-mono mt-0.5 truncate">
                        API: {comp.resultApiUrl}
                      </p>
                    ) : (
                      <p className="text-[10px] text-gray-400 mt-0.5">Static card view</p>
                    )}
                  </div>
                </div>

                {/* Switch Toggle */}
                <button
                  type="button"
                  aria-checked={active}
                  role="switch"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleToggle(comp.dashboardComponentId);
                  }}
                  className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out outline-none ${active ? "bg-primary" : "bg-gray-200 dark:bg-slate-700"
                    }`}
                >
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${active ? "translate-x-4" : "translate-x-0"
                      }`}
                  />
                </button>
              </div>
            );
          })}

          {filteredComponents.length === 0 && (
            <div className="col-span-2 py-10 flex flex-col items-center justify-center text-center text-gray-400 border border-dashed border-gray-200 dark:border-slate-700 rounded-2xl">
              <span className="text-2xl mb-1">🔍</span>
              <p className="text-xs font-semibold">No components match your filter</p>
              <p className="text-[10px] mt-0.5">Try searching for something else or change tabs</p>
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
}
