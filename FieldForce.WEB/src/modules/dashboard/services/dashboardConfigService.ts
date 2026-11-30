import type { DashboardComponent, DashboardConfiguration } from "../types/DashboardConfig.types";

export const MASTER_DASHBOARD_COMPONENTS: DashboardComponent[] = [];

const STORAGE_KEY_PREFIX = "dashboard_config_";

export const dashboardConfigService = {
  // Get all master components
  getDashboardComponents(): DashboardComponent[] {
    return MASTER_DASHBOARD_COMPONENTS;
  },

  // Get configuration layout for a specific form (dashboard page)
  getDashboardConfigurations(formId: number): DashboardConfiguration[] {
    const key = `${STORAGE_KEY_PREFIX}${formId}`;
    const stored = localStorage.getItem(key);
    if (stored) {
      try {
        return JSON.parse(stored) as DashboardConfiguration[];
      } catch (e) {
        console.error("Failed to parse dashboard configuration", e);
      }
    }
    return [];
  },

  // Save configurations to localStorage
  saveDashboardConfigurations(formId: number, configs: DashboardConfiguration[]): void {
    const key = `${STORAGE_KEY_PREFIX}${formId}`;
    localStorage.setItem(key, JSON.stringify(configs));
  },

  // Toggle component visibility (active status)
  toggleComponentVisibility(formId: number, componentId: number, isActive: boolean): DashboardConfiguration[] {
    const configs = this.getDashboardConfigurations(formId);
    const updated = configs.map(cfg => {
      if (cfg.dashboardComponentId === componentId) {
        return { ...cfg, isActive };
      }
      return cfg;
    });
    this.saveDashboardConfigurations(formId, updated);
    return updated;
  }
};
