import { useState, useEffect, useMemo, type FormEvent } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSave, faSpinner, faShieldHalved, faSliders } from "@fortawesome/free-solid-svg-icons";
import OffCanvas from "../../../../common/components/OffCanvas";
import DynamicFormField, { type FieldDefinition } from "../../../../common/components/forms/DynamicFormField";
import DynamicFormLayout from "../../../../common/components/forms/DynamicFormLayout";
import FormAccordionSection from "../../../../common/components/forms/FormAccordionSection";
import { validateUdfForm } from "../../../../common/utils/udfValidationUtils";
import { useTransactionUdfFormulas } from "../../../../common/hooks/useTransactionUdfFormulas";
import { useAuth } from "../../../../common/hooks/useAuth";
import { useMenu } from "../../../../menucontext";
import type { WebMenuItem } from "../../../../api/services/menuService";
import type { ControlSettingItem } from "../../../../modules/settings/usecontrolsettings/types/ControlSetting.types";
import { controlSettingService } from "../../../../modules/settings/usecontrolsettings/services/ControlSettingService";
import { invalidateControlSettingsCache } from "../../../../modules/settings/usecontrolsettings/hooks/useControlSettings";
import { userRolesGetById, userRolesInsertUpdate } from "../services/UserRolesService";
import type { UserRoleDetailItem } from "../types/UserRoles.types";

interface AddUserRolesProps {
  isOpen: boolean;
  onClose: () => void;
  recordIdToEdit: number | null;
  selectedRow?: Record<string, unknown> | null;
  onSaveSuccess: (message: string) => void;
  onSaveError: (message: string) => void;
  isViewMode?: boolean;
  addSettings?: ControlSettingItem[];
}

const DEFAULT_FORM: Record<string, unknown> = {
  roleId: 0,
  roleName: "",
  isActive: true,
};

const FALLBACK_FIELDS: FieldDefinition[] = [
  { name: "roleName", label: "Role Name", type: "text", required: true },
  { name: "isActive", label: "Is Active", type: "checkbox" },
];

