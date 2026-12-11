import { useCallback, useMemo, useState, type FormEvent } from "react";
import PageHeaderSection from "./PageHeaderSection";
import DataTable from "./table/DataTable";
import ConfigureColumnsModal from "./table/ConfigureColumnsModal";
import OffCanvas from "./OffCanvas";
import { ToastContainer } from "./Toast";
import DynamicFormLayout from "./forms/DynamicFormLayout";
import { useMasterPage } from "../hooks/useMasterPage";
import { useAuth } from "../hooks/useAuth";
import { useTransactionUdfFormulas } from "../hooks/useTransactionUdfFormulas";
import { buildColumnsFromControlSettings } from "../utils/controlSettingColumnUtils";
import { apiRequest } from "../../api/httpClient";
import type { ModuleConfig } from "../utils/menuRouteMap";

import { API_ENDPOINTS } from "../config/api.config";
interface ModulePageProps {
  config: ModuleConfig;
}

export default function ModulePage({ config }: ModulePageProps) {
  const { user } = useAuth();
  const userId = Number(
    (user as Record<string, unknown> | null)?.userID ??
    (user as Record<string, unknown> | null)?.userId ??
    0
  );
  const [formState, setFormState] = useState<Record<string, unknown>>({});

  const listService = useCallback(() => {
    if (config.apiEndpoint) return apiRequest<unknown>(config.apiEndpoint);
    return apiRequest<unknown>(API_ENDPOINTS.DYNAMIC_SCREEN_MENU_LIST, {
      method: "POST",
      body: { userId },
    });
  }, [config.apiEndpoint, userId]);

  const master = useMasterPage<Record<string, unknown>>({
    defaultTitle: config.title,
    defaultSubtitle: config.description,
    formId: config.formId,
    listService,
    idField: "dynamicScreenSetupId",
    nameField: "dynamicScreenName",
  });

  useTransactionUdfFormulas(master.addSettings, formState, setFormState);

  const columns = useMemo(
    () => buildColumnsFromControlSettings(master.listSettings, [], master.data),
    [master.listSettings, master.data]
  );

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    master.handleCloseDrawer();
  };

  return (
    <div className="space-y-2">
      <PageHeaderSection
        title={master.pageTitle}
        showAdd={false}
        onRefresh={() => void master.refresh()}
        showRefresh={true}
        showConfigure={true}
        onConfigure={master.openConfigure}
        loading={master.loading}
      />

      <DataTable
        columns={columns}
        data={master.data}
        loading={master.loading}
        totalItems={master.totalCount}
        currentPage={master.currentPage}
        rowsPerPage={master.pageSize}
        onPageChange={master.setCurrentPage}
        onRowsPerPageChange={master.setPageSize}
        searchValue={master.searchString}
        onSearch={master.handleSearch}
        onView={(row) => {
          setFormState({ ...row });
          master.handleView(row);
        }}
      />

      <OffCanvas
        isOpen={master.isDrawerOpen}
        onClose={master.handleCloseDrawer}
        title={`View ${config.title}`}
        footer={
          <button
            type="button"
            onClick={master.handleCloseDrawer}
            className="px-4 py-1.5 rounded-lg border border-line dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-medium"
          >
            Close
          </button>
        }
      >
        <form id="module-offcanvas-form" onSubmit={handleSubmit} className="space-y-2">
          <DynamicFormLayout
            settings={master.addSettings}
            formData={formState}
            isViewMode={true}
            onChange={(name, value) => setFormState((prev) => ({ ...prev, [name]: value }))}
          />
        </form>
      </OffCanvas>

      <ConfigureColumnsModal
        isOpen={master.isConfigureOpen}
        onClose={master.closeConfigure}
        formId={master.formId}
        userId={master.userId}
        userRoleId={master.userRoleId}
        settings={master.listSettings}
        onSaved={() => {
          void master.refreshControlSettings();
          master.showToast("Column configuration saved.", "success");
        }}
      />

      <ToastContainer toasts={master.toasts} onDismiss={master.dismissToast} />
    </div>
  );
}
