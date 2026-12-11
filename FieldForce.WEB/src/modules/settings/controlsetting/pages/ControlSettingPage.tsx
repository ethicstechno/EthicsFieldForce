import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faHome,
  faLayerGroup,
  faPlus,
  faRotateLeft,
  faSave,
  faSearch,
  faSpinner,
  faXmark,
} from "@fortawesome/free-solid-svg-icons";
import { ToastContainer, type ToastMessage } from "../../../../common/components/Toast";
import { useAuth } from "../../../../common/hooks/useAuth";
import { useMenu } from "../../../../menucontext";
import { MODULE_REGISTRY, resolveMenuPath } from "../../../../common/utils/menuRouteMap";
import { controlSettingService } from "../../usecontrolsettings/services/ControlSettingService";
import { invalidateControlSettingsCache } from "../../usecontrolsettings/hooks/useControlSettings";
import type {
  ControlSettingItem,
  LookupSourceOption,
} from "../../usecontrolsettings/types/ControlSetting.types";
import { flattenMenuForms } from "../components/ControlSettingHelpers";
import ControlSettingSectionCard from "../components/ControlSettingSectionCard";
import AddFieldModal, { type AddModalState } from "../components/AddFieldModal";

export default function ControlSettingPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { user } = useAuth();
  const { menuItems } = useMenu();

  const userId = Number(
    (user as Record<string, unknown> | null)?.userID ??
    (user as Record<string, unknown> | null)?.userId ??
    1
  );
  const userRoleId = Number((user as Record<string, unknown> | null)?.roleId ?? 0);

  const formOptions = useMemo(() => {
    const fromMenu = flattenMenuForms(menuItems);
    if (fromMenu.length > 0) return fromMenu;
    return MODULE_REGISTRY.filter((m) => m.formId).map((m) => ({
      formId: m.formId!,
      label: m.title,
    }));
  }, [menuItems]);

  const queryFormId = Number(searchParams.get("formId") || 0);
  const queryPageName = (searchParams.get("pageName") || "LIST").toUpperCase();
  const queryTitle = searchParams.get("title") || "";

  const [selectedFormId, setSelectedFormId] = useState<number>(
    () => (queryFormId > 0 ? queryFormId : formOptions[0]?.formId ?? 7)
  );
  const [activeTab, setActiveTab] = useState<"LIST" | "ADD" | "OPTIONS">(
    queryPageName === "ADD" ? "ADD" : queryPageName === "OPTIONS" ? "OPTIONS" : "LIST"
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [rows, setRows] = useState<ControlSettingItem[]>([]);
  const [originalCaptions, setOriginalCaptions] = useState<Record<string, string>>({});
  const [collapsedSections, setCollapsedSections] = useState<Record<string, boolean>>({});
  const [lookupSources, setLookupSources] = useState<LookupSourceOption[]>([]);
  const [loading, setLoading] = useState(false);
  const [savingAll, setSavingAll] = useState(false);
  const [creatingField, setCreatingField] = useState(false);
  const [isRestoreConfirmOpen, setIsRestoreConfirmOpen] = useState(false);
  const [restoring, setRestoring] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [addForm, setAddForm] = useState<AddModalState>({
    fieldType: "Field",
    tabName: "",
    sectionName: "",
    tableName: "",
    fieldName: "",
    caption: "",
    controlType: "TextBox",
    dataType: "nvarchar",
    maxLength: "100",
    displayOrder: 1,
    columnWidth: 6,
    lookupOptions: "",
    lookupSource: "",
    isVisible: true,
    isEditable: true,
    isMandatory: false,
    isFrozen: false,
    isInList: false,
  });

  useEffect(() => {
    if (queryFormId > 0 && queryFormId !== selectedFormId) {
      setSelectedFormId(queryFormId);
    }
  }, [queryFormId, selectedFormId]);

  const activeTitle = useMemo(() => {
    if (queryTitle) return queryTitle;
    const found = formOptions.find((f) => f.formId === selectedFormId);
    return found?.label ?? `Form #${selectedFormId}`;
  }, [queryTitle, formOptions, selectedFormId]);

  const showToast = useCallback((message: string, type: "success" | "danger" = "success") => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 3500);
  }, []);

  const loadSettings = useCallback(async () => {
    if (!selectedFormId || selectedFormId <= 0 || activeTab === "OPTIONS") return;
    setLoading(true);
    try {
      const [settingsRes, lookupRes] = await Promise.allSettled([
        controlSettingService.get(selectedFormId, userId, activeTab, userRoleId),
        controlSettingService.searchLookupSources(""),
      ]);
      if (settingsRes.status === "fulfilled" && Array.isArray(settingsRes.value?.data)) {
        const sorted = [...settingsRes.value.data].sort((a, b) => a.displayOrder - b.displayOrder);
        setRows(sorted);
        const capMap: Record<string, string> = {};
        for (const r of sorted) {
          const k = String(r.controlSettingClientId || r.controlSettingMasterId || r.fieldName);
          capMap[k] = r.fieldCaption || r.fieldName;
        }
        setOriginalCaptions(capMap);
      } else {
        setRows([]);
      }
      if (lookupRes.status === "fulfilled" && Array.isArray(lookupRes.value?.data)) {
        setLookupSources(lookupRes.value.data);
      }
    } finally {
      setLoading(false);
    }
  }, [selectedFormId, userId, activeTab, userRoleId]);

  useEffect(() => {
    void loadSettings();
  }, [loadSettings]);

  const existingTabs = useMemo(() => {
    const set = new Set<string>();
    for (const r of rows) {
      if (r.tabName?.trim()) set.add(r.tabName.trim());
      if (r.controlType?.toLowerCase() === "tab" && r.fieldName) set.add(r.fieldName);
    }
    return Array.from(set);
  }, [rows]);

  const existingSections = useMemo(() => {
    const set = new Set<string>();
    for (const r of rows) {
      if (r.sectionName?.trim()) set.add(r.sectionName.trim());
    }
    if (set.size === 0) set.add("General");
    return Array.from(set);
  }, [rows]);

  const defaultBaseTable = useMemo(() => {
    const firstTable = rows.find((r) => r.tableName)?.tableName || "";
    return firstTable.replace(/UDF$/i, "");
  }, [rows]);

  const filteredRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter(
      (r) =>
        (r.fieldCaption || "").toLowerCase().includes(q) ||
        (r.fieldName || "").toLowerCase().includes(q) ||
        (r.sectionName || "").toLowerCase().includes(q) ||
        (r.controlType || "").toLowerCase().includes(q)
    );
  }, [rows, searchQuery]);

  const groupedSections = useMemo(() => {
    const map = new Map<string, ControlSettingItem[]>();
    for (const r of filteredRows) {
      const sec = r.sectionName || "General";
      const list = map.get(sec) || [];
      list.push(r);
      map.set(sec, list);
    }
    return Array.from(map.entries());
  }, [filteredRows]);

  const updateRowField = (target: ControlSettingItem, patch: Partial<ControlSettingItem>) => {
    setRows((prev) =>
      prev.map((r) =>
        r.fieldName === target.fieldName &&
          r.controlSettingMasterId === target.controlSettingMasterId &&
          r.controlSettingClientId === target.controlSettingClientId
          ? { ...r, ...patch }
          : r
      )
    );
  };

  const moveRow = (target: ControlSettingItem, dir: -1 | 1) => {
    setRows((prev) => {
      const idx = prev.findIndex(
        (r) =>
          r.fieldName === target.fieldName &&
          r.controlSettingMasterId === target.controlSettingMasterId
      );
      if (idx < 0) return prev;
      const swapIdx = idx + dir;
      if (swapIdx < 0 || swapIdx >= prev.length) return prev;
      const copy = [...prev];
      const temp = copy[idx];
      copy[idx] = copy[swapIdx];
      copy[swapIdx] = temp;
      return copy.map((item, i) => ({ ...item, displayOrder: i + 1 }));
    });
  };

  const handleSaveAll = async () => {
    if (rows.length === 0) return;
    setSavingAll(true);
    try {
      await Promise.all(
        rows.map((row, idx) =>
          controlSettingService.saveClientOrUdf({
            controlSettingClientId: Number(row.controlSettingClientId ?? 0),
            controlSettingMasterId: row.controlSettingMasterId || null,
            formId: row.formId || selectedFormId,
            pageName: row.pageName || (activeTab === "OPTIONS" ? "ADD" : activeTab),
            tabName: row.tabName || "",
            sectionName: row.sectionName || "General",
            controlName: row.controlName || row.fieldName,
            controlType: row.controlType || "TextBox",
            fieldName: row.fieldName,
            fieldCaption: row.fieldCaption,
            dataType: row.dataType || "varchar",
            tableName: row.tableName || "",
            formula: row.formula || "",
            lookupSource: row.lookupSource || "",
            lookupOptions: row.lookupOptions || "",
            defaultValue: row.defaultValue || "",
            displayOrder: row.displayOrder || idx + 1,
            columnWidth: Number(row.columnWidth || 120),
            isVisible: Boolean(row.isVisible),
            isEditable: Boolean(row.isEditable),
            isMandatory: Boolean(row.isMandatory),
            mandatoryCondition: row.mandatoryCondition || "",
            mandatoryMessage: row.mandatoryMessage || "",
            isUserDefinedField: Boolean(row.isUserDefinedField),
            userId,
          })
        )
      );
      invalidateControlSettingsCache(selectedFormId);
      showToast("All field configurations saved successfully.", "success");
      void loadSettings();
    } catch {
      showToast("Failed to save some field configurations.", "danger");
    } finally {
      setSavingAll(false);
    }
  };

  const handleOpenAddModal = () => {
    setAddForm({
      editingClientId: null,
      fieldType: "Field",
      tabName: existingTabs[0] || "",
      sectionName: existingSections[0] || "General",
      tableName: defaultBaseTable ? `${defaultBaseTable}UDF` : "",
      fieldName: "",
      caption: "",
      controlType: "TextBox",
      dataType: "nvarchar",
      maxLength: "100",
      displayOrder: rows.length + 1,
      columnWidth: 6,
      lookupOptions: "",
      lookupSource: "",
      isVisible: true,
      isEditable: true,
      isMandatory: false,
      isFrozen: false,
      isInList: activeTab === "LIST",
    });
    setIsAddModalOpen(true);
  };

  const handleOpenEditUdfModal = (row: ControlSettingItem) => {
    setAddForm({
      editingClientId: row.controlSettingClientId ?? 0,
      fieldType: "Field",
      tabName: row.tabName || "",
      sectionName: row.sectionName || existingSections[0] || "General",
      tableName: row.tableName ? `${row.tableName.replace(/UDF$/i, "")}UDF` : defaultBaseTable ? `${defaultBaseTable}UDF` : "",
      fieldName: row.fieldName || "",
      caption: row.fieldCaption || row.fieldName || "",
      controlType: row.controlType || "TextBox",
      dataType: row.dataType || "nvarchar",
      maxLength: row.maxLength && Number(row.maxLength) > 0 ? String(row.maxLength) : "100",
      displayOrder: Number(row.displayOrder || 1),
      columnWidth: Number(row.columnWidth || 6),
      lookupOptions: row.lookupOptions || "",
      lookupSource: row.lookupSource || "",
      isVisible: Boolean(row.isVisible),
      isEditable: Boolean(row.isEditable),
      isMandatory: Boolean(row.isMandatory),
      isFrozen: false,
      isInList: activeTab === "LIST",
    });
    setIsAddModalOpen(true);
  };

  const handleCreateAddModal = async (e: FormEvent) => {
    e.preventDefault();
    setCreatingField(true);
    try {
      const baseTable = addForm.tableName.replace(/UDF$/i, "");
      const pageTarget = activeTab === "LIST" ? "LIST" : "ADD";
      const isTab = addForm.fieldType === "Tab";
      const isSection = addForm.fieldType === "Section";
      const isEdit = Boolean(addForm.editingClientId && addForm.editingClientId > 0);

      const payload = {
        controlSettingClientId: addForm.editingClientId ?? 0,
        controlSettingMasterId: null,
        formId: selectedFormId,
        pageName: pageTarget,
        tabName: addForm.tabName || "",
        sectionName: isSection ? addForm.sectionName : addForm.sectionName || "General",
        controlType: isTab ? "Tab" : isSection ? "Section" : addForm.controlType,
        fieldName: isTab ? addForm.tabName : isSection ? addForm.sectionName : addForm.fieldName,
        fieldCaption:
          addForm.caption || (isTab ? addForm.tabName : isSection ? addForm.sectionName : addForm.fieldName),
        dataType: addForm.dataType,
        tableName: baseTable,
        maxLength: addForm.maxLength && Number(addForm.maxLength) > 0 ? Number(addForm.maxLength) : null,
        lookupOptions: addForm.lookupOptions,
        lookupSource: addForm.lookupSource,
        displayOrder: Number(addForm.displayOrder || rows.length + 1),
        columnWidth: Number(addForm.columnWidth || 6),
        isVisible: addForm.isVisible,
        isEditable: addForm.isEditable,
        isMandatory: addForm.isMandatory,
        isUserDefinedField: true,
        userId,
      };

      const res = await controlSettingService.saveClientOrUdf(payload);
      if (res.code === 200) {
        if (!isEdit && addForm.fieldType === "Field" && addForm.isInList && pageTarget === "ADD") {
          await controlSettingService.saveClientOrUdf({ ...payload, pageName: "LIST" });
        }
        invalidateControlSettingsCache(selectedFormId);
        showToast(
          isEdit ? `${addForm.fieldType} updated successfully.` : `${addForm.fieldType} added successfully.`,
          "success"
        );
        setIsAddModalOpen(false);
        void loadSettings();
      } else {
        showToast(res.message || `Failed to add ${addForm.fieldType}`, "danger");
      }
    } catch {
      showToast(`Failed to add ${addForm.fieldType}`, "danger");
    } finally {
      setCreatingField(false);
    }
  };

  const handleRestoreClick = () => {
    const hasOverrides = rows.some(
      (r) => Number(r.controlSettingClientId ?? 0) > 0 && !r.isUserDefinedField
    );
    if (!hasOverrides) {
      showToast("Already using default settings.", "success");
      return;
    }
    setIsRestoreConfirmOpen(true);
  };

  const handleConfirmRestore = async () => {
    setRestoring(true);
    try {
      const res = await controlSettingService.deleteClientOrUdf(0, userId, selectedFormId, 0);
      if (res.code === 200) {
        invalidateControlSettingsCache(selectedFormId);
        showToast(res.message || "Default control settings restored.", "success");
        setIsRestoreConfirmOpen(false);
        void loadSettings();
      } else {
        showToast(res.message || "Failed to restore default settings.", "danger");
      }
    } catch {
      showToast("Failed to restore default settings.", "danger");
    } finally {
      setRestoring(false);
    }
  };

  const handleDeleteUdf = async (row: ControlSettingItem) => {
    if (!row.controlSettingClientId) return;
    try {
      const res = await controlSettingService.deleteClientOrUdf(row.controlSettingClientId, userId);
      if (res.code === 200) {
        invalidateControlSettingsCache(selectedFormId);
        showToast("Custom UDF deleted.", "success");
        void loadSettings();
      } else {
        showToast(res.message || "Delete failed", "danger");
      }
    } catch {
      showToast("Delete failed", "danger");
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2 text-xs text-secondary-sub dark:text-slate-400">
        <FontAwesomeIcon icon={faHome} className="text-[11px]" />
        <span>&rsaquo;</span>
        <span>Control Settings</span>
        <span>&rsaquo;</span>
        <span className="font-medium text-secondary-body dark:text-slate-200">{activeTitle}</span>
        <span>&rsaquo;</span>
        <span className="font-semibold text-secondary dark:text-white">Field Configurations</span>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#004c9e] text-white flex items-center justify-center shadow-sm">
            <FontAwesomeIcon icon={faLayerGroup} />
          </div>
          <div>
            <h1 className="text-lg font-bold text-secondary dark:text-white leading-tight">
              {activeTitle} - Field Configurations
            </h1>
            <p className="text-xs text-secondary-sub dark:text-slate-400">
              Manage and configure fields for {activeTitle}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative w-64">
            <FontAwesomeIcon
              icon={faSearch}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search fields, section, caption..."
              className="w-full pl-8 pr-7 py-1.5 rounded-lg border border-line dark:border-slate-700 bg-white dark:bg-slate-900 text-xs focus:outline-none focus:border-primary"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <FontAwesomeIcon icon={faXmark} className="text-xs" />
              </button>
            )}
          </div>

          {activeTab === "ADD" && (
            <button
              type="button"
              onClick={handleOpenAddModal}
              className="px-3.5 py-1.5 rounded-lg bg-[#004c9e] hover:bg-[#003b7a] text-white text-xs font-semibold inline-flex items-center gap-1.5 shadow-sm"
            >
              <FontAwesomeIcon icon={faPlus} />
              <span>Add Field</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              const findMenuPath = (nodes: typeof menuItems): string | null => {
                for (const n of nodes) {
                  if (!n.children?.length && n.formId === selectedFormId) {
                    return resolveMenuPath(n);
                  }
                  if (n.children?.length) {
                    const found = findMenuPath(n.children);
                    if (found) return found;
                  }
                }
                return null;
              };
              const targetPath =
                findMenuPath(menuItems) ??
                MODULE_REGISTRY.find((m) => m.formId === selectedFormId)?.path;
              if (targetPath && targetPath !== "/control-setting") {
                navigate(targetPath);
              } else if (window.history.length > 1) {
                navigate(-1);
              } else {
                navigate("/dashboard");
              }
            }}
            className="px-3.5 py-1.5 rounded-lg border border-line dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            Close
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line dark:border-slate-800 pb-2">
        <div className="flex items-center gap-1">
          {(["LIST", "ADD", "OPTIONS"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => {
                setActiveTab(tab);
                setSearchParams(
                  { formId: String(selectedFormId), pageName: tab, title: activeTitle },
                  { replace: true }
                );
              }}
              className={`px-3.5 py-1.5 text-xs font-bold tracking-wide border-b-2 transition ${activeTab === tab
                ? "border-[#004c9e] text-[#004c9e] dark:text-sky-400 dark:border-sky-400"
                : "border-transparent text-secondary-sub hover:text-secondary dark:hover:text-white"
                }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleRestoreClick}
            className="px-3.5 py-1.5 rounded-lg border border-line dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            <FontAwesomeIcon icon={faRotateLeft} />
            <span>Restore Default</span>
          </button>

          <button
            type="button"
            onClick={() => void handleSaveAll()}
            disabled={savingAll || rows.length === 0}
            className="px-4 py-1.5 rounded-lg bg-[#004c9e] hover:bg-[#003b7a] text-white text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-60 shadow-sm"
          >
            <FontAwesomeIcon icon={savingAll ? faSpinner : faSave} spin={savingAll} />
            <span>{savingAll ? "Saving..." : "Save Changes"}</span>
          </button>
        </div>
      </div>

      {activeTab === "OPTIONS" ? (
        <div className="p-8 rounded-2xl bg-white dark:bg-slate-900 border border-line dark:border-slate-800 text-center text-xs text-secondary-sub">
          Form-level options for <span className="font-semibold text-secondary dark:text-white">{activeTitle}</span> (FormId #{selectedFormId}). Switch to <span className="font-semibold">LIST</span> or <span className="font-semibold">ADD</span> to configure fields &amp; UDFs.
        </div>
      ) : loading ? (
        <div className="p-10 rounded-2xl bg-white dark:bg-slate-900 border border-line dark:border-slate-800 text-center text-xs text-secondary-sub">
          <FontAwesomeIcon icon={faSpinner} spin className="mr-2 text-primary" />
          Loading field configurations...
        </div>
      ) : groupedSections.length === 0 ? (
        <div className="p-10 rounded-2xl bg-white dark:bg-slate-900 border border-line dark:border-slate-800 text-center text-xs text-secondary-sub">
          No fields found for FormId #{selectedFormId} ({activeTab}). Click <span className="font-semibold text-primary">+ Add Field</span> to create custom fields.
        </div>
      ) : (
        <div className="space-y-2">
          {groupedSections.map(([sectionName, sectionRows]) => (
            <ControlSettingSectionCard
              key={sectionName}
              sectionName={sectionName}
              sectionRows={sectionRows}
              isCollapsed={Boolean(collapsedSections[sectionName])}
              originalCaptions={originalCaptions}
              onToggleCollapse={() =>
                setCollapsedSections((p) => ({ ...p, [sectionName]: !p[sectionName] }))
              }
              onMoveRow={moveRow}
              onUpdateRow={updateRowField}
              onEditUdf={handleOpenEditUdfModal}
              onDeleteUdf={(r) => void handleDeleteUdf(r)}
            />
          ))}
        </div>
      )}

      <AddFieldModal
        isOpen={isAddModalOpen}
        saving={creatingField}
        form={addForm}
        existingTabs={existingTabs}
        existingSections={existingSections}
        lookupSources={lookupSources}
        onChange={setAddForm}
        onClose={() => setIsAddModalOpen(false)}
        onSubmit={handleCreateAddModal}
      />

      {isRestoreConfirmOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-2">
          <div
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-[1px]"
            onClick={() => !restoring && setIsRestoreConfirmOpen(false)}
          />
          <div className="relative z-10 w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl border border-line dark:border-slate-800 shadow-2xl p-6 space-y-2">
            <h3 className="text-base font-bold text-secondary dark:text-white">
              Restore Default Settings?
            </h3>
            <p className="text-xs text-secondary-sub dark:text-slate-400">
              This will reset all customized system field overrides for{" "}
              <span className="font-semibold text-secondary dark:text-white">{activeTitle}</span> back
              to the default master settings. Your active custom UDF fields will remain safe.
            </p>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                disabled={restoring}
                onClick={() => setIsRestoreConfirmOpen(false)}
                className="px-4 py-1.5 rounded-lg border border-line dark:border-slate-700 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={restoring}
                onClick={() => void handleConfirmRestore()}
                className="px-4 py-1.5 rounded-lg bg-[#004c9e] hover:bg-[#003b7a] text-white text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-60"
              >
                <FontAwesomeIcon icon={restoring ? faSpinner : faRotateLeft} spin={restoring} />
                <span>{restoring ? "Restoring..." : "Yes, Restore Default"}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      <ToastContainer toasts={toasts} onDismiss={(id) => setToasts((p) => p.filter((t) => t.id !== id))} />
    </div>
  );
}
