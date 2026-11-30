import { useEffect, useMemo, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import Breadcrumbs, { type BreadcrumbItem } from "../../../common/components/Breadcrumbs";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowLeft } from "@fortawesome/free-solid-svg-icons";
import filterIcon from "../../../assets/Dashboard_Icon/filter.svg";
import exportIcon from "../../../assets/Dashboard_Icon/Export.svg";
import { getDashboardWidgetDrilldownData, getDashboardComponentFilters } from "../services/DashboardService";
import { exportToExcel, formatColumnHeader } from "../utils/exportUtils";
import { useMenu } from "../../../menucontext";
import { useAuth } from "../../../common/hooks/useAuth";
import DataTable, { type DataTableColumn } from "../../../common/components/table/DataTable";
import DataTableFilter from "../../../common/components/table/DataTableFilter";
import { useDropdownOptions } from "../../../common/hooks/useDropdownOptions";
import type { DashboardComponentFilter } from "../types/DashboardConfig.types";

export default function DashboardDrilldownPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { menuItems } = useMenu();
  const { user } = useAuth();

  // Extract query parameters
  const queryParams = useMemo(() => new URLSearchParams(location.search), [location.search]);
  const componentId = useMemo(() => Number(queryParams.get("componentId")), [queryParams]);
  const drilldownStoreProcedure = useMemo(() => queryParams.get("drilldownStoreProcedure") || "", [queryParams]);
  const title = useMemo(() => queryParams.get("title") || "Drilldown Details", [queryParams]);
  const originalComponentTitle = useMemo(() => queryParams.get("componentTitle") || queryParams.get("title") || "", [queryParams]);

  const [drilldownRows, setDrilldownRows] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [pageIndex, setPageIndex] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [sortBy, setSortBy] = useState("");
  const [sortDirection, setSortDirection] = useState<"ASC" | "DESC">("ASC");
  const [lastSyncedKey, setLastSyncedKey] = useState<string>("");

  // Re-construct filter parameters from remaining query parameters and sessionStorage
  const filterParams = useMemo(() => {
    const params: Record<string, any> = {};

    // 1. Load from sessionStorage first if stateKeys or stateKey is present
    const stateKeysStr = queryParams.get("stateKeys") || queryParams.get("stateKey") || "";
    const keys = stateKeysStr ? stateKeysStr.split(",") : [];
    const currentStateKey = keys.length > 0 ? keys[keys.length - 1] : "";

    if (currentStateKey) {
      try {
        const storedStr = localStorage.getItem(`drilldown_state_${currentStateKey}`);
        if (storedStr) {
          const storedParams = JSON.parse(storedStr);
          Object.assign(params, storedParams);
        }
      } catch (e) {
        console.error("Error reading stored drilldown state from localStorage:", e);
      }
    }

    // 2. Overlay remaining URL parameters
    queryParams.forEach((value, key) => {
      if (
        key !== "componentId" &&
        key !== "drilldownStoreProcedure" &&
        key !== "sp" &&
        key !== "title" &&
        key.toLowerCase() !== "componenttitle" &&
        key !== "stateKey" &&
        key !== "stateKeys"
      ) {
        params[key] = value;
      }
    });
    return params;
  }, [queryParams]);

  useEffect(() => {
    const currentKeysStr = queryParams.get("stateKeys") || queryParams.get("stateKey") || "";
    if (!currentKeysStr && componentId) {
      // Clear all stale drilldown state from localStorage
      try {
        const keysToRemove: string[] = [];
        for (let i = 0; i < localStorage.length; i++) {
          const key = localStorage.key(i);
          if (key && key.startsWith("drilldown_state_")) {
            keysToRemove.push(key);
          }
        }
        keysToRemove.forEach(k => localStorage.removeItem(k));
      } catch (e) {
        console.error("Error clearing stale localStorage:", e);
      }

      const initialKey = `drill_${Date.now()}_initial`;
      const sessionParams: Record<string, string> = {};
      queryParams.forEach((value, key) => {
        if (key !== "stateKeys" && key !== "stateKey") {
          sessionParams[key] = value;
        }
      });
      // Store the initial breadcrumb label
      sessionParams["breadcrumbLabel"] = title || originalComponentTitle || "Drilldown Details";

      try {
        localStorage.setItem(`drilldown_state_${initialKey}`, JSON.stringify(sessionParams));
        const newParams = new URLSearchParams(queryParams);
        newParams.set("stateKeys", initialKey);
        navigate(`/dashboard/drilldown?${newParams.toString()}`, { replace: true });
      } catch (e) {
        console.error("Error setting initial state key in localStorage:", e);
      }
    }
  }, [queryParams, componentId, navigate, title, originalComponentTitle]);

  // Synchronize/reset local states when current level changes
  useEffect(() => {
    const currentKeysStr = queryParams.get("stateKeys") || queryParams.get("stateKey") || "";
    const keys = currentKeysStr ? currentKeysStr.split(",") : [];
    const currentStateKey = keys.length > 0 ? keys[keys.length - 1] : "";

    if (currentStateKey) {
      try {
        const storedStr = localStorage.getItem(`drilldown_state_${currentStateKey}`);
        if (storedStr) {
          const storedParams = JSON.parse(storedStr);

          setPageIndex(Number(storedParams.pageIndex || storedParams.PageIndex || 1));
          setPageSize(Number(storedParams.pageSize || storedParams.PageSize || 10));
          setSearchQuery(String(storedParams.searchString || storedParams.SearchString || storedParams.searchQuery || ""));
          setSortBy(String(storedParams.sortBy || storedParams.SortBy || ""));
          setSortDirection((storedParams.sortDirection || storedParams.SortDirection || "ASC").toUpperCase() === "DESC" ? "DESC" : "ASC");
          setLastSyncedKey(currentStateKey);
          return;
        }
      } catch (e) {
        console.error("Error syncing local states from localStorage:", e);
      }
    }

    setPageIndex(1);
    setPageSize(10);
    setSearchQuery("");
    setSortBy("");
    setSortDirection("ASC");
    setLastSyncedKey(currentStateKey);
  }, [queryParams, location.key]);

  // Sync changes in local states back to current localStorage state
  useEffect(() => {
    const currentKeysStr = queryParams.get("stateKeys") || queryParams.get("stateKey") || "";
    const keys = currentKeysStr ? currentKeysStr.split(",") : [];
    const currentStateKey = keys.length > 0 ? keys[keys.length - 1] : "";

    // ONLY write back to localStorage if the state actually belongs to the current key
    if (currentStateKey && currentStateKey === lastSyncedKey) {
      try {
        const storedStr = localStorage.getItem(`drilldown_state_${currentStateKey}`);
        if (storedStr) {
          const storedParams = JSON.parse(storedStr);
          const updatedParams = {
            ...storedParams,
            pageIndex: pageIndex,
            pageSize: pageSize,
            searchString: searchQuery,
            sortBy: sortBy,
            sortDirection: sortDirection,
          };
          localStorage.setItem(`drilldown_state_${currentStateKey}`, JSON.stringify(updatedParams));
        }
      } catch (e) {
        console.error("Error updating state key in localStorage:", e);
      }
    }
  }, [pageIndex, pageSize, searchQuery, sortBy, sortDirection, queryParams, lastSyncedKey]);


  const breadcrumbItems = useMemo(() => {
    const items: BreadcrumbItem[] = [
      {
        label: "Dashboard",
        path: "-1",
        isLink: true,
        onClick: () => navigate(-1),
      }
    ];

    const titleParts = title.split(" - ");
    const currentKeysStr = queryParams.get("stateKeys") || queryParams.get("stateKey") || "";
    const currentKeys = currentKeysStr ? currentKeysStr.split(",") : [];

    titleParts.forEach((part, index) => {
      const isLast = index === titleParts.length - 1;
      if (isLast) {
        items.push({
          label: part,
          path: "",
          isLink: false,
        });
      } else {
        const targetKeys = currentKeys.slice(0, index + 1);
        const targetKey = targetKeys[targetKeys.length - 1];
        let itemPath = "";

        if (targetKey) {
          try {
            const storedStr = localStorage.getItem(`drilldown_state_${targetKey}`);
            if (storedStr) {
              const storedParams = JSON.parse(storedStr);
              const componentIdVal = storedParams.componentId || componentId;
              const spVal = storedParams.drilldownStoreProcedure || drilldownStoreProcedure;
              const titleVal = titleParts.slice(0, index + 1).join(" - ");
              const componentTitleVal = storedParams.componentTitle || originalComponentTitle;

              itemPath = `/dashboard/drilldown?componentId=${componentIdVal}&drilldownStoreProcedure=${spVal}&title=${encodeURIComponent(titleVal)}&componentTitle=${encodeURIComponent(componentTitleVal)}&stateKeys=${targetKeys.join(",")}`;
            }
          } catch (e) {
            console.error("Error building breadcrumb path from localStorage:", e);
          }
        }

        if (!itemPath) {
          itemPath = `/dashboard/drilldown?componentId=${componentId}&drilldownStoreProcedure=${drilldownStoreProcedure}&title=${encodeURIComponent(titleParts.slice(0, index + 1).join(" - "))}&componentTitle=${encodeURIComponent(originalComponentTitle)}&stateKeys=${targetKeys.join(",")}`;
        }

        items.push({
          label: part,
          path: itemPath,
          isLink: true,
        });
      }
    });

    return items;
  }, [title, queryParams, componentId, drilldownStoreProcedure, originalComponentTitle, navigate]);

  const [showFilterPanel, setShowFilterPanel] = useState(false);
  const [localFilters, setLocalFilters] = useState<DashboardComponentFilter[]>([]);

  useEffect(() => {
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
  }, [componentId, localFilters.length]);

  const formId = useMemo(() => {
    return Number(filterParams.formId || filterParams.FormId || 101);
  }, [filterParams]);

  const activeFilters = localFilters;
  const otherCriteria = useMemo(() => {
    if (!activeFilters || activeFilters.length === 0) return "";
    return activeFilters
      .filter((f) => f.lookupSource === "LookupOptions" && f.fieldName)
      .map((f) => f.fieldName)
      .join(",");
  }, [activeFilters]);

  const { fetchSources, optionsMap } = useDropdownOptions([], formId, null, otherCriteria, true);

  useEffect(() => {
    if (activeFilters && activeFilters.length > 0) {
      const sourcesToFetch: string[] = [];
      let hasLookupOptions = false;
      activeFilters.forEach((f) => {
        if (f.lookupSource) {
          if (f.lookupSource === "LookupOptions") {
            hasLookupOptions = true;
          } else {
            sourcesToFetch.push(f.lookupSource);
          }
        }
      });
      if (hasLookupOptions) {
        sourcesToFetch.push("LookupOptions");
      }
      if (sourcesToFetch.length > 0) {
        fetchSources(sourcesToFetch);
      }
    }
  }, [activeFilters, otherCriteria, fetchSources]);

  const filtersConfig = useMemo(() => {
    if (!activeFilters) return [];
    return activeFilters.map((f) => {
      let type: any = "select";
      const ctLower = (f.controlType || "").toLowerCase();
      if (ctLower === "daterange") {
        type = "dateRange";
      } else if (ctLower === "date") {
        type = "date";
      } else if (ctLower === "input" || ctLower === "textbox" || ctLower === "text") {
        type = "input";
      } else if (ctLower === "multiselect") {
        type = "multiSelect";
      }

      let options: { label: string; value: string; isDefault?: boolean }[] = [];
      const lkQuery = (f as any).lookupQuery || (f as any).LookupQuery;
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
        if (f.lookupSource) {
          const lookupKey = f.lookupSource === "LookupOptions" ? f.fieldName : f.lookupSource;
          if (lookupKey) {
            options = optionsMap[lookupKey] || [];
          }
        } else if (f.fieldName?.toLowerCase() === "isactive" || f.fieldName?.toLowerCase() === "active") {
          options = [
            { label: "Active", value: "true" },
            { label: "Inactive", value: "false" },
          ];
        }
      }

      let defVal = f.defaultValue ?? (f as any).DefaultValue;
      if (!defVal || defVal === "0") {
        const defOpt = options.find((o) => o.isDefault);
        if (defOpt) {
          defVal = defOpt.value;
        }
      }

      return {
        key: f.fieldName || f.controlName,
        label: f.fieldCaption || f.controlName,
        type,
        options,
        placeholder: f.fieldCaption ? `All ${f.fieldCaption}` : undefined,
        lookupSource: f.lookupSource || undefined,
        fieldName: f.fieldName || undefined,
        isMandatory: !!(f.isMandatory ?? f.IsMandatory),
        defaultValue: defVal,
      };
    });
  }, [activeFilters, optionsMap]);

  const initialFiltersForPanel = useMemo(() => {
    const initVals: Record<string, any> = {};
    localFilters.forEach((cfg) => {
      const key = cfg.fieldName || cfg.controlName;
      if (cfg.controlType === "DateRange") {
        const fromVal = filterParams[`${key}From`] || filterParams.fromDate || filterParams.dateFrom || "";
        const toVal = filterParams[`${key}To`] || filterParams.toDate || filterParams.dateTo || "";
        initVals[key] = { from: fromVal, to: toVal };
      } else if (cfg.controlType === "MultiSelect") {
        const val = filterParams[key];
        if (val) {
          initVals[key] = typeof val === "string" ? val.split("|") : (Array.isArray(val) ? val : [val]);
        } else {
          initVals[key] = [];
        }
      } else {
        initVals[key] = filterParams[key] || "";
      }
    });
    return initVals;
  }, [localFilters, filterParams]);

  const navigateWithSessionState = (nextParams: URLSearchParams, isNewLevel = false) => {
    const sessionParams: Record<string, string> = {};
    const urlParams = new URLSearchParams();

    nextParams.forEach((value, key) => {
      if (
        key === "componentId" ||
        key === "drilldownStoreProcedure" ||
        key === "title" ||
        key === "componentTitle"
      ) {
        urlParams.set(key, value);
      }
      if (key !== "stateKeys" && key !== "stateKey" && key.toLowerCase() !== "title") {
        sessionParams[key] = value;
      }
    });

    const currentKeysStr = queryParams.get("stateKeys") || queryParams.get("stateKey") || "";
    const currentKeys = currentKeysStr ? currentKeysStr.split(",") : [];

    let nextKeys: string[] = [];
    let targetKey = "";

    if (isNewLevel) {
      targetKey = `drill_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
      nextKeys = [...currentKeys, targetKey];
    } else {
      if (currentKeys.length > 0) {
        targetKey = currentKeys[currentKeys.length - 1];
        nextKeys = [...currentKeys];
      } else {
        targetKey = `drill_${Date.now()}_initial`;
        nextKeys = [targetKey];
      }
    }

    try {
      localStorage.setItem(`drilldown_state_${targetKey}`, JSON.stringify(sessionParams));
      urlParams.set("stateKeys", nextKeys.join(","));
    } catch (e) {
      console.error("Failed to write to localStorage", e);
      nextParams.forEach((value, key) => {
        urlParams.set(key, value);
      });
    }

    const nextUrl = `/dashboard/drilldown?${urlParams.toString()}`;
    navigate(nextUrl);
  };

  const handleApplyFilters = (filters: Record<string, any>) => {
    const nextParams = new URLSearchParams(location.search);

    localFilters.forEach((cfg) => {
      const key = cfg.fieldName || cfg.controlName;
      nextParams.delete(key);
      nextParams.delete(`${key}From`);
      nextParams.delete(`${key}To`);
    });
    nextParams.delete("dateFrom");
    nextParams.delete("dateTo");
    nextParams.delete("fromDate");
    nextParams.delete("toDate");
    nextParams.delete("filterCriteria");

    const filterObj: Record<string, any> = {};

    Object.entries(filters).forEach(([key, val]) => {
      const cfg = localFilters.find((f) => (f.fieldName || f.controlName) === key);
      if (!cfg) return;

      if (key.toLowerCase() === "groupby") {
        if (val !== null && val !== undefined && val !== "" && val !== "0") {
          nextParams.set(key, String(val));
        }
        return;
      }

      if (cfg.controlType === "DateRange") {
        const range = val || { from: "", to: "" };
        if (range.from) {
          nextParams.set(`${key}From`, range.from);
          filterObj[`${key}From`] = range.from;
        }
        if (range.to) {
          nextParams.set(`${key}To`, range.to);
          filterObj[`${key}To`] = range.to;
        }
      } else if (cfg.controlType === "MultiSelect") {
        if (Array.isArray(val) && val.length > 0) {
          nextParams.set(key, val.join("|"));
          filterObj[key] = val.join("|");
        }
      } else {
        if (val !== null && val !== undefined && val !== "" && val !== "0") {
          nextParams.set(key, String(val));
          filterObj[key] = val;
        }
      }
    });

    if (Object.keys(filterObj).length > 0) {
      nextParams.set("filterCriteria", JSON.stringify(filterObj));
    }

    nextParams.set("pageIndex", "1");
    navigateWithSessionState(nextParams);
  };

  const handleResetFilters = () => {
    handleApplyFilters({});
  };

  const isMetadataTable = (row: any) => {
    if (!row || typeof row !== "object") return false;
    const keys = Object.keys(row).map((k) => k.toLowerCase());

    // A metadata layout table will contain multiple configuration columns
    let matchCount = 0;
    const metadataFields = [
      "componenttitle",
      "componenttypeid",
      "resultstoreprocedure",
      "drilldownstoreprocedure",
      "placementrowindex",
      "placementcolumnindex",
      "displayorder",
      "width",
      "height",
      "dashboardconfigurationid",
      "fieldname",
      "fieldtype"
    ];

    metadataFields.forEach(field => {
      if (keys.includes(field)) matchCount++;
    });

    return matchCount >= 3;
  };

  // Unified debounced API data fetch effect
  useEffect(() => {
    const currentKeysStr = queryParams.get("stateKeys") || queryParams.get("stateKey") || "";
    const keys = currentKeysStr ? currentKeysStr.split(",") : [];
    const currentStateKey = keys.length > 0 ? keys[keys.length - 1] : "";

    // ONLY fetch if states are synchronized with the current URL key
    if (!currentStateKey || currentStateKey !== lastSyncedKey) {
      return;
    }

    let active = true;

    if (!componentId || !drilldownStoreProcedure) {
      setLoading(false);
      return;
    }

    const delayDebounceFn = setTimeout(() => {
      setLoading(true);

      const apiParams = {
        ...filterParams,
        pageIndex: pageIndex,
        pageSize: pageSize,
        searchString: searchQuery,
        sortBy: sortBy,
        sortDirection: sortDirection,
        formId: formId || filterParams.formId || filterParams.FormId || 101,
        userMasterId: filterParams.userMasterId || filterParams.UserMasterId || user?.userMasterId,
        userRoleId: filterParams.userRoleId || filterParams.UserRoleId || user?.userRoleId,
        componentTitle: originalComponentTitle,
      };

      getDashboardWidgetDrilldownData(componentId, drilldownStoreProcedure, apiParams)
        .then((res) => {
          if (!active) return;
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

            let selectedTable: any[] = [];
            if (allTables.length > 1) {
              selectedTable = allTables[1];
            } else if (allTables.length === 1) {
              if (isMetadataTable(allTables[0])) {
                selectedTable = [];
              } else {
                selectedTable = allTables[0];
              }
            }

            setDrilldownRows(selectedTable);
          } else {
            setDrilldownRows([]);
          }
        })
        .catch((err) => {
          if (!active) return;
          console.error("Error loading drilldown page details:", err);
          setDrilldownRows([]);
        })
        .finally(() => {
          if (active) {
            setLoading(false);
          }
        });
    }, 350); // 350ms debounce delay for search typing

    return () => {
      active = false;
      clearTimeout(delayDebounceFn);
    };
  }, [componentId, drilldownStoreProcedure, filterParams, pageIndex, pageSize, searchQuery, sortBy, sortDirection, user?.userMasterId, user?.userRoleId, originalComponentTitle, lastSyncedKey]);

  const totalCount = useMemo(() => {
    if (drilldownRows.length === 0) return 0;
    const firstRow = drilldownRows[0];
    return Number(firstRow.TotalCount || firstRow.totalCount || drilldownRows.length);
  }, [drilldownRows]);

  // Handle local changes
  const handleSearchChange = (val: string) => {
    setSearchQuery(val);
    setPageIndex(1);
  };

  const handleSort = (field: string, direction: "asc" | "desc") => {
    setSortBy(field);
    setSortDirection(direction === "asc" ? "ASC" : "DESC");
    setPageIndex(1);
  };

  const dataTableColumns = useMemo<DataTableColumn[]>(() => {
    if (drilldownRows.length === 0) return [];

    // Filter the keys that represent actual data columns
    const keys = Object.keys(drilldownRows[0]).filter(
      (c) =>
        !c.toLowerCase().includes("color") &&
        c.toLowerCase() !== "isdrilldownenable" &&
        c.toLowerCase() !== "isredirectenable" &&
        c.toLowerCase() !== "redirectformid" &&
        c.toLowerCase() !== "redirectrefrenceid" &&
        c.toLowerCase() !== "redirectreferenceid" &&
        c.toLowerCase() !== "totalcount" &&
        c.toLowerCase() !== "groupby" &&
        c.toLowerCase() !== "othercritarea" &&
        c.toLowerCase() !== "othercriteria" &&
        c.toLowerCase() !== "title" &&
        c.toLowerCase() !== "drilldowncritarea"
    );

    const getColumnMinWidth = (colKey: string) => {
      const lower = colKey.toLowerCase();
      if (lower === "id" || lower.endsWith("id")) return "80px";
      if (lower.includes("email")) return "200px";
      if (lower.includes("phone") || lower.includes("mobile") || lower.includes("number")) return "130px";
      if (lower.includes("date") || lower.includes("time") || lower.includes("createdat") || lower.includes("updatedat")) return "160px";
      return "150px";
    };

    return keys.map((key) => {
      // Determine if clicking this row makes it clickable/styled
      const isClickable = (row: any) => {
        const rowIsDrill =
          row.IsDrilldownEnable === 1 ||
          row.IsDrilldownEnable === "1" ||
          row.isDrilldownEnable === 1 ||
          row.isDrilldownEnable === "1" ||
          row.IsDrilldownEnable === true ||
          row.isDrilldownEnable === true;

        const rowIsRedirect =
          row.IsRedirectEnable === 1 ||
          row.IsRedirectEnable === "1" ||
          row.isRedirectEnable === 1 ||
          row.isRedirectEnable === "1" ||
          row.IsRedirectEnable === true ||
          row.isRedirectEnable === true;

        return rowIsDrill || rowIsRedirect;
      };

      return {
        header: formatColumnHeader(key),
        key: key,
        label: formatColumnHeader(key),
        sortable: true,
        minWidth: getColumnMinWidth(key),
        render: (value: any, row: any) => {
          const clickable = isClickable(row);
          const textValue = value !== null && value !== undefined ? String(value) : "—";
          return (
            <span
              className={`inline-block max-w-[50ch] line-clamp-2 break-words ${
                clickable
                  ? "text-primary dark:text-blue-400 hover:underline font-semibold"
                  : "text-gray-700 dark:text-slate-200"
              }`}
              data-tooltip={textValue !== "—" ? textValue : undefined}
              title={textValue !== "—" ? textValue : undefined}
              style={{
                maxWidth: "50ch",
                display: "-webkit-box",
                WebkitBoxOrient: "vertical",
                WebkitLineClamp: 2,
                overflow: "hidden",
                wordBreak: "break-word",
              }}
            >
              {textValue}
            </span>
          );
        },
      };
    });
  }, [drilldownRows]);

  const handleRowClick = (row: any) => {
    const isDrill =
      row.IsDrilldownEnable === 1 ||
      row.IsDrilldownEnable === "1" ||
      row.isDrilldownEnable === 1 ||
      row.isDrilldownEnable === "1" ||
      row.IsDrilldownEnable === true ||
      row.isDrilldownEnable === true;

    const isRedirect =
      row.IsRedirectEnable === 1 ||
      row.IsRedirectEnable === "1" ||
      row.isRedirectEnable === 1 ||
      row.isRedirectEnable === "1" ||
      row.IsRedirectEnable === true ||
      row.isRedirectEnable === true;

    const redirectFormId = Number(row.RedirectFormId || row.redirectFormId || 0);
    const redirectRefId = String(
      row.RedirectRefrenceId ||
      row.redirectRefrenceId ||
      row.RedirectReferenceId ||
      row.redirectReferenceId ||
      ""
    );


    let redirected = false;

    if (isRedirect && redirectFormId) {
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
        redirected = true;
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
      } else {
        // console.warn(`Could not find navigation URL for FormId ${redirectFormId}`);
      }
    }

    if (!redirected && isDrill) {
      const nextParams = new URLSearchParams();
      nextParams.append("componentId", String(componentId));

      const rowSp = row.DrilldownStoreProcedure || row.drilldownStoreProcedure || drilldownStoreProcedure;
      nextParams.append("drilldownStoreProcedure", rowSp);

      const rowTitle = row.title || row.Title;
      let label = "";
      if (rowTitle !== null && rowTitle !== undefined && rowTitle !== "") {
        label = String(rowTitle);
      } else {
        const nameKey = Object.keys(row).find(
          (k) => k.toLowerCase().includes("name") || k.toLowerCase().includes("title")
        );
        label = nameKey ? String(row[nameKey]) : "";
      }
      const subTitle = label ? `${title} - ${label}` : title;
      nextParams.append("title", subTitle);
      nextParams.append("componentTitle", originalComponentTitle);
      nextParams.append("breadcrumbLabel", label || "Level Detail");

      Object.entries(filterParams).forEach(([key, val]) => {
        const lower = key.toLowerCase();
        if (
          lower !== "title" &&
          lower !== "groupby" &&
          lower !== "othercriteria" &&
          lower !== "othercritarea" &&
          lower !== "drilldowncritarea" &&
          lower !== "drilldowncriteria" &&
          lower !== "filtercriteria" &&
          val !== null &&
          val !== undefined &&
          val !== "" &&
          typeof val !== "object"
        ) {
          nextParams.set(key, String(val));
        }
      });

      Object.entries(row).forEach(([key, val]) => {
        const lowerKey = key.toLowerCase();
        const isAllowed =
          lowerKey === "groupby" ||
          lowerKey === "othercriteria" ||
          lowerKey === "othercritarea" ||
          lowerKey === "drilldowncritarea" ||
          lowerKey === "drilldowncriteria";
        if (
          (
            lowerKey !== "isdrilldownenable" &&
            lowerKey !== "isredirectenable" &&
            lowerKey !== "redirectformid" &&
            lowerKey !== "redirectrefrenceid" &&
            lowerKey !== "redirectreferenceid" &&
            lowerKey !== "totalcount" &&
            lowerKey !== "groupby" &&
            lowerKey !== "othercritarea" &&
            lowerKey !== "othercriteria" &&
            lowerKey !== "drilldowncritarea" &&
            lowerKey !== "drilldowncriteria" &&
            lowerKey !== "componenttitle" &&
            lowerKey !== "title"
          ) || isAllowed
        ) {
          if (val !== null && val !== undefined && val !== "") {
            if (lowerKey === "groupby") {
              nextParams.set("groupBy", String(val));
            } else if (lowerKey === "othercriteria" || lowerKey === "othercritarea") {
              nextParams.set("otherCriteria", String(val));
            } else if (lowerKey === "drilldowncritarea" || lowerKey === "drilldowncriteria") {
              nextParams.set("drilldownCritarea", String(val));
            } else {
              nextParams.set(key, String(val));
            }
          }
        }
      });

      navigateWithSessionState(nextParams, true);
    }
  };

  const [exporting, setExporting] = useState(false);

  const handleExport = async () => {
    if (!componentId || !drilldownStoreProcedure || exporting) return;

    try {
      setExporting(true);

      const exportApiParams = {
        ...filterParams,
        pageIndex: 1,
        pageSize: 0,
        searchString: searchQuery,
        sortBy: sortBy,
        sortDirection: sortDirection,
        formId: formId || filterParams.formId || filterParams.FormId || 101,
        userMasterId: filterParams.userMasterId || filterParams.UserMasterId || user?.userMasterId,
        userRoleId: filterParams.userRoleId || filterParams.UserRoleId || user?.userRoleId,
        componentTitle: originalComponentTitle,
      };

      const res = await getDashboardWidgetDrilldownData(componentId, drilldownStoreProcedure, exportApiParams);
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

        let selectedTable: any[] = [];
        if (allTables.length > 1) {
          selectedTable = allTables[1];
        } else if (allTables.length === 1) {
          if (isMetadataTable(allTables[0])) {
            selectedTable = [];
          } else {
            selectedTable = allTables[0];
          }
        }

        if (selectedTable && selectedTable.length > 0) {
          exportToExcel(`${title}_Drilldown`, selectedTable);
        } else if (drilldownRows.length > 0) {
          exportToExcel(`${title}_Drilldown`, drilldownRows);
        }
      } else if (drilldownRows.length > 0) {
        exportToExcel(`${title}_Drilldown`, drilldownRows);
      }
    } catch (err) {
      console.error("Error exporting full drilldown data:", err);
      if (drilldownRows.length > 0) {
        exportToExcel(`${title}_Drilldown`, drilldownRows);
      }
    } finally {
      setExporting(false);
    }
  };

  const handleBreadcrumbNavigate = (path: string) => {
    if (path === "-1") {
      navigate(-1);
    } else {
      navigate(path);
    }
  };

  return (
    <>
      <div className="space-y-4 pb-8">
        {/* Page Header with Breadcrumbs inline */}
        <div className="flex items-center justify-between gap-3 pt-4 pb-0 px-2 sm:px-4">
          <div className="min-w-0 flex-1">
            <Breadcrumbs items={breadcrumbItems} onNavigate={handleBreadcrumbNavigate} />
          </div>
          <div className="flex items-center gap-1.5 sm:gap-2 flex-shrink-0">
            <button
              onClick={() => navigate(-1)}
              className="flex items-center justify-center sm:justify-start gap-1.5 w-8 h-8 sm:w-auto sm:px-3 sm:py-1.5 bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-full shadow-sm hover:shadow-md transition-all text-xs sm:text-sm font-medium text-gray-700 dark:text-slate-200 hover:bg-gray-50 dark:hover:bg-slate-700/80 whitespace-nowrap cursor-pointer"
            >
              <FontAwesomeIcon icon={faArrowLeft} className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-gray-600 dark:text-slate-400" />
              <span className="hidden sm:inline">Back</span>
            </button>

            <button
              onClick={() => setShowFilterPanel(true)}
              className="flex items-center justify-center sm:justify-start gap-1.5 w-8 h-8 sm:w-auto sm:px-3 sm:py-1.5 bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-full shadow-sm hover:shadow-md transition-all text-xs sm:text-sm font-medium text-gray-700 dark:text-slate-200 hover:bg-gray-50 dark:hover:bg-slate-700/80 whitespace-nowrap cursor-pointer"
            >
              <img src={filterIcon} alt="Filter" className="w-3 h-3 sm:w-3.5 sm:h-3.5 opacity-75 dark:brightness-0 dark:invert dark:opacity-85 transition-all" />
              <span className="hidden sm:inline">Filter</span>
            </button>

            {drilldownRows.length > 0 && (
              <button
                onClick={handleExport}
                disabled={exporting}
                className="flex items-center justify-center sm:justify-start gap-1.5 w-8 h-8 sm:w-auto sm:px-3 sm:py-1.5 bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-full shadow-sm hover:shadow-md transition-all text-xs sm:text-sm font-medium text-gray-700 dark:text-slate-200 hover:bg-gray-50 dark:hover:bg-slate-700/80 whitespace-nowrap cursor-pointer disabled:opacity-60"
              >
                <img src={exportIcon} alt="Export" className="w-3 h-3 sm:w-3.5 sm:h-3.5 opacity-75 dark:brightness-0 dark:invert dark:opacity-85 transition-all" />
                <span className="hidden sm:inline">{exporting ? "Exporting..." : "Export"}</span>
              </button>
            )}
          </div>
        </div>

        <div className="px-2 pb-3">
          {/* Main Content Card */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-200 dark:border-slate-800 shadow-sm overflow-hidden p-4 min-h-[400px]">
            <DataTable
              columns={dataTableColumns}
              data={drilldownRows}
              idField={Object.keys(drilldownRows[0] || {})[0] || "id"}
              serverSide={true}
              loading={loading}
              totalItems={totalCount}
              currentPage={pageIndex}
              rowsPerPage={pageSize}
              onPageChange={setPageIndex}
              onRowsPerPageChange={(size) => {
                setPageSize(size);
                setPageIndex(1);
              }}
              onSearch={handleSearchChange}
              searchValue={searchQuery}
              showSearch={true}
              searchPlaceholder="Search within drilldown records..."
              onSort={handleSort}
              onRowClick={handleRowClick}
            />
          </div>
        </div>

      </div>
      <DataTableFilter
        isOpen={showFilterPanel}
        onClose={() => setShowFilterPanel(false)}
        onApply={handleApplyFilters}
        onReset={handleResetFilters}
        filtersConfig={filtersConfig}
        initialFilters={initialFiltersForPanel}
      />
    </>
  );
}

