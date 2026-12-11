import { useState, useEffect, useMemo, type FormEvent } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowLeft,
  faChevronDown,
  faChevronRight,
  faSave,
  faSitemap,
  faSpinner,
  faStar,
  faXmark,
} from "@fortawesome/free-solid-svg-icons";
import DynamicFormLayout from "../../../../common/components/forms/DynamicFormLayout";
import { FormInput, FormRadio, FormSelect } from "../../../../common/components/Forms";
import { validateUdfForm } from "../../../../common/utils/udfValidationUtils";
import { loadHeaderUdfValues, saveHeaderUdfValues } from "../../../../common/utils/udfValueConvert";
import { useTransactionUdfFormulas } from "../../../../common/hooks/useTransactionUdfFormulas";
import { useAuth } from "../../../../common/hooks/useAuth";
import { useMenu } from "../../../../menucontext";
import type { WebMenuItem } from "../../../../api/services/menuService";
import type { ControlSettingItem } from "../../../../modules/settings/usecontrolsettings/types/ControlSetting.types";
import { controlSettingService } from "../../../../modules/settings/usecontrolsettings/services/ControlSettingService";
import { invalidateControlSettingsCache } from "../../../../modules/settings/usecontrolsettings/hooks/useControlSettings";
import { userRolesGetById, userRolesInsertUpdate } from "../services/UserRolesService";
import type { UserRoleDataAccessItem, UserRoleDetailItem } from "../types/UserRoles.types";

interface AddUserRolesProps {
  isOpen: boolean;
  onClose: () => void;
  recordIdToEdit: number | null;
  selectedRow?: Record<string, unknown> | null;
  onSaveSuccess: (message: string) => void;
  onSaveError: (message: string) => void;
  isViewMode?: boolean;
  isCloneMode?: boolean;
  addSettings?: ControlSettingItem[];
}

export const USER_TYPE_OPTIONS: { value: number; label: string }[] = [
  { value: 1, label: "Admin" },
  { value: 2, label: "Employee / Staff" },
  { value: 3, label: "Manager" },
];

const DEFAULT_FORM: Record<string, unknown> = {
  roleId: 0,
  roleName: "",
  isActive: true,
  userTypeId: 1,
  defaultDashboardFormId: 0,
  mobileFavoriteMenuIds: "",
};

type PermKey =
  | "allowView"
  | "allowAdd"
  | "allowEdit"
  | "allowDelete"
  | "allowPrint"
  | "canAmend"
  | "canViewAllData"
  | "canViewOwnData"
  | "canViewTeamData"
  | "canClone"
  | "canShare"
  | "canImport"
  | "canExport"
  | "canCustomizeColumns"
  | "canCustomizeLayout"
  | "canUploadAttachment"
  | "canDeleteAttachment"
  | "canCreateActivity"
  | "canCreateTask";

const PERM_COLUMNS: { key: PermKey; label: string }[] = [
  { key: "allowView", label: "View" },
  { key: "allowAdd", label: "Add" },
  { key: "allowEdit", label: "Edit" },
  { key: "allowDelete", label: "Delete" },
  { key: "allowPrint", label: "Print" },
  // Unused in EthicsFieldForce — uncomment when needed:
  // { key: "canAmend", label: "Amend" },
  // { key: "canViewAllData", label: "View All" },
  // { key: "canViewOwnData", label: "View Own" },
  // { key: "canViewTeamData", label: "View Team" },
  // { key: "canClone", label: "Clone" },
  // { key: "canShare", label: "Share" },
  // { key: "canImport", label: "Import" },
  // { key: "canExport", label: "Export" },
  // { key: "canCustomizeColumns", label: "Cols" },
  // { key: "canCustomizeLayout", label: "Layout" },
  // { key: "canUploadAttachment", label: "Upload" },
  // { key: "canDeleteAttachment", label: "Del File" },
  // { key: "canCreateActivity", label: "Activity" },
  // { key: "canCreateTask", label: "Task" },
];

function flattenMenuForms(items: WebMenuItem[]): { formId: number; label: string }[] {
  const seen = new Set<number>();
  const result: { formId: number; label: string }[] = [];
  const walk = (nodes: WebMenuItem[]) => {
    for (const node of nodes) {
      if (node.children?.length) {
        walk(node.children);
      } else if (node.formId > 0 && !seen.has(node.formId)) {
        seen.add(node.formId);
        result.push({ formId: node.formId, label: node.menuText });
      }
    }
  };
  walk(items);
  return result.sort((a, b) => a.label.localeCompare(b.label));
}

function isRowAllChecked(item: UserRoleDetailItem): boolean {
  return PERM_COLUMNS.every((c) => Boolean(item[c.key]));
}

