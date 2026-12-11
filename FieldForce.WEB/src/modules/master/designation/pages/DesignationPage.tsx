import { useCallback, useMemo } from "react";
import PageHeaderSection from "../../../../common/components/PageHeaderSection";
import DataTable, { type ColumnDef } from "../../../../common/components/table/DataTable";
import DeleteModal from "../../../../common/components/table/DeleteModal";
import ConfigureColumnsModal from "../../../../common/components/table/ConfigureColumnsModal";
import { ToastContainer } from "../../../../common/components/Toast";
import { useMasterPage } from "../../../../common/hooks/useMasterPage";
import { usePageParams } from "../../../../common/hooks/usePageParams";
import AddDesignation from "../components/AddDesignation";
import { designationDelete, designationList } from "../services/DesignationService";
import type { DesignationItem } from "../types/Designation.types";

const DEFAULT_COLUMNS: ColumnDef<DesignationItem>[] = [
  { key: "designationName", label: "Designation Name" },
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

export default function DesignationPage() {
  const { SourceFormId, searchParams } = usePageParams();
  const effectiveFormId =
    searchParams.get("f") || searchParams.get("formId") ? SourceFormId : 8;

  const listService = useCallback(() => designationList(effectiveFormId), [effectiveFormId]);

  const master = useMasterPage<DesignationItem>({
    defaultTitle: "Designation",
    defaultSubtitle: "",
    formId: effectiveFormId,
    listService,
    deleteService: (row) => designationDelete(row.designationID),
    idField: "designationID",
    nameField: "designationName",
  });

  const columns: ColumnDef<DesignationItem>[] = useMemo(() => {
    if (master.listSettings.length > 0) {
      return master.listSettings
        .filter((s) => s.isVisible)
        .sort((a, b) => a.displayOrder - b.displayOrder)
        .map((s) => ({
          key: s.fieldName,
          label: s.fieldCaption || s.fieldName,
          sortable: s.isSortable,
          render:
            s.fieldName.toLowerCase() === "isactive"
              ? (val) => (
                <span
                  className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium border ${val
                      ? "bg-badge4-bg text-badge4-text border-badge4-border"
                      : "bg-badge6-bg text-badge6-text border-badge6-border"
                    }`}
                >
                  {val ? "Active" : "Inactive"}
                </span>
              )
              : undefined,
        }));
    }
    return DEFAULT_COLUMNS;
  }, [master.listSettings]);

  return (
    <div className="space-y-2">
      <PageHeaderSection
        title={master.pageTitle}
        onAdd={master.permissions.allowAdd ? master.handleAdd : undefined}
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
        onEdit={master.permissions.allowEdit ? master.handleEdit : undefined}
        onDelete={master.permissions.allowDelete ? master.setDeleteTarget : undefined}
      />

      <AddDesignation
        isOpen={master.isDrawerOpen}
        onClose={master.handleCloseDrawer}
        recordIdToEdit={master.editId}
        onSaveSuccess={master.handleSaveSuccess}
        onSaveError={master.handleSaveError}
        isViewMode={master.isViewMode}
        canEdit={master.permissions.allowEdit}
        onSwitchToEdit={master.switchToEdit}
        addSettings={master.addSettings}
        sourceFormId={effectiveFormId}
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
        itemName={master.deleteTarget?.designationName}
        loading={master.deleting}
      />

      <ToastContainer toasts={master.toasts} onDismiss={master.dismissToast} />
    </div>
  );
}
