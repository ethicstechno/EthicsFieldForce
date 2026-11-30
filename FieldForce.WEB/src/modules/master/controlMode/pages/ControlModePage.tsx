import { useCallback, useMemo } from "react";
import PageHeaderSection from "../../../../common/components/PageHeaderSection";
import DataTable, { type ColumnDef } from "../../../../common/components/table/DataTable";
import DeleteModal from "../../../../common/components/table/DeleteModal";
import ConfigureColumnsModal from "../../../../common/components/table/ConfigureColumnsModal";
import { ToastContainer } from "../../../../common/components/Toast";
import { useMasterPage } from "../../../../common/hooks/useMasterPage";
import { buildColumnsFromControlSettings, renderStatusBadge } from "../../../../common/utils/controlSettingColumnUtils";
import AddControlMode from "../components/AddControlMode";
import { controlModeList, controlModeDelete } from "../services/ControlModeService";
import type { ControlModeItem } from "../types/ControlMode.types";

const DEFAULT_COLUMNS: ColumnDef<ControlModeItem>[] = [
  { key: "controlModeName", label: "Control Mode" },
  { key: "isActive", label: "Status", render: renderStatusBadge },
];

export default function ControlModePage() {
  
  const listService = useCallback(() => controlModeList(), []);

  const master = useMasterPage<ControlModeItem>({
    defaultTitle: "Control Mode",
    defaultSubtitle: "Configure dynamic field and form control modes.",
    formId: 9,
    listService,
    deleteService: (row) => controlModeDelete(Number(row.controlModeID ?? 0)),
    idField: "controlModeID",
    nameField: "controlModeName",
  });

  const columns = useMemo(
    () => buildColumnsFromControlSettings<ControlModeItem>(master.listSettings, DEFAULT_COLUMNS, master.data),
    [master.listSettings, master.data]
  );

  return (
    <div className="space-y-3">
      <PageHeaderSection
        title={master.pageTitle}
        subtitle={master.pageSubtitle}
        showAdd={true}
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
        onView={master.handleView}
        onEdit={master.handleEdit}
        onDelete={master.setDeleteTarget}
      />

      <AddControlMode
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
        itemName={String(master.deleteTarget?.controlModeName ?? "Control Mode")}
        loading={master.deleting}
      />

      <ToastContainer toasts={master.toasts} onDismiss={master.dismissToast} />
    </div>
  );
}