export default function AddUserRoles({
  isOpen,
  onClose,
  recordIdToEdit,
  selectedRow = null,
  onSaveSuccess,
  onSaveError,
  isViewMode = false,
  isCloneMode = false,
  addSettings = [],
}: AddUserRolesProps) {
  const { user } = useAuth();
  const { menuItems } = useMenu();
  const currentUserId = Number(
    (user as Record<string, unknown> | null)?.userID ??
    (user as Record<string, unknown> | null)?.userId ??
    1
  );

  const [activeTab, setActiveTab] = useState<"menu" | "control" | "data">("menu");
  const [formData, setFormData] = useState<Record<string, unknown>>(DEFAULT_FORM);
  const [roleDetails, setRoleDetails] = useState<UserRoleDetailItem[]>([]);
  const [dataAccess, setDataAccess] = useState<UserRoleDataAccessItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [collapsedGroups, setCollapsedGroups] = useState<Record<number, boolean>>({});
  const [activePreviewFormId, setActivePreviewFormId] = useState<number | null>(null);

  const formOptions = useMemo(() => flattenMenuForms(menuItems), [menuItems]);
  const [selectedFormId, setSelectedFormId] = useState<number>(0);
  const [selectedPageName, setSelectedPageName] = useState<"ADD" | "LIST">("ADD");
  const [roleControlFields, setRoleControlFields] = useState<ControlSettingItem[]>([]);
  const [loadingRoleControls, setLoadingRoleControls] = useState(false);
  const [savingRoleControls, setSavingRoleControls] = useState(false);

  const udfSettings = useMemo(
    () => addSettings.filter((s) => s.isUserDefinedField || s.fieldName.startsWith("UDF_")),
    [addSettings]
  );

  useTransactionUdfFormulas(addSettings, formData, setFormData);

  useEffect(() => {
    if (isOpen && !selectedFormId && formOptions.length > 0) {
      setSelectedFormId(formOptions[0].formId);
    }
  }, [isOpen, formOptions, selectedFormId]);

  useEffect(() => {
    if (!isOpen) return;
    setActiveTab("menu");
    setCollapsedGroups({});

    const targetId = recordIdToEdit ?? 0;
    if (!recordIdToEdit) {
      setFormData(DEFAULT_FORM);
    } else if (selectedRow) {
      setFormData({
        roleId: isCloneMode ? 0 : Number(selectedRow.roleId ?? recordIdToEdit),
        roleName: isCloneMode
          ? `${String(selectedRow.roleName ?? "")} (Copy)`.trim()
          : String(selectedRow.roleName ?? ""),
        isActive: Boolean(selectedRow.isActive ?? true),
        userTypeId: Number(selectedRow.userTypeId ?? 1),
        defaultDashboardFormId: Number(selectedRow.defaultDashboardFormId ?? 0),
        mobileFavoriteMenuIds: String(selectedRow.mobileFavoriteMenuIds ?? ""),
      });
    }

    let cancelled = false;
    setLoading(true);
    Promise.all([
      userRolesGetById(targetId),
      recordIdToEdit
        ? loadHeaderUdfValues({
          tableName: "UserRole",
          keyColumnName: "UserRoleId",
          keyId: recordIdToEdit,
          settings: addSettings,
        })
        : Promise.resolve({}),
    ])
      .then(([res, udfValues]) => {
        if (cancelled) return;
        const data = (
          res && typeof res === "object" && "data" in res
            ? (res as { data?: Record<string, unknown> }).data
            : res
        ) as Record<string, unknown> | undefined;

        if (data) {
          if (recordIdToEdit) {
            const baseName = String(data.roleName ?? selectedRow?.roleName ?? "");
            const favStr = String(
              data.mobileFavoriteMenuIds ?? selectedRow?.mobileFavoriteMenuIds ?? ""
            );
            setFormData({
              ...udfValues,
              roleId: isCloneMode ? 0 : Number(data.roleId ?? recordIdToEdit),
              roleName: isCloneMode ? `${baseName} (Copy)`.trim() : baseName,
              isActive: Boolean(data.isActive ?? selectedRow?.isActive ?? true),
              userTypeId: Number(data.userTypeId ?? selectedRow?.userTypeId ?? 1),
              defaultDashboardFormId: Number(
                data.defaultDashboardFormId ?? selectedRow?.defaultDashboardFormId ?? 0
              ),
              mobileFavoriteMenuIds: favStr,
            });
            if (!isCloneMode) {
              try {
                localStorage.setItem(`ff_role_fav_menus_${recordIdToEdit}`, favStr);
                window.dispatchEvent(
                  new CustomEvent("ff_favorite_menus_updated", {
                    detail: { roleId: recordIdToEdit, ids: favStr },
                  })
                );
              } catch {
                // ignore storage errors
              }
            }
          }
          const details = Array.isArray(data.userRoleDetails)
            ? (data.userRoleDetails as UserRoleDetailItem[])
            : [];
          setRoleDetails(details);
          const da = Array.isArray(data.userRoleDataAccess)
            ? (data.userRoleDataAccess as UserRoleDataAccessItem[])
            : [];
          setDataAccess(da);
        }
      })
      .catch(() => {
        if (!cancelled && recordIdToEdit && !selectedRow) {
          onSaveError("Failed to load user role details.");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [isOpen, recordIdToEdit, selectedRow, onSaveError, addSettings, isCloneMode]);

  useEffect(() => {
    if (!isOpen || activeTab !== "control" || !selectedFormId) return;
    let cancelled = false;
    setLoadingRoleControls(true);
    controlSettingService
      .get(selectedFormId, 0, selectedPageName, recordIdToEdit ?? 0)
      .then((res) => {
        if (cancelled) return;
        const list = Array.isArray(res?.data) ? res.data : [];
        setRoleControlFields(
          list.filter((f) => !["section", "tab"].includes((f.controlType || "").toLowerCase()))
        );
      })
      .catch(() => {
        if (!cancelled) setRoleControlFields([]);
      })
      .finally(() => {
        if (!cancelled) setLoadingRoleControls(false);
      });

    return () => {
      cancelled = true;
    };
  }, [isOpen, activeTab, selectedFormId, selectedPageName, recordIdToEdit]);

  const handleFieldChange = (name: string, value: unknown) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // Build parent-child structure for Access Rights Matrix & Visual Menu Hierarchy
  const { visibleMatrixRows, parentFormIds, groupedHierarchy } = useMemo(() => {
    const parentIdsWithChildren = new Set<number>();
    const formIdsSet = new Set(roleDetails.map((d) => d.formId));

    roleDetails.forEach((d) => {
      if (d.parentId > 1 && formIdsSet.has(d.parentId)) {
        parentIdsWithChildren.add(d.parentId);
      }
    });

    const rows: { item: UserRoleDetailItem; idx: number; isParent: boolean; isChild: boolean }[] = [];
    roleDetails.forEach((item, idx) => {
      const isChild = item.parentId > 1 && formIdsSet.has(item.parentId);
      const isParent = parentIdsWithChildren.has(item.formId);
      if (isChild && collapsedGroups[item.parentId]) {
        return;
      }
      rows.push({ item, idx, isParent, isChild });
    });

    const parents = roleDetails.filter((d) => !(d.parentId > 1 && formIdsSet.has(d.parentId)));
    const childrenByParent = new Map<number, UserRoleDetailItem[]>();
    roleDetails.forEach((d) => {
      if (d.parentId > 1 && formIdsSet.has(d.parentId)) {
        const list = childrenByParent.get(d.parentId) ?? [];
        list.push(d);
        childrenByParent.set(d.parentId, list);
      }
    });

    return {
      visibleMatrixRows: rows,
      parentFormIds: parentIdsWithChildren,
      groupedHierarchy: parents.map((p) => ({
        parent: p,
        children: childrenByParent.get(p.formId) ?? [],
      })),
    };
  }, [roleDetails, collapsedGroups]);

  const setAllPermsOnItem = (item: UserRoleDetailItem, val: boolean): UserRoleDetailItem => {
    const updated: UserRoleDetailItem = { ...item, allowRights: val };
    for (const col of PERM_COLUMNS) {
      updated[col.key] = val;
    }
    return updated;
  };

  const toggleMenuPerm = (idx: number, key: PermKey) => {
    if (isViewMode) return;
    setRoleDetails((prev) =>
      prev.map((item, i) => {
        if (i !== idx) return item;
        const nextVal = !item[key];
        const nextItem: UserRoleDetailItem = { ...item, [key]: nextVal };
        nextItem.allowRights = PERM_COLUMNS.some((c) => Boolean(nextItem[c.key]));
        return nextItem;
      })
    );
  };

  const toggleRowAll = (idx: number) => {
    if (isViewMode) return;
    setRoleDetails((prev) => {
      const target = prev[idx];
      if (!target) return prev;
      const nextVal = !isRowAllChecked(target);

      // If parent group, toggle its children too
      const isParent = parentFormIds.has(target.formId);
      return prev.map((item, i) => {
        if (i === idx || (isParent && item.parentId === target.formId)) {
          return setAllPermsOnItem(item, nextVal);
        }
        return item;
      });
    });
  };

  const allGlobalChecked = useMemo(
    () => roleDetails.length > 0 && roleDetails.every(isRowAllChecked),
    [roleDetails]
  );

  const toggleAllGlobal = () => {
    if (isViewMode || roleDetails.length === 0) return;
    const nextVal = !allGlobalChecked;
    setRoleDetails((prev) => prev.map((item) => setAllPermsOnItem(item, nextVal)));
  };

  const toggleColumnAll = (key: PermKey) => {
    if (isViewMode || roleDetails.length === 0) return;
    const allChecked = roleDetails.every((r) => Boolean(r[key]));
    const nextVal = !allChecked;
    setRoleDetails((prev) =>
      prev.map((item) => {
        const nextItem: UserRoleDetailItem = { ...item, [key]: nextVal };
        nextItem.allowRights = PERM_COLUMNS.some((c) => Boolean(nextItem[c.key]));
        return nextItem;
      })
    );
  };

  const handleSaveRoleControls = async () => {
    if (!recordIdToEdit) {
      onSaveError("Please save the role first before configuring Control Setting Role.");
      return;
    }
    setSavingRoleControls(true);
    try {
      const payload = roleControlFields.map((f) => ({
        userRoleId: recordIdToEdit,
        controlSettingMasterId: f.controlSettingMasterId > 0 ? f.controlSettingMasterId : null,
        controlSettingClientId: f.controlSettingClientId && f.controlSettingClientId > 0 ? f.controlSettingClientId : null,
        isVisible: Boolean(f.isVisible),
        isEditable: Boolean(f.isEditable),
        userId: currentUserId,
      }));
      const res = await controlSettingService.saveRoleOverrides(payload);
      if (res.code === 200) {
        invalidateControlSettingsCache(selectedFormId);
        onSaveSuccess(res.message || "Control Setting Role saved successfully.");
      } else {
        onSaveError(res.message || "Failed to save Control Setting Role.");
      }
    } catch {
      onSaveError("Failed to save Control Setting Role.");
    } finally {
      setSavingRoleControls(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (isViewMode) return;

    if (activeTab === "control") {
      await handleSaveRoleControls();
      return;
    }

    if (addSettings.length > 0) {
      const check = validateUdfForm(formData, addSettings);
      if (!check.isValid) {
        onSaveError(check.firstError || "Please fill required fields");
        return;
      }
    }

    const roleName = String(formData.roleName ?? "").trim();
    if (!roleName) {
      onSaveError("Role Name is required.");
      return;
    }

    setSaving(true);
    try {
      const res = await userRolesInsertUpdate({
        roleId: isCloneMode ? 0 : Number(formData.roleId ?? recordIdToEdit ?? 0),
        roleName,
        isActive: Boolean(formData.isActive ?? true),
        userTypeId: Number(formData.userTypeId ?? 1),
        defaultDashboardFormId: Number(formData.defaultDashboardFormId ?? 0),
        mobileFavoriteMenuIds: String(formData.mobileFavoriteMenuIds ?? ""),
        userRoleDetails: roleDetails,
        userRoleDataAccess: dataAccess,
      });
      const resObj = (res ?? {}) as { code?: number; message?: string; data?: unknown };
      if (resObj.code && resObj.code !== 200) {
        onSaveError(resObj.message || "Failed to save user role.");
        return;
      }
      const savedId = Number(resObj.data ?? formData.roleId ?? recordIdToEdit ?? 0);
      if (savedId > 0) {
        const favStr = String(formData.mobileFavoriteMenuIds ?? "");
        try {
          localStorage.setItem(`ff_role_fav_menus_${savedId}`, favStr);
          window.dispatchEvent(
            new CustomEvent("ff_favorite_menus_updated", {
              detail: { roleId: savedId, ids: favStr },
            })
          );
        } catch {
          // ignore storage errors
        }
        await saveHeaderUdfValues({
          tableName: "UserRole",
          keyColumnName: "UserRoleId",
          keyId: savedId,
          settings: addSettings,
          formData,
          userId: currentUserId,
        });
      }
      onSaveSuccess(resObj.message || "User Role saved successfully.");
    } catch (err: unknown) {
      const msg =
        err && typeof err === "object" && "message" in err
          ? String((err as { message: unknown }).message)
          : "Failed to save user role.";
      onSaveError(msg);
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen) return null;

  const pageTitle = isViewMode
    ? "View User Role Management"
    : isCloneMode
      ? "Clone User Role Management"
      : recordIdToEdit
        ? "Edit User Role Management"
        : "Add User Role Management";

  const isActive = Boolean(formData.isActive ?? true);

  return (
    <form id="add-userRoles-form" onSubmit={handleSubmit} className="space-y-2">
      {/* Top Page Header Bar */}
      <div className="bg-white dark:bg-slate-900 border border-line dark:border-slate-800 rounded-2xl px-4 py-3 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-secondary-body dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            <FontAwesomeIcon icon={faArrowLeft} className="text-[11px]" />
            <span>Back</span>
          </button>
          <div className="h-4 w-px bg-line dark:bg-slate-700" />
          <div className="flex flex-wrap items-baseline gap-2 min-w-0">
            <h1 className="text-base font-bold text-secondary dark:text-white truncate">
              {pageTitle}
            </h1>
            <span className="text-xs text-secondary-sub dark:text-slate-400">
              Configure access levels and menu permissions.
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-xl border border-line dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-secondary-body dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition"
          >
            {isViewMode ? "Close" : "Cancel"}
          </button>
          {!isViewMode && (
            <button
              type="submit"
              disabled={saving || savingRoleControls || loading}
              className="px-5 py-1.5 rounded-xl bg-primary hover:bg-primary-hover text-white text-xs font-semibold inline-flex items-center gap-1.5 shadow-xs disabled:opacity-60 transition"
            >
              <FontAwesomeIcon
                icon={saving || savingRoleControls ? faSpinner : faSave}
                spin={saving || savingRoleControls}
              />
              <span>
                {saving || savingRoleControls
                  ? "Saving..."
                  : activeTab === "control"
                    ? "Save Control Rights"
                    : "Save"}
              </span>
            </button>
          )}
        </div>
      </div>

      {/* Role Name & Status Strip */}
      <div className="bg-white dark:bg-slate-900 border border-line dark:border-slate-800 rounded-2xl px-4 py-3 shadow-xs space-y-2">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-start">
          <FormInput
            id="txtRoleName"
            name="roleName"
            label="Role Name"
            required
            value={String(formData.roleName ?? "")}
            disabled={isViewMode}
            onChange={(val) => handleFieldChange("roleName", val)}
            placeholder="Enter role name"
          />

          <FormSelect
            id="ddlUserType"
            name="userTypeId"
            label="User Type"
            required
            value={Number(formData.userTypeId ?? 1)}
            disabled={isViewMode}
            options={USER_TYPE_OPTIONS.map((opt) => ({
              value: opt.value,
              label: opt.label,
            }))}
            onChange={(val) => handleFieldChange("userTypeId", Number(val))}
          />

          <FormSelect
            id="ddlDefaultDashboard"
            name="defaultDashboardFormId"
            label="Default Dashboard"
            value={Number(formData.defaultDashboardFormId ?? 0)}
            disabled={isViewMode}
            placeholder="-- Default --"
            options={[
              { value: 0, label: "-- Default --" },
              ...formOptions.map((opt) => ({
                value: opt.formId,
                label: opt.label,
              })),
            ]}
            onChange={(val) => handleFieldChange("defaultDashboardFormId", Number(val))}
          />

          <FormRadio
            name="roleStatus"
            label="Status"
            value={isActive ? "active" : "inactive"}
            disabled={isViewMode}
            options={[
              { value: "active", label: "Active" },
              { value: "inactive", label: "Inactive" },
            ]}
            onChange={(val) => handleFieldChange("isActive", val === "active")}
          />
        </div>

        {udfSettings.length > 0 && (
          <div className="pt-2 border-t border-line/70 dark:border-slate-800">
            <DynamicFormLayout
              settings={udfSettings}
              formData={formData}
              isViewMode={isViewMode}
              onChange={handleFieldChange}
            />
          </div>
        )}
      </div>

      {/* Underline Tabs */}
      <div className="flex items-center gap-6 border-b border-line dark:border-slate-800 px-2">
        <button
          type="button"
          onClick={() => setActiveTab("menu")}
          className={`pb-2.5 text-xs font-semibold border-b-2 transition ${activeTab === "menu"
            ? "border-primary text-primary dark:text-sky-400"
            : "border-transparent text-secondary-sub hover:text-secondary dark:text-slate-400"
            }`}
        >
          Menu Permissions
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("control")}
          className={`pb-2.5 text-xs font-semibold border-b-2 transition ${activeTab === "control"
            ? "border-primary text-primary dark:text-sky-400"
            : "border-transparent text-secondary-sub hover:text-secondary dark:text-slate-400"
            }`}
        >
          Control Setting Role
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("data")}
          className={`pb-2.5 text-xs font-semibold border-b-2 transition ${activeTab === "data"
            ? "border-primary text-primary dark:text-sky-400"
            : "border-transparent text-secondary-sub hover:text-secondary dark:text-slate-400"
            }`}
        >
          Data Access
        </button>
      </div>

      {loading ? (
        <div className="bg-white dark:bg-slate-900 border border-line dark:border-slate-800 rounded-2xl py-16 text-center text-xs text-secondary-sub">
          <FontAwesomeIcon icon={faSpinner} spin className="mr-2 text-primary" />
          Loading role permissions...
        </div>
      ) : activeTab === "menu" ? (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
          {/* Left: Access Rights Matrix */}
          <div className="xl:col-span-9 bg-white dark:bg-slate-900 border border-line dark:border-slate-800 rounded-2xl shadow-xs overflow-hidden">
            <div className="px-4 py-3 border-b border-line dark:border-slate-800 flex items-center justify-between">
              <h2 className="text-sm font-bold text-secondary dark:text-white">
                Access Rights Matrix
              </h2>
              <span className="text-[11px] text-secondary-sub dark:text-slate-400">
                {roleDetails.filter((r) => r.allowView).length} of {roleDetails.length} menus visible
              </span>
            </div>

            <div className="max-h-[calc(100vh-310px)] overflow-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="sticky top-0 z-10 bg-slate-50 dark:bg-slate-800/95 text-secondary-sub border-b border-line dark:border-slate-800">
                  <tr>
                    <th className="px-4 py-2.5 font-semibold min-w-[240px]">Menu / Module Name</th>
                    <th className="px-3 py-2.5 font-semibold text-center w-16">All</th>
                    {PERM_COLUMNS.map((col) => (
                      <th key={col.key} className="px-3 py-2.5 font-semibold text-center w-20">
                        {col.label}
                      </th>
                    ))}
                  </tr>
                  {roleDetails.length > 0 && (
                    <tr className="bg-slate-100/80 dark:bg-slate-800/70 border-b border-line dark:border-slate-700">
                      <td className="px-4 py-2 font-semibold text-secondary dark:text-slate-200">
                        Select All
                      </td>
                      <td className="px-3 py-2 text-center">
                        <input
                          type="checkbox"
                          checked={allGlobalChecked}
                          disabled={isViewMode}
                          onChange={toggleAllGlobal}
                          className="h-4 w-4 rounded border-slate-300 text-primary focus:ring-primary cursor-pointer"
                        />
                      </td>
                      {PERM_COLUMNS.map((col) => {
                        const colChecked = roleDetails.every((r) => Boolean(r[col.key]));
                        return (
                          <td key={col.key} className="px-3 py-2 text-center">
                            <input
                              type="checkbox"
                              checked={colChecked}
                              disabled={isViewMode}
                              onChange={() => toggleColumnAll(col.key)}
                              className="h-4 w-4 rounded border-slate-300 text-primary focus:ring-primary cursor-pointer"
                            />
                          </td>
                        );
                      })}
                    </tr>
                  )}
                </thead>
                <tbody className="divide-y divide-line/70 dark:divide-slate-800">
                  {visibleMatrixRows.length === 0 ? (
                    <tr>
                      <td colSpan={PERM_COLUMNS.length + 2} className="px-4 py-10 text-center text-secondary-hint">
                        No menu items found.
                      </td>
                    </tr>
                  ) : (
                    visibleMatrixRows.map(({ item, idx, isParent, isChild }) => {
                      const isSelected = activePreviewFormId === item.formId;
                      return (
                        <tr
                          key={`${item.formId}-${item.menuType}-${idx}`}
                          onClick={() => setActivePreviewFormId(item.formId)}
                          className={`transition cursor-pointer ${isSelected
                            ? "bg-primary/5 dark:bg-sky-950/30"
                            : isParent
                              ? "bg-slate-50/70 dark:bg-slate-800/30 hover:bg-slate-100/70 dark:hover:bg-slate-800/50"
                              : "hover:bg-slate-50/80 dark:hover:bg-slate-800/30"
                            }`}
                        >
                          <td className="px-4 py-2 text-secondary dark:text-slate-200">
                            <div className={`flex items-center gap-2 ${isChild ? "pl-6" : ""}`}>
                              {isParent ? (
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setCollapsedGroups((prev) => ({
                                      ...prev,
                                      [item.formId]: !prev[item.formId],
                                    }));
                                  }}
                                  className="w-4 h-4 inline-flex items-center justify-center text-secondary-sub hover:text-primary"
                                >
                                  <FontAwesomeIcon
                                    icon={collapsedGroups[item.formId] ? faChevronRight : faChevronDown}
                                    className="text-[10px]"
                                  />
                                </button>
                              ) : (
                                <span className="w-1.5 h-1.5 rounded-full bg-slate-300 dark:bg-slate-600 shrink-0" />
                              )}
                              <span className={isParent ? "font-semibold" : "font-medium"}>
                                {item.menuText}
                              </span>
                            </div>
                          </td>
                          <td className="px-3 py-2 text-center" onClick={(e) => e.stopPropagation()}>
                            <input
                              type="checkbox"
                              checked={isRowAllChecked(item)}
                              disabled={isViewMode}
                              onChange={() => toggleRowAll(idx)}
                              className="h-4 w-4 rounded border-slate-300 text-primary focus:ring-primary cursor-pointer"
                            />
                          </td>
                          {PERM_COLUMNS.map((col) => (
                            <td key={col.key} className="px-3 py-2 text-center" onClick={(e) => e.stopPropagation()}>
                              <input
                                type="checkbox"
                                checked={Boolean(item[col.key])}
                                disabled={isViewMode}
                                onChange={() => toggleMenuPerm(idx, col.key)}
                                className="h-4 w-4 rounded border-slate-300 text-primary focus:ring-primary cursor-pointer"
                              />
                            </td>
                          ))}
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Right: Visual Menu Hierarchy Preview + Mobile Favorites */}
          <div className="xl:col-span-3 bg-white dark:bg-slate-900 border border-line dark:border-slate-800 rounded-2xl shadow-xs overflow-hidden">
            <div className="px-4 py-3 border-b border-line dark:border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FontAwesomeIcon icon={faSitemap} className="text-primary text-xs" />
                <h3 className="text-xs font-bold text-secondary dark:text-white">
                  Visual Menu Hierarchy
                </h3>
              </div>
              <span className="text-[10px] font-medium text-secondary-hint">Preview</span>
            </div>

            {(() => {
              const favIds = String(formData.mobileFavoriteMenuIds ?? "")
                .split(",")
                .map((s) => Number(s.trim()))
                .filter((n) => n > 0)
                .slice(0, 2);

              const menuLabelMap = new Map<number, string>();
              roleDetails.forEach((d) => {
                if (!menuLabelMap.has(d.formId)) menuLabelMap.set(d.formId, d.menuText);
              });

              const toggleFav = (fId: number) => {
                if (isViewMode) return;
                const exists = favIds.includes(fId);
                let next: number[];
                if (exists) {
                  next = favIds.filter((id) => id !== fId);
                } else if (favIds.length < 2) {
                  next = [...favIds, fId];
                } else {
                  return;
                }
                handleFieldChange("mobileFavoriteMenuIds", next.join(","));
              };

              return (
                <>
                  {/* Mobile Favorites (Max 2) */}
                  <div className="px-3 py-2.5 border-b border-line dark:border-slate-800 bg-amber-50/40 dark:bg-amber-950/15 space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <FontAwesomeIcon icon={faStar} className="text-amber-500 text-[11px]" />
                        <span className="text-[11px] font-bold text-secondary dark:text-slate-100">
                          Mobile Favorites
                        </span>
                        <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-300">
                          {favIds.length}/2
                        </span>
                      </div>
                      <span className="text-[10px] text-secondary-hint">Max 2</span>
                    </div>

                    {favIds.length === 0 ? (
                      <p className="text-[10px] text-secondary-hint">
                        Click ☆ on any menu below to pin up to 2 mobile shortcuts.
                      </p>
                    ) : (
                      <div className="flex flex-wrap gap-1.5">
                        {favIds.map((fId, idx) => (
                          <span
                            key={`fav-chip-${fId}`}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-white dark:bg-slate-800 border border-amber-200 dark:border-amber-800/60 text-[11px] font-medium text-secondary dark:text-slate-200 shadow-2xs"
                          >
                            <FontAwesomeIcon icon={faStar} className="text-amber-400 text-[9px]" />
                            <span className="text-amber-600 dark:text-amber-400 font-bold">
                              #{idx + 1}
                            </span>
                            <span className="truncate max-w-[125px]">
                              {menuLabelMap.get(fId) ?? `Form #${fId}`}
                            </span>
                            {!isViewMode && (
                              <button
                                type="button"
                                onClick={() => toggleFav(fId)}
                                className="text-slate-400 hover:text-rose-500 ml-0.5"
                                title="Remove favorite"
                              >
                                <FontAwesomeIcon icon={faXmark} className="text-[10px]" />
                              </button>
                            )}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="p-3 max-h-[calc(100vh-380px)] overflow-y-auto space-y-1.5">
                    {groupedHierarchy.length === 0 ? (
                      <p className="text-xs text-secondary-hint text-center py-6">No hierarchy items.</p>
                    ) : (
                      groupedHierarchy.map(({ parent, children }, pIdx) => (
                        <div key={`tree-${parent.formId}-${parent.menuType}-${pIdx}`} className="space-y-0.5">
                          <button
                            type="button"
                            onClick={() => setActivePreviewFormId(parent.formId)}
                            className={`w-full flex items-center gap-2 px-2 py-1 rounded-lg text-left text-xs transition ${activePreviewFormId === parent.formId
                              ? "bg-primary/10 text-primary font-semibold"
                              : parent.allowView
                                ? "text-secondary dark:text-slate-100 font-semibold hover:bg-slate-50 dark:hover:bg-slate-800"
                                : "text-secondary-hint hover:bg-slate-50 dark:hover:bg-slate-800"
                              }`}
                          >
                            <span
                              className={`w-2 h-2 rounded-full shrink-0 ${parent.allowView ? "bg-primary" : "bg-slate-300 dark:bg-slate-600"
                                }`}
                            />
                            <span className="truncate">{parent.menuText}</span>
                          </button>
                          {children.length > 0 && (
                            <div className="pl-5 space-y-0.5 border-l border-line/70 dark:border-slate-800 ml-3">
                              {children.map((ch, cIdx) => {
                                const isFav = favIds.includes(ch.formId);
                                const canPin = !isViewMode && (isFav || favIds.length < 2);
                                return (
                                  <div
                                    key={`tree-ch-${ch.formId}-${ch.menuType}-${cIdx}`}
                                    className="flex items-center gap-1"
                                  >
                                    <button
                                      type="button"
                                      onClick={() => setActivePreviewFormId(ch.formId)}
                                      className={`flex-1 min-w-0 flex items-center gap-2 px-2 py-1 rounded-lg text-left text-[11px] transition ${activePreviewFormId === ch.formId
                                        ? "bg-primary/10 text-primary font-semibold"
                                        : ch.allowView
                                          ? "text-secondary-body dark:text-slate-300 font-medium hover:bg-slate-50 dark:hover:bg-slate-800"
                                          : "text-secondary-hint hover:bg-slate-50 dark:hover:bg-slate-800"
                                        }`}
                                    >
                                      <span
                                        className={`w-1.5 h-1.5 rounded-full shrink-0 ${ch.allowView ? "bg-emerald-500" : "bg-slate-300 dark:bg-slate-700"
                                          }`}
                                      />
                                      <span className="truncate">{ch.menuText}</span>
                                    </button>
                                    <button
                                      type="button"
                                      disabled={!canPin}
                                      onClick={() => toggleFav(ch.formId)}
                                      title={
                                        isFav
                                          ? "Remove from Mobile Favorites"
                                          : favIds.length >= 2
                                            ? "Maximum 2 Mobile Favorites allowed"
                                            : "Pin to Mobile Favorites"
                                      }
                                      className={`p-1 rounded transition shrink-0 ${isFav
                                        ? "text-amber-500 hover:text-amber-600"
                                        : canPin
                                          ? "text-slate-300 hover:text-amber-400 dark:text-slate-600"
                                          : "text-slate-200 dark:text-slate-700 cursor-not-allowed"
                                        }`}
                                    >
                                      <FontAwesomeIcon icon={faStar} className="text-[11px]" />
                                    </button>
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </>
              );
            })()}
          </div>
        </div>
      ) : activeTab === "control" ? (
        /* Control Setting Role Tab */
        <div className="bg-white dark:bg-slate-900 border border-line dark:border-slate-800 rounded-2xl p-2 shadow-xs space-y-2">
          {!recordIdToEdit && (
            <p className="text-xs text-amber-700 bg-amber-50 dark:bg-amber-950/40 dark:text-amber-300 px-3 py-2 rounded-xl border border-amber-200 dark:border-amber-900">
              Save the role first, then edit it to configure role-wise field visibility and editability.
            </p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5 flex-1">
              <select
                value={selectedFormId}
                onChange={(e) => setSelectedFormId(Number(e.target.value))}
                className="min-w-[260px] rounded-xl border border-line dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800 px-3 py-1.5 text-xs font-medium"
              >
                {formOptions.map((opt) => (
                  <option key={opt.formId} value={opt.formId}>
                    {opt.label} (#{opt.formId})
                  </option>
                ))}
              </select>

              <div className="inline-flex rounded-xl border border-line dark:border-slate-700 p-0.5 bg-slate-50 dark:bg-slate-800">
                {(["ADD", "LIST"] as const).map((pg) => (
                  <button
                    key={pg}
                    type="button"
                    onClick={() => setSelectedPageName(pg)}
                    className={`px-3.5 py-1 rounded-lg text-xs font-semibold transition ${selectedPageName === pg
                      ? "bg-primary text-white shadow-xs"
                      : "text-secondary-sub hover:text-primary"
                      }`}
                  >
                    {pg}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="max-h-[calc(100vh-360px)] overflow-auto border border-line dark:border-slate-800 rounded-xl">
            <table className="w-full text-left text-xs">
              <thead className="sticky top-0 bg-slate-50 dark:bg-slate-800 text-secondary-sub border-b border-line dark:border-slate-800">
                <tr>
                  <th className="px-4 py-2.5 font-semibold">Field</th>
                  <th className="px-4 py-2.5 font-semibold">Section</th>
                  <th className="px-4 py-2.5 font-semibold text-center w-24">Visible</th>
                  <th className="px-4 py-2.5 font-semibold text-center w-24">Editable</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line/70 dark:divide-slate-800">
                {loadingRoleControls ? (
                  <tr>
                    <td colSpan={4} className="px-4 py-10 text-center text-secondary-sub">
                      <FontAwesomeIcon icon={faSpinner} spin className="mr-1.5 text-primary" />
                      Loading fields...
                    </td>
                  </tr>
                ) : roleControlFields.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-4 py-10 text-center text-secondary-hint">
                      No fields configured for this form ({selectedPageName}).
                    </td>
                  </tr>
                ) : (
                  roleControlFields.map((field, idx) => (
                    <tr
                      key={`${field.controlSettingMasterId}-${field.controlSettingClientId}-${field.fieldName}`}
                      className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30"
                    >
                      <td className="px-4 py-2 font-medium text-secondary dark:text-slate-200">
                        {field.fieldCaption || field.fieldName}
                      </td>
                      <td className="px-4 py-2 text-secondary-sub">{field.sectionName}</td>
                      <td className="px-4 py-2 text-center">
                        <input
                          type="checkbox"
                          checked={Boolean(field.isVisible)}
                          disabled={isViewMode || !recordIdToEdit}
                          onChange={(e) =>
                            setRoleControlFields((prev) =>
                              prev.map((item, i) =>
                                i === idx ? { ...item, isVisible: e.target.checked } : item
                              )
                            )
                          }
                          className="h-4 w-4 rounded border-slate-300 text-primary focus:ring-primary cursor-pointer"
                        />
                      </td>
                      <td className="px-4 py-2 text-center">
                        <input
                          type="checkbox"
                          checked={Boolean(field.isEditable)}
                          disabled={isViewMode || !recordIdToEdit || selectedPageName === "LIST"}
                          onChange={(e) =>
                            setRoleControlFields((prev) =>
                              prev.map((item, i) =>
                                i === idx ? { ...item, isEditable: e.target.checked } : item
                              )
                            )
                          }
                          className="h-4 w-4 rounded border-slate-300 text-primary focus:ring-primary cursor-pointer"
                        />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* Data Access Tab (Dashboard Components) */
        <div className="bg-white dark:bg-slate-900 border border-line dark:border-slate-800 rounded-2xl p-2 shadow-xs space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line dark:border-slate-800 pb-3">
            <div>
              <h2 className="text-sm font-bold text-secondary dark:text-white">
                Dashboard Component Access
              </h2>
              <p className="text-[11px] text-secondary-sub dark:text-slate-400">
                Select which dashboard components this role can view.
              </p>
            </div>
            {dataAccess.length > 0 && (
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-secondary dark:text-slate-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={dataAccess.every((d) => d.hasAccess)}
                  disabled={isViewMode}
                  onChange={(e) => {
                    const checked = e.target.checked;
                    setDataAccess((prev) => prev.map((d) => ({ ...d, hasAccess: checked })));
                  }}
                  className="h-4 w-4 rounded border-slate-300 text-primary focus:ring-primary cursor-pointer"
                />
                <span>Select All ({dataAccess.filter((d) => d.hasAccess).length}/{dataAccess.length})</span>
              </label>
            )}
          </div>

          {dataAccess.length === 0 ? (
            <div className="py-10 text-center text-xs text-secondary-hint">
              No active dashboard components found.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 max-h-[calc(100vh-360px)] overflow-auto pr-1">
              {dataAccess.map((item, idx) => (
                <label
                  key={`${item.referenceTableId}-${item.referenceRecordId}`}
                  className={`flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl border transition cursor-pointer ${item.hasAccess
                    ? "border-primary/40 bg-primary/5 dark:bg-sky-950/30"
                    : "border-line dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/40"
                    }`}
                >
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-secondary dark:text-slate-200 truncate">
                      {item.recordName}
                    </div>
                    {item.subLabel && (
                      <div className="text-[10px] text-secondary-sub dark:text-slate-400 uppercase">
                        {item.subLabel}
                      </div>
                    )}
                  </div>
                  <input
                    type="checkbox"
                    checked={Boolean(item.hasAccess)}
                    disabled={isViewMode}
                    onChange={(e) =>
                      setDataAccess((prev) =>
                        prev.map((d, i) =>
                          i === idx ? { ...d, hasAccess: e.target.checked } : d
                        )
                      )
                    }
                    className="h-4 w-4 rounded border-slate-300 text-primary focus:ring-primary shrink-0 cursor-pointer"
                  />
                </label>
              ))}
            </div>
          )}
        </div>
      )}
    </form>
  );
}
