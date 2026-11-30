import { useCallback, useMemo } from "react";
import PageHeaderSection from "../../../../common/components/PageHeaderSection";
import DataTable, { type ColumnDef } from "../../../../common/components/table/DataTable";
import DeleteModal from "../../../../common/components/table/DeleteModal";
import ConfigureColumnsModal from "../../../../common/components/table/ConfigureColumnsModal";
import { ToastContainer } from "../../../../common/components/Toast";
import { useMasterPage } from "../../../../common/hooks/useMasterPage";
import { buildColumnsFromControlSettings } from "../../../../common/utils/controlSettingColumnUtils";
import AddProduct from "../components/AddProduct";
import { productDelete, productList } from "../services/ProductService";
import type { ProductItem } from "../types/Product.types";

const DEFAULT_COLUMNS: ColumnDef<ProductItem>[] = [
  { key: "productName", label: "Product Name" },
  { key: "productGroupName", label: "Product Group" },
  { key: "mrp", label: "MRP" },
];

export default function ProductPage() {
  const listService = useCallback(() => productList(), []);

  const master = useMasterPage<ProductItem>({
    defaultTitle: "Product",
    defaultSubtitle: "Manage products, SKUs, and pricing.",
    formId: 233,
    listService,
    deleteService: (row) => productDelete(Number(row.productId ?? 0)),
    idField: "productId",
    nameField: "productName",
  });

  const columns = useMemo(
    () => buildColumnsFromControlSettings<ProductItem>(master.listSettings, DEFAULT_COLUMNS, master.data),
    [master.listSettings, master.data]
  );

  return (
    <div className="space-y-3">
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

      <AddProduct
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
        itemName={String(master.deleteTarget?.productName ?? "Product")}
        loading={master.deleting}
      />

      <ToastContainer toasts={master.toasts} onDismiss={master.dismissToast} />
    </div>
  );
}
