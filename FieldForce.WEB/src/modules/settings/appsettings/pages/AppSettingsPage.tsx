import { useCallback, useMemo } from "react";
import PageHeaderSection from "../../../../common/components/PageHeaderSection";
import DataTable, { type ColumnDef } from "../../../../common/components/table/DataTable";
import DeleteModal from "../../../../common/components/table/DeleteModal";
import ConfigureColumnsModal from "../../../../common/components/table/ConfigureColumnsModal";
import { ToastContainer } from "../../../../common/components/Toast";
import { useMasterPage } from "../../../../common/hooks/useMasterPage";
import { buildColumnsFromControlSettings } from "../../../../common/utils/controlSettingColumnUtils";
import AddAppSettings from "../components/AddAppSettings";
import { appSettingsList } from "../services/AppSettingsService";
import type { AppSettingsItem } from "../types/AppSettings.types";

const DEFAULT_COLUMNS: ColumnDef<AppSettingsItem>[] = [
  { key: "dynamicPageId", label: "ID" },
  { key: "dynamicPageName", label: "Page Name" },
];

export default function AppSettingsPage() {

  const listService = useCallback(() => appSettingsList(), []);

  const master = useMasterPage<AppSettingsItem>({
    defaultTitle: "App Settings",
    defaultSubtitle: "Configure application-wide parameters and mobile sync settings.",
    formId: 229,
    listService,

    idField: "dynamicPageId",
    nameField: "dynamicPageName",
  });

  const columns = useMemo(
    () => buildColumnsFromControlSettings<AppSettingsItem>(master.listSettings, DEFAULT_COLUMNS, master.data),
    [master.listSettings, master.data]
  );

  return (
    <div className="space-y-2">
      <PageHeaderSection
        title={master.pageTitle}
        subtitle={master.pageSubtitle}
        showAdd={false}
        onAdd={master.handleAdd}
        onRefresh={() => void master.refresh()}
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
        onView={master.permissions.allowView ? master.handleView : undefined}
        onEdit={undefined}
        onDelete={undefined}
      />

      <AddAppSettings
        isOpen={master.isDrawerOpen}
        onClose={master.handleCloseDrawer}
        recordIdToEdit={master.editId}
        selectedRow={master.selectedRow}
        onSaveSuccess={master.handleSaveSuccess}
        onSaveError={master.handleSaveError}
        isViewMode={master.isViewMode}
        addSettings={master.addSettings}
      />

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

      <DeleteModal
        isOpen={Boolean(master.deleteTarget)}
        onClose={() => master.setDeleteTarget(null)}
        onConfirm={() => void master.handleDeleteConfirm()}
        itemName={String(master.deleteTarget?.dynamicPageName ?? "App Settings")}
        loading={master.deleting}
      />

      <ToastContainer toasts={master.toasts} onDismiss={master.dismissToast} />
    </div>
  );
}
