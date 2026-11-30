import { useCallback, useMemo } from "react";
import PageHeaderSection from "../../../../common/components/PageHeaderSection";
import DataTable, { type ColumnDef } from "../../../../common/components/table/DataTable";
import DeleteModal from "../../../../common/components/table/DeleteModal";
import ConfigureColumnsModal from "../../../../common/components/table/ConfigureColumnsModal";
import { ToastContainer } from "../../../../common/components/Toast";
import { useMasterPage } from "../../../../common/hooks/useMasterPage";
import { useAuth } from "../../../../common/hooks/useAuth";
import { buildColumnsFromControlSettings } from "../../../../common/utils/controlSettingColumnUtils";
import AddOrder from "../components/AddOrder";
import { orderList, orderDelete } from "../services/OrderService";
import type { OrderItem } from "../types/Order.types";

const DEFAULT_COLUMNS: ColumnDef<OrderItem>[] = [
  { key: "documentNo", label: "Doc No" },
  { key: "orderDate", label: "Date" },
  { key: "accountName", label: "Party" },
  { key: "orderAmount", label: "Amount" },
  { key: "orderStatusName", label: "Status" },
];

export default function OrderPage() {
  const { user } = useAuth();
  const userId = Number((user as Record<string, unknown> | null)?.userID ?? (user as Record<string, unknown> | null)?.userId ?? 0);

  const listService = useCallback(() => orderList(userId), [userId]);

  const master = useMasterPage<OrderItem>({
    defaultTitle: "Orders",
    defaultSubtitle: "Manage field sales orders and dealer orders.",
    formId: 214,
    listService,
    deleteService: (row) => orderDelete(Number(row.orderId ?? 0), userId),
    idField: "orderId",
    nameField: "accountName",
  });

  const columns = useMemo(
    () => buildColumnsFromControlSettings<OrderItem>(master.listSettings, DEFAULT_COLUMNS, master.data),
    [master.listSettings, master.data]
  );

  const suggestedDocNo = useMemo(() => {
    const maxNo = master.allData.reduce((max, r) => {
      const n = Number(r.documentNo ?? r.orderId ?? 0);
      return Number.isFinite(n) && n > max ? n : max;
    }, 0);
    return maxNo > 0 ? String(maxNo + 1) : "1";
  }, [master.allData]);

  return (
    <div className="space-y-3">
      {master.isDrawerOpen ? (
        <AddOrder
          isOpen={master.isDrawerOpen}
          onClose={master.handleCloseDrawer}
          recordIdToEdit={master.editId}
          selectedRow={master.selectedRow}
          onSaveSuccess={master.handleSaveSuccess}
          onSaveError={master.handleSaveError}
          isViewMode={master.isViewMode}
          addSettings={master.addSettings}
          suggestedDocNo={suggestedDocNo}
        />
      ) : (
        <>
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
        </>
      )}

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
        itemName={String(master.deleteTarget?.accountName ?? "Orders")}
        loading={master.deleting}
      />

      <ToastContainer toasts={master.toasts} onDismiss={master.dismissToast} />
    </div>
  );
}
