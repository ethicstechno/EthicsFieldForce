import { useState, useEffect, useMemo, useCallback, useRef } from "react";
import {
    getDashboardComponentFilters,
    clearDashboardWidgetDataCache,
} from "../services/DashboardService";
import type { DashboardComponentFilter } from "../types/DashboardConfig.types";
import { useDropdownOptions } from "../../../common/hooks/useDropdownOptions";

interface UseDashboardWidgetFiltersOptions {
    componentId?: number;
    isFilterEnabled?: boolean;
    componentFilters?: DashboardComponentFilter[];
    formId?: number;
    filterParams?: Record<string, any>;
    dropdownMode?: string;
}

/**
 * Shared filter management hook for dashboard widgets (charts, tables, etc.).
 * Handles fetching component filters, resolving dropdown options, seeding defaults,
 * syncing `groupBy` across header & filter drawer, and validating mandatory filters.
 */
export function useDashboardWidgetFilters({
    componentId,
    isFilterEnabled,
    componentFilters,
    formId,
    filterParams,
    dropdownMode = "LIST",
}: UseDashboardWidgetFiltersOptions) {
    const [showFilterPanel, setShowFilterPanel] = useState(false);
    const [hasOpenedFilterPanel, setHasOpenedFilterPanel] = useState(false);
    const [appliedFilters, setAppliedFilters] = useState<Record<string, any>>({});
    const [localFilters, setLocalFilters] = useState<DashboardComponentFilter[]>([]);

    useEffect(() => {
        if (showFilterPanel && !hasOpenedFilterPanel) {
            setHasOpenedFilterPanel(true);
        }
    }, [showFilterPanel, hasOpenedFilterPanel]);

    useEffect(() => {
        if (!isFilterEnabled) return;
        if (componentFilters && componentFilters.length > 0) {
            setLocalFilters(componentFilters);
            return;
        }
        if (componentId && localFilters.length === 0) {
            getDashboardComponentFilters(componentId)
                .then((res) => {
                    if (res?.code === 200 && Array.isArray(res.data)) {
                        setLocalFilters(res.data);
                    }
                })
                .catch((err) => {
                    console.error("Error fetching component filters:", err);
                });
        }
    }, [isFilterEnabled, componentFilters, componentId, localFilters.length]);

    const activeFilters = isFilterEnabled
        ? (localFilters.length > 0 ? localFilters : (componentFilters || []))
        : [];

    const otherCriteria = useMemo(() => {
        if (!hasOpenedFilterPanel || !activeFilters || activeFilters.length === 0) return "";
        return activeFilters
            .filter((f) => (f.lookupSource?.toLowerCase() === "lookupoptions" || (f as any).LookupSource?.toLowerCase() === "lookupoptions"))
            .map((f) => f.fieldName || (f as any).FieldName || f.lookupCode || (f as any).LookupCode || f.controlName || (f as any).ControlName)
            .filter(Boolean)
            .join(",");
    }, [hasOpenedFilterPanel, activeFilters]);

    const customFilterSettings = useMemo(() => {
        if (!hasOpenedFilterPanel) return [];
        return activeFilters.map((f: any) => ({
            controlType: "Dropdown",
            controlName: f.controlName || f.fieldName || f.key,
            fieldName: f.fieldName || f.lookupCode || f.controlName,
            key: f.fieldName || f.controlName || f.key,
            fieldCaption: f.fieldCaption || f.label || f.controlName,
            lookupSource: f.lookupSource,
            lookupQuery: f.lookupQuery || f.LookupQuery,
        }));
    }, [hasOpenedFilterPanel, activeFilters]);

    const { fetchSources, optionsMap, resolve } = useDropdownOptions(
        [],
        formId,
        null,
        hasOpenedFilterPanel ? otherCriteria : "",
        true,
        dropdownMode,
        false,
        undefined,
        hasOpenedFilterPanel ? (customFilterSettings as any) : []
    );

    const hasFetchedSourcesRef = useRef(false);
    useEffect(() => {
        if (!hasOpenedFilterPanel) return;
        if (hasFetchedSourcesRef.current) return;
        if (activeFilters && activeFilters.length > 0) {
            hasFetchedSourcesRef.current = true;
            const sourcesToFetch: string[] = [];
            let hasLookupOptions = false;
            activeFilters.forEach((f: any) => {
                const lkSource = f.lookupSource || f.LookupSource;
                const lkQuery = f.lookupQuery || f.LookupQuery;
                const fName = f.fieldName || f.FieldName;
                const cName = f.controlName || f.ControlName;
                const lkCode = f.lookupCode || f.LookupCode;
                const isJsonQuery = lkQuery && typeof lkQuery === "string" && lkQuery.trim().startsWith("[");
                if (lkSource) {
                    if (lkSource.toLowerCase() === "lookupoptions") {
                        hasLookupOptions = true;
                    } else {
                        sourcesToFetch.push(lkSource);
                    }
                } else if (lkQuery && !isJsonQuery && (fName || cName || lkCode)) {
                    sourcesToFetch.push(fName || cName || lkCode);
                }
            });
            if (hasLookupOptions) {
                sourcesToFetch.push("LookupOptions");
            }
            if (sourcesToFetch.length > 0) {
                fetchSources(sourcesToFetch);
            }
        }
    }, [hasOpenedFilterPanel, activeFilters, otherCriteria, fetchSources]);

    const filtersConfig = useMemo(() => {
        if (!activeFilters) return [];
        return activeFilters.map((f: any) => {
            let type: any = "select";
            const ctLower = (f.controlType || f.ControlType || "").toLowerCase();
            if (ctLower === "daterange") type = "dateRange";
            else if (ctLower === "date") type = "date";
            else if (ctLower === "input" || ctLower === "textbox" || ctLower === "text") type = "input";
            else if (ctLower === "multiselect") type = "multiSelect";

            const lkSource = f.lookupSource || f.LookupSource;
            const lkQuery = f.lookupQuery || f.LookupQuery;
            const fName = f.fieldName || f.FieldName;
            const cName = f.controlName || f.ControlName;
            const fCaption = f.fieldCaption || f.FieldCaption;
            const lkCode = f.lookupCode || f.LookupCode;

            let options: { label: string; value: string; isDefault?: boolean }[] = [];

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
                } catch { }
            }

            if (options.length === 0) {
                const lookupKey = (lkSource?.toLowerCase() === "lookupoptions")
                    ? (lkCode || fName || cName)
                    : (lkSource || (lkQuery && !lkQuery.trim().startsWith("[") ? (lkCode || fName || cName) : undefined));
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

            if (options.length === 0 && resolve) {
                const res = resolve(lkSource, fName || lkCode, cName);
                if (res && res.length > 0) {
                    options = res.filter((o: any) => o.value !== "0" || (o.label && !o.label.startsWith("Select")));
                }
            }

            if (options.length === 0) {
                const candidates = [fName, cName, lkCode, lkSource, fCaption].filter(Boolean) as string[];
                for (const cand of candidates) {
                    const cleanCand = cand.toLowerCase().replace(/[^a-z0-9]/g, "");
                    const foundKey = Object.keys(optionsMap).find(
                        (k) => k.toLowerCase().replace(/[^a-z0-9]/g, "") === cleanCand ||
                            k.toLowerCase().replace(/[^a-z0-9]/g, "").includes(cleanCand) ||
                            cleanCand.includes(k.toLowerCase().replace(/[^a-z0-9]/g, ""))
                    );
                    if (foundKey && Array.isArray(optionsMap[foundKey]) && optionsMap[foundKey].length > 0) {
                        options = optionsMap[foundKey];
                        break;
                    }
                }
            }

            let resolvedDefaultValue = f.defaultValue || "";
            if (!resolvedDefaultValue && options.length > 0) {
                const defOpt = options.find((o: any) => o.isDefault);
                if (defOpt) resolvedDefaultValue = defOpt.value;
            }

            return {
                key: fName || cName || `filter_${f.dashboardComponentFilterId || Math.random()}`,
                label: fCaption || cName || fName || "Filter",
                type,
                options,
                placeholder: `All ${fCaption || cName || "Items"}`,
                defaultValue: resolvedDefaultValue,
                fieldName: fName,
                controlName: cName,
                lookupSource: lkSource,
                lookupCode: lkCode,
                isMandatory: !!(f.isMandatory ?? f.IsMandatory),
            };
        });
    }, [activeFilters, optionsMap, resolve]);

    const widgetGroupByFilter = useMemo(() => {
        return filtersConfig.find((cfg: any) => {
            const k = (cfg.key || "").toLowerCase();
            const lbl = (cfg.label || "").toLowerCase();
            const lk = (cfg.lookupSource || "").toLowerCase();
            const code = (cfg.lookupCode || "").toLowerCase();
            return (
                k === "groupby" ||
                lbl === "groupby" ||
                k.includes("groupby") ||
                lbl.includes("groupby") ||
                lk === "groupby" ||
                code === "groupby"
            );
        });
    }, [filtersConfig]);

    const cleanGroupByOptions = useMemo(() => {
        const rawOpts = widgetGroupByFilter?.options;
        let list: any[] = [];
        if (Array.isArray(rawOpts) && rawOpts.length > 0) {
            list = rawOpts
                .filter((opt: any) => {
                    if (!opt) return false;
                    const lbl = String(opt.label || opt.text || opt.name || "").toLowerCase().trim();
                    const val = String(opt.value ?? opt.id ?? "").trim();
                    return val !== "0" && val !== "" && !lbl.startsWith("select") && !lbl.startsWith("all");
                })
                .map((opt: any) => ({
                    label: String(opt.label || opt.text || opt.name || opt.value || ""),
                    value: String(opt.value ?? opt.id ?? ""),
                    isDefault: Boolean(opt.isDefault ?? opt.IsDefault ?? false),
                }));
        }

        if (list.length === 0 && widgetGroupByFilter) {
            const k = (widgetGroupByFilter.key || widgetGroupByFilter.fieldName || widgetGroupByFilter.controlName || "").toLowerCase();
            const lbl = (widgetGroupByFilter.label || (widgetGroupByFilter as any).fieldCaption || "").toLowerCase();
            if (k.includes("groupby") || lbl.includes("groupby") || k.includes("period") || lbl.includes("period")) {
                list = [
                    { label: "DateWise", value: "DateWise" },
                    { label: "PartyWise", value: "PartyWise" },
                    { label: "StateWise", value: "StateWise" },
                ];
            }
        }
        return list;
    }, [widgetGroupByFilter]);

    useEffect(() => {
        if (filtersConfig && filtersConfig.length > 0) {
            setAppliedFilters((prev) => {
                let hasChanges = false;
                const next = { ...prev };
                filtersConfig.forEach((cfg: any) => {
                    const k = cfg.key;
                    if (!next[k] || next[k] === "0" || next[k] === "") {
                        let defVal = cfg.defaultValue;
                        if (!defVal || defVal === "0") {
                            const defOpt = Array.isArray(cfg.options) ? cfg.options.find((o: any) => o.isDefault) : null;
                            if (defOpt) defVal = defOpt.value;
                        }
                        if (defVal && defVal !== "0") {
                            next[k] = defVal;
                            const cleanK = (k || "").toLowerCase().replace(/[^a-z0-9]/g, "");
                            if (cleanK === "groupby" || cleanK.includes("groupby")) {
                                next["groupBy"] = defVal;
                                next["GroupBy"] = defVal;
                                next["groupby"] = defVal;
                            }
                            hasChanges = true;
                        }
                    }
                });
                return hasChanges ? next : prev;
            });
        }
    }, [filtersConfig]);

    const localFilterParams = useMemo(() => {
        const params: Record<string, any> = {};
        const filterCriteriaParts: string[] = [];

        const effectiveFilters: Record<string, any> = {};
        (filtersConfig || []).forEach((cfg: any) => {
            let defVal = cfg.defaultValue;
            if (!defVal || defVal === "0") {
                const defOpt = Array.isArray(cfg.options) ? cfg.options.find((o: any) => o.isDefault) : null;
                if (defOpt) defVal = defOpt.value;
            }
            if (defVal && defVal !== "0" && defVal !== "") {
                const k = cfg.key;
                effectiveFilters[k] = defVal;
                const cleanK = (k || "").toLowerCase().replace(/[^a-z0-9]/g, "");
                if (cleanK === "groupby" || cleanK.includes("groupby")) {
                    effectiveFilters["groupBy"] = defVal;
                    effectiveFilters["GroupBy"] = defVal;
                    effectiveFilters["groupby"] = defVal;
                }
            }
        });

        if (!effectiveFilters["groupBy"] && cleanGroupByOptions.length > 0) {
            const defOpt = cleanGroupByOptions.find((o: any) => o.isDefault);
            const defVal = widgetGroupByFilter?.defaultValue || defOpt?.value || cleanGroupByOptions[0]?.value;
            if (defVal && defVal !== "0" && defVal !== "") {
                effectiveFilters["groupBy"] = defVal;
                effectiveFilters["GroupBy"] = defVal;
                effectiveFilters["groupby"] = defVal;
                if (widgetGroupByFilter?.key) {
                    effectiveFilters[widgetGroupByFilter.key] = defVal;
                }
            }
        }

        Object.keys(appliedFilters).forEach((key) => {
            const val = appliedFilters[key];
            const cleanK = (key || "").toLowerCase().replace(/[^a-z0-9]/g, "");
            if (val === "" || val === "0" || val === null || val === undefined) {
                delete effectiveFilters[key];
                if (cleanK === "groupby" || cleanK.includes("groupby")) {
                    delete effectiveFilters["groupBy"];
                    delete effectiveFilters["GroupBy"];
                    delete effectiveFilters["groupby"];
                }
            } else {
                effectiveFilters[key] = val;
                if (cleanK === "groupby" || cleanK.includes("groupby")) {
                    effectiveFilters["groupBy"] = val;
                    effectiveFilters["GroupBy"] = val;
                    effectiveFilters["groupby"] = val;
                }
            }
        });

        Object.keys(effectiveFilters).forEach((key) => {
            const val = effectiveFilters[key];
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
                    params[key] = val;
                    const cleanK = (key || "").toLowerCase().replace(/[^a-z0-9]/g, "");
                    if (cleanK === "groupby" || cleanK.includes("groupby")) {
                        params["groupBy"] = val;
                        params["GroupBy"] = val;
                        params["groupby"] = val;
                    }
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

        params.filterCriteria = filterCriteriaParts.join(",");
        return params;
    }, [appliedFilters, filtersConfig, cleanGroupByOptions, widgetGroupByFilter]);

    const combinedFilterParams = useMemo(() => {
        const merged: Record<string, any> = { ...filterParams, ...localFilterParams, formId: formId || filterParams?.formId };

        const grp = localFilterParams.groupBy || localFilterParams.GroupBy || localFilterParams.groupby ||
            filterParams?.groupBy || filterParams?.GroupBy || filterParams?.groupby;
        if (grp) {
            merged.groupBy = grp;
            merged.GroupBy = grp;
            merged.groupby = grp;
        }

        const globalCriteria = filterParams?.filterCriteria || "";
        const localCriteria = localFilterParams.filterCriteria || "";
        const criteriaParts: string[] = [];

        if (globalCriteria) {
            globalCriteria.split(",").forEach((p: string) => {
                const trimmed = p.trim();
                if (!trimmed) return;
                if (grp && trimmed.toLowerCase().startsWith("groupby=")) return;
                criteriaParts.push(trimmed);
            });
        }
        if (localCriteria) {
            localCriteria.split(",").forEach((p: string) => {
                const trimmed = p.trim();
                if (!trimmed) return;
                if (!criteriaParts.includes(trimmed)) criteriaParts.push(trimmed);
            });
        }
        if (grp && !criteriaParts.some((p) => p.toLowerCase().startsWith("groupby="))) {
            criteriaParts.push(`groupBy='${grp}'`);
        }

        merged.filterCriteria = criteriaParts.join(",");
        return merged;
    }, [filterParams, localFilterParams, formId]);

    const missingMandatoryFilters = useMemo(() => {
        if (!activeFilters || activeFilters.length === 0) return [];
        const missing: string[] = [];
        activeFilters.forEach((f) => {
            const isMand = !!(f.isMandatory ?? f.IsMandatory);
            if (isMand) {
                const key = f.fieldName || f.controlName;
                const val = combinedFilterParams[key] ?? combinedFilterParams[f.controlName];
                const hasVal = val !== undefined && val !== null && String(val).trim() !== "" && val !== "0";
                const hasDefault = f.defaultValue && String(f.defaultValue).trim() !== "";
                if (!hasVal && !hasDefault) {
                    missing.push(f.fieldCaption || f.controlName || key);
                }
            }
        });
        return missing;
    }, [activeFilters, combinedFilterParams]);

    const activeFiltersCount = useMemo(() => {
        let count = 0;
        filtersConfig.forEach((cfg) => {
            const val = appliedFilters[cfg.key];
            if (cfg.type === "multiSelect" && Array.isArray(val) && val.length > 0) count++;
            else if (cfg.type === "dateRange" && val && (val.from || val.to)) count++;
            else if (val && !["multiSelect", "dateRange"].includes(cfg.type)) count++;
        });
        return count;
    }, [filtersConfig, appliedFilters]);

    const handleApplyFilters = useCallback((filters: Record<string, any>) => {
        clearDashboardWidgetDataCache(componentId);
        const next = { ...filters };
        const grpKey = widgetGroupByFilter?.key || Object.keys(next).find((k) => {
            const ck = k.toLowerCase().replace(/[^a-z0-9]/g, "");
            return ck === "groupby" || ck.includes("groupby");
        });
        if (grpKey) {
            const grpVal = next[grpKey];
            if (!grpVal || String(grpVal) === "0") {
                delete next[grpKey];
                delete next["groupBy"];
                delete next["GroupBy"];
                delete next["groupby"];
            } else {
                next["groupBy"] = grpVal;
                next["GroupBy"] = grpVal;
                next["groupby"] = grpVal;
            }
        }
        setAppliedFilters(next);
    }, [componentId, widgetGroupByFilter]);

    const handleResetFilters = useCallback(() => {
        clearDashboardWidgetDataCache(componentId);
        setAppliedFilters({});
    }, [componentId]);

    const handleGroupByChange = useCallback((val: any) => {
        if (!widgetGroupByFilter) return;
        clearDashboardWidgetDataCache(componentId);
        setAppliedFilters((prev: any) => {
            const next = { ...prev };
            if (!val || String(val) === "0") {
                delete next[widgetGroupByFilter.key];
                delete next["groupBy"];
                delete next["GroupBy"];
                delete next["groupby"];
            } else {
                next[widgetGroupByFilter.key] = val;
                next["groupBy"] = val;
                next["GroupBy"] = val;
                next["groupby"] = val;
            }
            return next;
        });
    }, [componentId, widgetGroupByFilter]);

    return {
        showFilterPanel,
        setShowFilterPanel,
        appliedFilters,
        setAppliedFilters,
        localFilters,
        activeFilters,
        filtersConfig,
        widgetGroupByFilter,
        cleanGroupByOptions,
        localFilterParams,
        combinedFilterParams,
        missingMandatoryFilters,
        activeFiltersCount,
        handleApplyFilters,
        handleResetFilters,
        handleGroupByChange,
    };
}
