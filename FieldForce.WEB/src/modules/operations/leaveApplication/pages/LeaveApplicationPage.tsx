import { useCallback, useMemo } from "react";
import PageHeaderSection from "../../../../common/components/PageHeaderSection";
import DataTable, { type ColumnDef } from "../../../../common/components/table/DataTable";
import DeleteModal from "../../../../common/components/table/DeleteModal";
import ConfigureColumnsModal from "../../../../common/components/table/ConfigureColumnsModal";
import { ToastContainer } from "../../../../common/components/Toast";
import { useMasterPage } from "../../../../common/hooks/useMasterPage";
import { useAuth } from "../../../../common/hooks/useAuth";
import { buildColumnsFromControlSettings } from "../../../../common/utils/controlSettingColumnUtils";
import AddLeaveApplication from "../components/AddLeaveApplication";
import { leaveApplicationList, leaveApplicationDelete } from "../services/LeaveApplicationService";
import type { LeaveApplicationItem } from "../types/LeaveApplication.types";

const DEFAULT_COLUMNS: ColumnDef<LeaveApplicationItem>[] = [
  { key: "userName", label: "Employee" },
  { key: "leaveTypeName", label: "Leave Type" },
  { key: "leaveFromDate", label: "From Date" },
  { key: "leaveToDate", label: "To Date" },
  { key: "leaveApprovalStatusName", label: "Status" },
];

export default function LeaveApplicationPage() {
  const { user } = useAuth();
  const userId = Number((user as Record<string, unknown> | null)?.userID ?? (user as Record<string, unknown> | null)?.userId ?? 0);

  const listService = useCallback(() => leaveApplicationList(userId), [userId]);

  const master = useMasterPage<LeaveApplicationItem>({
    defaultTitle: "Leave Application",
    defaultSubtitle: "Manage employee leave requests and approvals.",
    formId: 210,
    listService,
    deleteService: (row) => leaveApplicationDelete(Number(row.leaveApplicationId ?? 0), userId),
    idField: "leaveApplicationId",
    nameField: "leaveTypeName",
  });

  const columns = useMemo(
    () => buildColumnsFromControlSettings<LeaveApplicationItem>(master.listSettings, DEFAULT_COLUMNS, master.data),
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

      <AddLeaveApplication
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
        itemName={String(master.deleteTarget?.leaveTypeName ?? "Leave Application")}
        loading={master.deleting}
      />

      <ToastContainer toasts={master.toasts} onDismiss={master.dismissToast} />
    </div>
  );
}
