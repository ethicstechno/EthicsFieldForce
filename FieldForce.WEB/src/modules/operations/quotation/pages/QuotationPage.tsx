import { useCallback, useMemo } from "react";
import PageHeaderSection from "../../../../common/components/PageHeaderSection";
import DataTable, { type ColumnDef } from "../../../../common/components/table/DataTable";
import DeleteModal from "../../../../common/components/table/DeleteModal";
import ConfigureColumnsModal from "../../../../common/components/table/ConfigureColumnsModal";
import { ToastContainer } from "../../../../common/components/Toast";
import { useMasterPage } from "../../../../common/hooks/useMasterPage";
import { useAuth } from "../../../../common/hooks/useAuth";
import { buildColumnsFromControlSettings } from "../../../../common/utils/controlSettingColumnUtils";
import AddQuotation from "../components/AddQuotation";
import { quotationList, quotationDelete } from "../services/QuotationService";
import type { QuotationItem } from "../types/Quotation.types";

const DEFAULT_COLUMNS: ColumnDef<QuotationItem>[] = [
  { key: "documentNo", label: "Doc No" },
  { key: "quotationDate", label: "Date" },
  { key: "accountName", label: "Party" },
  { key: "quotationAmount", label: "Amount" },
  { key: "quotationStatusName", label: "Status" },
];

export default function QuotationPage() {
  const { user } = useAuth();
  const userId = Number((user as Record<string, unknown> | null)?.userID ?? (user as Record<string, unknown> | null)?.userId ?? 0);

  const listService = useCallback(() => quotationList(userId), [userId]);

  const master = useMasterPage<QuotationItem>({
    defaultTitle: "Quotations",
    defaultSubtitle: "Create and manage customer quotations.",
    formId: 213,
    listService,
    deleteService: (row) => quotationDelete(Number(row.quotationId ?? 0), userId),
    idField: "quotationId",
    nameField: "accountName",
  });

  const columns = useMemo(
    () => buildColumnsFromControlSettings<QuotationItem>(master.listSettings, DEFAULT_COLUMNS, master.data),
    [master.listSettings, master.data]
  );

  const suggestedDocNo = useMemo(() => {
    const maxNo = master.allData.reduce((max, r) => {
      const n = Number(r.documentNo ?? r.quotationId ?? 0);
      return Number.isFinite(n) && n > max ? n : max;
    }, 0);
    return maxNo > 0 ? String(maxNo + 1) : "1";
  }, [master.allData]);

  return (
    <div className="space-y-3">
      {master.isDrawerOpen ? (
        <AddQuotation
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
        itemName={String(master.deleteTarget?.accountName ?? "Quotations")}
        loading={master.deleting}
      />

      <ToastContainer toasts={master.toasts} onDismiss={master.dismissToast} />
    </div>
  );
}
