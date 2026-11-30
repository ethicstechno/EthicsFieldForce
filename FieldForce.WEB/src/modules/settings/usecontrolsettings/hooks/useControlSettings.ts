import { useEffect, useState, useCallback } from "react";
import { useLocation } from "react-router-dom";
import { controlSettingService } from "../services/ControlSettingService";
import type { ControlSettingItem } from "../types/ControlSetting.types";

const settingsCache = new Map<string, ControlSettingItem[]>();
const inFlightRequests = new Map<string, Promise<ControlSettingItem[]>>();
let lastTrackedNavKey = "";

export const invalidateControlSettingsCache = (targetFormId?: number) => {
  if (!targetFormId) {
    settingsCache.clear();
    inFlightRequests.clear();
  } else {
    for (const key of settingsCache.keys()) {
      if (key.startsWith(`${targetFormId}-`)) {
        settingsCache.delete(key);
      }
    }
  }
  window.dispatchEvent(
    new CustomEvent("control-settings-updated", { detail: { formId: targetFormId } })
  );
};

export function useControlSettings(
  formId: number,
  userId: number,
  pageName: "LIST" | "ADD" | "" = "",
  userRoleId = 0
) {
  const location = useLocation();
  const navKey = `${location.pathname.toLowerCase()}?${location.search}`;
  if (navKey !== lastTrackedNavKey) {
    lastTrackedNavKey = navKey;
    settingsCache.clear();
    inFlightRequests.clear();
  }

  const cacheKey = `${formId}-${userId}-${pageName}-${userRoleId}`;
  const [settings, setSettings] = useState<ControlSettingItem[]>(
    () => settingsCache.get(cacheKey) ?? []
  );
  const [loading, setLoading] = useState(false);

  const fetchSettings = useCallback(
    async (bypassCache = false) => {
      if (!formId || formId <= 0) {
        setSettings([]);
        return;
      }

      if (!bypassCache && settingsCache.has(cacheKey)) {
        setSettings(settingsCache.get(cacheKey)!);
        return;
      }

      setLoading(true);
      try {
        let req = inFlightRequests.get(cacheKey);
        if (!req || bypassCache) {
          req = controlSettingService
            .get(formId, userId || 0, pageName, userRoleId || 0)
            .then((res) => (res.code === 200 && Array.isArray(res.data) ? res.data : []))
            .catch(() => []);
          inFlightRequests.set(cacheKey, req);
        }

        const data = await req;
        inFlightRequests.delete(cacheKey);
        settingsCache.set(cacheKey, data);
        setSettings(data);
      } finally {
        setLoading(false);
      }
    },
    [formId, userId, pageName, userRoleId, cacheKey]
  );

  useEffect(() => {
    void fetchSettings(false);
  }, [fetchSettings]);

  useEffect(() => {
    const onUpdated = (e: Event) => {
      const detail = (e as CustomEvent<{ formId?: number }>).detail;
      if (!detail?.formId || detail.formId === formId) {
        void fetchSettings(true);
      }
    };
    window.addEventListener("control-settings-updated", onUpdated);
    return () => window.removeEventListener("control-settings-updated", onUpdated);
  }, [formId, fetchSettings]);

  return {
    settings,
    loading,
    refreshSettings: () => fetchSettings(true),
  };
}
