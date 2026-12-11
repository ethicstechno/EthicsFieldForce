import { useCallback, useMemo, useState } from "react";
import PageHeaderSection from "../../../../common/components/PageHeaderSection";
import DataTable, { type ColumnDef } from "../../../../common/components/table/DataTable";
import DeleteModal from "../../../../common/components/table/DeleteModal";
import ConfigureColumnsModal from "../../../../common/components/table/ConfigureColumnsModal";
import { ToastContainer } from "../../../../common/components/Toast";
import { useMasterPage } from "../../../../common/hooks/useMasterPage";
import { buildColumnsFromControlSettings } from "../../../../common/utils/controlSettingColumnUtils";
import AddUserRoles, { USER_TYPE_OPTIONS } from "../components/AddUserRoles";
import { userRolesDelete, userRolesList } from "../services/UserRolesService";
import type { UserRolesItem } from "../types/UserRoles.types";

const USER_TYPE_LABELS = new Map(USER_TYPE_OPTIONS.map((o) => [o.value, o.label]));

const DEFAULT_COLUMNS: ColumnDef<UserRolesItem>[] = [
  { key: "roleName", label: "Role Name" },
  {
    key: "userTypeId",
    label: "User Type",
    render: (val) => USER_TYPE_LABELS.get(Number(val ?? 1)) ?? "Admin",
  },
  {
    key: "isActive",
    label: "Status",
    render: (val) => (
      <span
        className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium border ${val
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
  const [isCloneMode, setIsCloneMode] = useState(false);

  const master = useMasterPage<UserRolesItem>({
    defaultTitle: "User Roles",
    defaultSubtitle: "Define user roles and access levels.",
    formId: 12,
    listService,
    deleteService: (row) => userRolesDelete(row.roleId),
    idField: "roleId",
    nameField: "roleName",
  });

  const columns = useMemo(() => {
    const built = buildColumnsFromControlSettings<UserRolesItem>(
      master.listSettings,
      DEFAULT_COLUMNS,
      master.data
    );
    const renderMap = new Map(
      DEFAULT_COLUMNS.filter((c) => c.render).map((c) => [c.key.toLowerCase(), c.render])
    );
    return built.map((col) => ({
      ...col,
      render: col.render ?? renderMap.get(col.key.toLowerCase()),
    }));
  }, [master.listSettings, master.data]);

  const handleClone = (row: UserRolesItem) => {
    setIsCloneMode(true);
    master.handleEdit(row);
  };

  const handleCloseDrawer = () => {
    setIsCloneMode(false);
    master.handleCloseDrawer();
  };

  const handleSaveSuccess = (msg: string) => {
    setIsCloneMode(false);
    master.handleSaveSuccess(msg);
  };

  return (
    <div className="space-y-2">
      {master.isDrawerOpen ? (
        <AddUserRoles
          isOpen={master.isDrawerOpen}
          onClose={handleCloseDrawer}
          recordIdToEdit={master.editId}
          selectedRow={master.selectedRow}
          onSaveSuccess={handleSaveSuccess}
          onSaveError={master.handleSaveError}
          isViewMode={master.isViewMode && !isCloneMode}
          isCloneMode={isCloneMode}
          addSettings={master.addSettings}
        />
      ) : (
        <>
          <PageHeaderSection
            title={master.pageTitle}
            subtitle={master.pageSubtitle}
            showAdd={master.permissions.allowAdd}
            onAdd={
              master.permissions.allowAdd
                ? () => {
                    setIsCloneMode(false);
                    master.handleAdd();
                  }
                : undefined
            }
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
            onView={
              master.permissions.allowView
                ? (row) => {
                    setIsCloneMode(false);
                    master.handleView(row);
                  }
                : undefined
            }
            onEdit={
              master.permissions.allowEdit
                ? (row) => {
                    setIsCloneMode(false);
                    master.handleEdit(row);
                  }
                : undefined
            }
            onClone={master.permissions.allowAdd ? handleClone : undefined}
            onDelete={master.permissions.allowDelete ? master.setDeleteTarget : undefined}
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
        </>
      )}

      <ToastContainer toasts={master.toasts} onDismiss={master.dismissToast} />
    </div>
  );
}
