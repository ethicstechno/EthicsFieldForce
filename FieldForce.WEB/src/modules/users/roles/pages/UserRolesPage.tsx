import { useCallback, useMemo } from "react";
import PageHeaderSection from "../../../../common/components/PageHeaderSection";
import DataTable, { type ColumnDef } from "../../../../common/components/table/DataTable";
import DeleteModal from "../../../../common/components/table/DeleteModal";
import ConfigureColumnsModal from "../../../../common/components/table/ConfigureColumnsModal";
import { ToastContainer } from "../../../../common/components/Toast";
import { useMasterPage } from "../../../../common/hooks/useMasterPage";
import { buildColumnsFromControlSettings } from "../../../../common/utils/controlSettingColumnUtils";
import AddUserRoles from "../components/AddUserRoles";
import { userRolesDelete, userRolesList } from "../services/UserRolesService";
import type { UserRolesItem } from "../types/UserRoles.types";

const DEFAULT_COLUMNS: ColumnDef<UserRolesItem>[] = [
  { key: "roleName", label: "Role Name" },
  {
    key: "isActive",
    label: "Status",
    render: (val) => (
      <span
        className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium border ${
          val
            ? "bg-badge4-bg text-badge4-text border-badge4-border"
            : "bg-badge6-bg text-badge6-text border-badge6-border"
        }`}
      >
        {val ? "Active" : "Inactive"}
      </span>
    ),
  },
];

export default function UserRolesPage() {
  const listService = useCallback(() => userRolesList(), []);

  const master = useMasterPage<UserRolesItem>({
    defaultTitle: "User Roles",
    defaultSubtitle: "Define user roles and access levels.",
    formId: 12,
    listService,
    deleteService: (row) => userRolesDelete(row.roleId),
    idField: "roleId",
    nameField: "roleName",
  });

  const columns = useMemo(
    () => buildColumnsFromControlSettings<UserRolesItem>(master.listSettings, DEFAULT_COLUMNS, master.data),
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

      <AddUserRoles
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
        itemName={String(master.deleteTarget?.roleName ?? "User Role")}
        loading={master.deleting}
      />

      <ToastContainer toasts={master.toasts} onDismiss={master.dismissToast} />
    </div>
  );
}