function flattenMenuForms(items: WebMenuItem[]): { formId: number; label: string }[] {
  const result: { formId: number; label: string }[] = [];
  const seen = new Set<number>();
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

export default function AddUserRoles({
  isOpen,
  onClose,
  recordIdToEdit,
  selectedRow = null,
  onSaveSuccess,
  onSaveError,
  isViewMode = false,
  addSettings = [],
}: AddUserRolesProps) {
  const { user } = useAuth();
  const { menuItems } = useMenu();
  const currentUserId = Number(
    (user as Record<string, unknown> | null)?.userID ??
      (user as Record<string, unknown> | null)?.userId ??
      1
  );

  const [activeTab, setActiveTab] = useState<"menu" | "control">("menu");
  const [formData, setFormData] = useState<Record<string, unknown>>(DEFAULT_FORM);
  const [roleDetails, setRoleDetails] = useState<UserRoleDetailItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const formOptions = useMemo(() => flattenMenuForms(menuItems), [menuItems]);
  const [selectedFormId, setSelectedFormId] = useState<number>(0);
  const [selectedPageName, setSelectedPageName] = useState<"ADD" | "LIST">("ADD");
  const [roleControlFields, setRoleControlFields] = useState<ControlSettingItem[]>([]);
  const [loadingRoleControls, setLoadingRoleControls] = useState(false);
  const [savingRoleControls, setSavingRoleControls] = useState(false);

  useTransactionUdfFormulas(addSettings, formData, setFormData);

  useEffect(() => {
    if (!isOpen) return;
    setActiveTab("menu");
    if (!selectedFormId && formOptions.length > 0) {
      setSelectedFormId(formOptions[0].formId);
    }

    const targetId = recordIdToEdit ?? 0;
    if (!recordIdToEdit) {
      setFormData(DEFAULT_FORM);
    } else if (selectedRow) {
      setFormData({
        roleId: Number(selectedRow.roleId ?? recordIdToEdit),
        roleName: String(selectedRow.roleName ?? ""),
        isActive: Boolean(selectedRow.isActive ?? true),
      });
    }

    let cancelled = false;
    setLoading(true);
    userRolesGetById(targetId)
      .then((res) => {
        if (cancelled) return;
        const data = (
          res && typeof res === "object" && "data" in res
            ? (res as { data?: Record<string, unknown> }).data
            : res
        ) as Record<string, unknown> | undefined;

        if (data) {
          if (recordIdToEdit) {
            setFormData({
              roleId: Number(data.roleId ?? recordIdToEdit),
              roleName: String(data.roleName ?? selectedRow?.roleName ?? ""),
              isActive: Boolean(data.isActive ?? selectedRow?.isActive ?? true),
            });
          }
          const details = Array.isArray(data.userRoleDetails)
            ? (data.userRoleDetails as UserRoleDetailItem[])
            : [];
          setRoleDetails(details);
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
  }, [isOpen, recordIdToEdit, selectedRow, onSaveError, formOptions, selectedFormId]);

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

  const toggleMenuPerm = (
    idx: number,
    key: "allowView" | "allowAdd" | "allowEdit" | "allowDelete" | "allowPrint"
  ) => {
    if (isViewMode) return;
    setRoleDetails((prev) =>
      prev.map((item, i) => (i === idx ? { ...item, [key]: !item[key] } : item))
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
        roleId: Number(formData.roleId ?? recordIdToEdit ?? 0),
        roleName,
        isActive: Boolean(formData.isActive ?? true),
        userRoleDetails: roleDetails,
      });
      const resObj = (res ?? {}) as { code?: number; message?: string };
      if (resObj.code && resObj.code !== 200) {
        onSaveError(resObj.message || "Failed to save user role.");
        return;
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

  const title = isViewMode ? "View User Role" : recordIdToEdit ? "Edit User Role" : "Add User Role";

  return (
    <OffCanvas
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg border border-line dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-medium hover:bg-slate-50 dark:hover:bg-slate-700"
          >
            {isViewMode ? "Close" : "Cancel"}
          </button>
          {!isViewMode && (
            <button
              type="submit"
              form="add-userRoles-form"
              disabled={saving || savingRoleControls || loading}
              className="px-4 py-1.5 rounded-lg bg-primary hover:bg-primary-hover text-white text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-60"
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
        </>
      }
    >
      {loading ? (
        <div className="py-10 text-center text-xs text-secondary-sub">
          <FontAwesomeIcon icon={faSpinner} spin className="mr-2 text-primary" />
          Loading...
        </div>
      ) : (
        <form id="add-userRoles-form" onSubmit={handleSubmit} className="space-y-4">
          {addSettings.length > 0 ? (
            <DynamicFormLayout
              settings={addSettings}
              formData={formData}
              isViewMode={isViewMode}
              onChange={handleFieldChange}
            />
          ) : (
            <FormAccordionSection title="General Information" defaultOpen={true}>
              {FALLBACK_FIELDS.map((field) => (
                <DynamicFormField
                  key={field.name}
                  field={field}
                  value={formData[field.name]}
                  disabled={isViewMode}
                  onChange={handleFieldChange}
                />
              ))}
            </FormAccordionSection>
          )}

          <div className="flex items-center gap-2 border-b border-line dark:border-slate-800 pb-2">
            <button
              type="button"
              onClick={() => setActiveTab("menu")}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                activeTab === "menu"
                  ? "bg-primary text-white shadow-sm"
                  : "bg-slate-100 dark:bg-slate-800 text-secondary-body dark:text-slate-300"
              }`}
            >
              <FontAwesomeIcon icon={faShieldHalved} />
              <span>Menu Rights</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("control")}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                activeTab === "control"
                  ? "bg-primary text-white shadow-sm"
                  : "bg-slate-100 dark:bg-slate-800 text-secondary-body dark:text-slate-300"
              }`}
            >
              <FontAwesomeIcon icon={faSliders} />
              <span>Control Setting Role</span>
            </button>
          </div>

          {activeTab === "menu" ? (
            <div className="rounded-xl border border-line dark:border-slate-800 overflow-hidden bg-white dark:bg-slate-900">
              <div className="max-h-72 overflow-y-auto">
                <table className="w-full text-left text-xs">
                  <thead className="sticky top-0 bg-slate-50 dark:bg-slate-800 text-secondary-sub border-b border-line dark:border-slate-800">
                    <tr>
                      <th className="px-3 py-2 font-semibold">Menu / Form</th>
                      <th className="px-2 py-2 font-semibold text-center">View</th>
                      <th className="px-2 py-2 font-semibold text-center">Add</th>
                      <th className="px-2 py-2 font-semibold text-center">Edit</th>
                      <th className="px-2 py-2 font-semibold text-center">Delete</th>
                      <th className="px-2 py-2 font-semibold text-center">Print</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line/70 dark:divide-slate-800">
                    {roleDetails.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="px-3 py-6 text-center text-secondary-hint">
                          No menu items found.
                        </td>
                      </tr>
                    ) : (
                      roleDetails.map((item, idx) => (
                        <tr
                          key={`${item.formId}-${item.menuType}-${idx}`}
                          className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                        >
                          <td className="px-3 py-1.5 font-medium text-secondary dark:text-slate-200">
                            {item.parentId > 1 ? `↳ ${item.menuText}` : item.menuText}
                          </td>
                          {(["allowView", "allowAdd", "allowEdit", "allowDelete", "allowPrint"] as const).map(
                            (permKey) => (
                              <td key={permKey} className="px-2 py-1.5 text-center">
                                <input
                                  type="checkbox"
                                  checked={Boolean(item[permKey])}
                                  disabled={isViewMode}
                                  onChange={() => toggleMenuPerm(idx, permKey)}
                                  className="rounded border-slate-300 text-primary focus:ring-primary"
                                />
                              </td>
                            )
                          )}
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div className="space-y-3 rounded-xl border border-line dark:border-slate-800 p-3 bg-white dark:bg-slate-900">
              {!recordIdToEdit && (
                <p className="text-xs text-amber-600 bg-amber-50 dark:bg-amber-950/40 px-3 py-2 rounded-lg">
                  Save the role first, then edit it to configure role-wise field visibility and editability.
                </p>
              )}

              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={selectedFormId}
                  onChange={(e) => setSelectedFormId(Number(e.target.value))}
                  className="flex-1 min-w-[200px] rounded-lg border border-line dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-1.5 text-xs"
                >
                  {formOptions.map((opt) => (
                    <option key={opt.formId} value={opt.formId}>
                      {opt.label} (#{opt.formId})
                    </option>
                  ))}
                </select>

                <div className="inline-flex rounded-lg border border-line dark:border-slate-700 p-0.5 bg-slate-50 dark:bg-slate-800">
                  {(["ADD", "LIST"] as const).map((pg) => (
                    <button
                      key={pg}
                      type="button"
                      onClick={() => setSelectedPageName(pg)}
                      className={`px-3 py-1 rounded-md text-xs font-semibold transition ${
                        selectedPageName === pg
                          ? "bg-primary text-white"
                          : "text-secondary-sub hover:text-primary"
                      }`}
                    >
                      {pg}
                    </button>
                  ))}
                </div>
              </div>

              <div className="max-h-64 overflow-y-auto border border-line dark:border-slate-800 rounded-lg">
                <table className="w-full text-left text-xs">
                  <thead className="sticky top-0 bg-slate-50 dark:bg-slate-800 text-secondary-sub border-b border-line dark:border-slate-800">
                    <tr>
                      <th className="px-3 py-2 font-semibold">Field</th>
                      <th className="px-3 py-2 font-semibold">Section</th>
                      <th className="px-3 py-2 font-semibold text-center">Visible</th>
                      <th className="px-3 py-2 font-semibold text-center">Editable</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line/70 dark:divide-slate-800">
                    {loadingRoleControls ? (
                      <tr>
                        <td colSpan={4} className="px-3 py-6 text-center text-secondary-sub">
                          <FontAwesomeIcon icon={faSpinner} spin className="mr-1.5 text-primary" />
                          Loading fields...
                        </td>
                      </tr>
                    ) : roleControlFields.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="px-3 py-6 text-center text-secondary-hint">
                          No fields configured for this form ({selectedPageName}).
                        </td>
                      </tr>
                    ) : (
                      roleControlFields.map((field, idx) => (
                        <tr key={`${field.controlSettingMasterId}-${field.controlSettingClientId}-${field.fieldName}`}>
                          <td className="px-3 py-1.5 font-medium text-secondary dark:text-slate-200">
                            {field.fieldCaption || field.fieldName}
                          </td>
                          <td className="px-3 py-1.5 text-secondary-sub">{field.sectionName}</td>
                          <td className="px-3 py-1.5 text-center">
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
                              className="rounded border-slate-300 text-primary focus:ring-primary"
                            />
                          </td>
                          <td className="px-3 py-1.5 text-center">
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
                              className="rounded border-slate-300 text-primary focus:ring-primary"
                            />
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </form>
      )}
    </OffCanvas>
  );
}
