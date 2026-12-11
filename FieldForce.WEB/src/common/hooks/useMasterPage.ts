import { useCallback, useDeferredValue, useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import type { ToastMessage } from "../components/Toast";
import { useAuth } from "./useAuth";
import { useMenu } from "../../menucontext";
import { resolveMenuPath, MODULE_REGISTRY } from "../utils/menuRouteMap";
import { useControlSettings } from "../../modules/settings/usecontrolsettings/hooks/useControlSettings";
import type { WebMenuItem } from "../../api/services/menuService";

export interface UseMasterPageConfig<T> {
  defaultTitle: string;
  defaultSubtitle: string;
  formId?: number;
  listService?: () => Promise<unknown>;
  deleteService?: (row: T) => Promise<unknown>;
  idField: keyof T;
  nameField: keyof T;
}

function findMenuByFormIdOrPath(
  items: WebMenuItem[],
  formId: number,
  pathname: string
): WebMenuItem | null {
  const target = pathname.toLowerCase().trim();
  for (const item of items) {
    if (!item.children || item.children.length === 0) {
      if ((formId > 0 && Number(item.formId) === formId) || resolveMenuPath(item).split("?")[0].toLowerCase() === target) {
        return item;
      }
    }
    if (item.children?.length) {
      const found = findMenuByFormIdOrPath(item.children, formId, target);
      if (found) return found;
    }
  }
  return null;
}

export function useMasterPage<T extends Record<string, unknown>>(config: UseMasterPageConfig<T>) {
  const { user } = useAuth();
  const { menuItems, menusLoaded } = useMenu();
  const location = useLocation();
  const navigate = useNavigate();

  const userId = Number((user as Record<string, unknown> | null)?.userID ?? (user as Record<string, unknown> | null)?.userId ?? 0);
  const userRoleId = Number((user as Record<string, unknown> | null)?.roleId ?? 0);

  const resolvedFormId = useMemo(() => {
    if (config.formId && config.formId > 0) return config.formId;
    const fromMenu = findMenuByFormIdOrPath(menuItems, 0, location.pathname)?.formId ?? 0;
    if (fromMenu > 0) return fromMenu;
    const target = location.pathname.toLowerCase().trim();
    return MODULE_REGISTRY.find((m) => m.path.toLowerCase() === target)?.formId ?? 0;
  }, [config.formId, menuItems, location.pathname]);

  const matchedMenu = useMemo(
    () => findMenuByFormIdOrPath(menuItems, resolvedFormId, location.pathname),
    [menuItems, resolvedFormId, location.pathname]
  );

  const resolvedTitle = matchedMenu?.menuText?.trim() || config.defaultTitle;

  const permissions = useMemo(() => {
    const fallback = !menusLoaded;
    return {
      allowAdd: matchedMenu ? matchedMenu.allowAdd !== false : fallback,
      allowView: matchedMenu ? matchedMenu.allowView !== false : fallback,
      allowEdit: matchedMenu ? matchedMenu.allowEdit !== false : fallback,
      allowDelete: matchedMenu ? matchedMenu.allowDelete !== false : fallback,
      allowPrint: matchedMenu ? matchedMenu.allowPrint !== false : fallback,
    };
  }, [matchedMenu, menusLoaded]);

  const { settings: listSettings, refreshSettings: refreshListSettings } = useControlSettings(
    resolvedFormId,
    userId,
    "LIST",
    userRoleId
  );

  const { settings: addSettings, refreshSettings: refreshAddSettings } = useControlSettings(
    resolvedFormId,
    userId,
    "ADD",
    userRoleId
  );

  const [allData, setAllData] = useState<T[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchString, setSearchString] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [selectedRow, setSelectedRow] = useState<T | null>(null);
  const [isViewMode, setIsViewMode] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<T | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const showToast = useCallback((message: string, type: "success" | "danger" = "success") => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  }, []);

  const dismissToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const fetchList = useCallback(async () => {
    if (!config.listService) {
      setAllData([]);
      return;
    }
    setLoading(true);
    try {
      const res = await config.listService();
      if (Array.isArray(res)) {
        setAllData(res as T[]);
      } else if (res && typeof res === "object" && "data" in res && Array.isArray((res as { data?: unknown }).data)) {
        setAllData((res as { data: T[] }).data);
      } else {
        setAllData([]);
      }
    } catch (err: unknown) {
      const msg =
        err && typeof err === "object" && "message" in err
          ? String((err as { message: unknown }).message)
          : "Failed to load records";
      showToast(msg, "danger");
    } finally {
      setLoading(false);
    }
  }, [config.listService, showToast]);

  useEffect(() => {
    void fetchList();
  }, [fetchList]);

  const deferredSearch = useDeferredValue(searchString);
  const filteredData = useMemo(() => {
    const q = deferredSearch.trim().toLowerCase();
    if (!q) return allData;
    return allData.filter((row) =>
      Object.values(row).some((val) => String(val ?? "").toLowerCase().includes(q))
    );
  }, [allData, deferredSearch]);

  const pagedData = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredData.slice(start, start + pageSize);
  }, [filteredData, currentPage, pageSize]);

  const handleAdd = () => {
    if (!permissions.allowAdd) {
      showToast("You do not have Add permission.", "danger");
      return;
    }
    setEditId(null);
    setSelectedRow(null);
    setIsViewMode(false);
    setIsDrawerOpen(true);
  };

  const resolveRowId = useCallback(
    (row: T): number => {
      const direct = row[config.idField] ?? row["id" as keyof T];
      if (direct !== undefined && direct !== null) return Number(direct);
      const target = String(config.idField).toLowerCase();
      const matchedKey = Object.keys(row).find((k) => k.toLowerCase() === target);
      return matchedKey ? Number(row[matchedKey as keyof T] ?? 0) : 0;
    },
    [config.idField]
  );

  const handleEdit = (row: T) => {
    if (!permissions.allowEdit) {
      showToast("You do not have Edit permission.", "danger");
      return;
    }
    setEditId(resolveRowId(row));
    setSelectedRow(row);
    setIsViewMode(false);
    setIsDrawerOpen(true);
  };

  const handleView = (row: T) => {
    if (!permissions.allowView) {
      showToast("You do not have View permission.", "danger");
      return;
    }
    setEditId(resolveRowId(row));
    setSelectedRow(row);
    setIsViewMode(true);
    setIsDrawerOpen(true);
  };

  const handleCloseDrawer = useCallback(() => {
    setIsDrawerOpen(false);
    setEditId(null);
    setSelectedRow(null);
    setIsViewMode(false);
  }, []);

  const handleSaveSuccess = useCallback(
    (message: string) => {
      showToast(message || "Saved successfully", "success");
      handleCloseDrawer();
      void fetchList();
    },
    [showToast, handleCloseDrawer, fetchList]
  );

  const handleSaveError = useCallback(
    (message: string) => {
      showToast(message || "Failed to save", "danger");
    },
    [showToast]
  );

  const handleDeleteConfirm = async () => {
    if (!deleteTarget || !config.deleteService) return;
    setDeleting(true);
    try {
      const raw = await config.deleteService(deleteTarget);
      const res = (raw && typeof raw === "object" ? raw : {}) as {
        code?: number;
        message?: string;
        success?: boolean;
        returnMessage?: string;
      };
      const isOk = res.code === 200 || res.success === true;
      if (isOk) {
        showToast(res.message || res.returnMessage || "Deleted successfully", "success");
        setDeleteTarget(null);
        void fetchList();
      } else {
        showToast(res.message || res.returnMessage || "Delete failed", "danger");
      }
    } catch {
      showToast("Delete failed", "danger");
    } finally {
      setDeleting(false);
    }
  };

  return {
    formId: resolvedFormId,
    userId,
    userRoleId,
    permissions,
    listSettings,
    addSettings,
    refreshControlSettings: async () => {
      await Promise.all([refreshListSettings(), refreshAddSettings()]);
    },
    pageTitle: resolvedTitle,
    pageSubtitle: config.defaultSubtitle,
    data: pagedData,
    allData: filteredData,
    totalCount: filteredData.length,
    loading,
    currentPage,
    pageSize,
    searchString,
    setCurrentPage,
    setPageSize: (size: number) => {
      setPageSize(size);
      setCurrentPage(1);
    },
    handleSearch: (val: string) => {
      setSearchString(val);
      setCurrentPage(1);
    },
    refresh: fetchList,
    isDrawerOpen,
    editId,
    selectedRow,
    isViewMode,
    handleAdd,
    handleEdit,
    handleView,
    switchToEdit: () => setIsViewMode(false),
    handleCloseDrawer,
    handleSaveSuccess,
    handleSaveError,
    isConfigureOpen: false,
    openConfigure: () =>
      navigate(
        `/control-setting?formId=${resolvedFormId}&pageName=LIST&title=${encodeURIComponent(
          resolvedTitle
        )}`
      ),
    closeConfigure: () => {},
    deleteTarget,
    setDeleteTarget,
    deleting,
    handleDeleteConfirm,
    toasts,
    dismissToast,
    showToast,
  };
}
