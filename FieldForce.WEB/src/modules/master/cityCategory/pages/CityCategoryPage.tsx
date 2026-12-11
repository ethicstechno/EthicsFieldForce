import { useCallback, useMemo } from "react";
import PageHeaderSection from "../../../../common/components/PageHeaderSection";
import DataTable, { type ColumnDef } from "../../../../common/components/table/DataTable";
import DeleteModal from "../../../../common/components/table/DeleteModal";
import ConfigureColumnsModal from "../../../../common/components/table/ConfigureColumnsModal";
import { ToastContainer } from "../../../../common/components/Toast";
import { useMasterPage } from "../../../../common/hooks/useMasterPage";
import { usePageParams } from "../../../../common/hooks/usePageParams";
import { buildColumnsFromControlSettings } from "../../../../common/utils/controlSettingColumnUtils";
import AddCityCategory from "../components/AddCityCategory";
import { cityCategoryDelete, cityCategoryList } from "../services/CityCategoryService";
import type { CityCategoryItem } from "../types/CityCategory.types";

const DEFAULT_COLUMNS: ColumnDef<CityCategoryItem>[] = [
  { key: "cityCategoryID", label: "ID" },
  { key: "cityCategoryName", label: "City Category" },
];

export default function CityCategoryPage() {
  const { SourceFormId, searchParams } = usePageParams();
  const effectiveFormId =
    searchParams.get("f") || searchParams.get("formId") ? SourceFormId : 17;

  const listService = useCallback(() => cityCategoryList(effectiveFormId), [effectiveFormId]);

  const master = useMasterPage<CityCategoryItem>({
    defaultTitle: "City Category",
    defaultSubtitle: "Configure city tier categories (A/B/C).",
    formId: effectiveFormId,
    listService,
    deleteService: (row) => cityCategoryDelete(Number(row.cityCategoryID ?? row.cityCategoryId ?? 0)),
    idField: "cityCategoryID",
    nameField: "cityCategoryName",
  });

  const columns = useMemo(
    () => buildColumnsFromControlSettings<CityCategoryItem>(master.listSettings, DEFAULT_COLUMNS, master.data),
    [master.listSettings, master.data]
  );

  return (
    <div className="space-y-2">
      <PageHeaderSection
        title={master.pageTitle}
        subtitle={master.pageSubtitle}
        showAdd={master.permissions.allowAdd}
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
        onEdit={master.permissions.allowEdit ? master.handleEdit : undefined}
        onDelete={master.permissions.allowDelete ? master.setDeleteTarget : undefined}
      />

      <AddCityCategory
        isOpen={master.isDrawerOpen}
        onClose={master.handleCloseDrawer}
        recordIdToEdit={master.editId}
        selectedRow={master.selectedRow}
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
        itemName={String(master.deleteTarget?.cityCategoryName ?? "City Category")}
        loading={master.deleting}
      />

      <ToastContainer toasts={master.toasts} onDismiss={master.dismissToast} />
    </div>
  );
}
