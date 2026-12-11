import { useCallback, useEffect, useMemo, useState } from "react";
import PageHeaderSection from "../../../../common/components/PageHeaderSection";
import DataTable, { type ColumnDef } from "../../../../common/components/table/DataTable";
import MobileRecordCard from "../../../../common/components/table/MobileRecordCard";
import DeleteModal from "../../../../common/components/table/DeleteModal";
import ConfigureColumnsModal from "../../../../common/components/table/ConfigureColumnsModal";
import { ToastContainer } from "../../../../common/components/Toast";
import { useMasterPage } from "../../../../common/hooks/useMasterPage";
import { useAuth } from "../../../../common/hooks/useAuth";
import { usePageParams } from "../../../../common/hooks/usePageParams";
import { buildColumnsFromControlSettings } from "../../../../common/utils/controlSettingColumnUtils";
import AddExpense from "../components/AddExpense";
import { expenseDelete, expenseEntryList } from "../services/ExpenseService";
import type { ExpenseItem } from "../types/Expense.types";

const DEFAULT_COLUMNS: ColumnDef<ExpenseItem>[] = [
  { key: "expenseDate", label: "Date" },
  { key: "expenseTypeName", label: "Type" },
  { key: "eligibleAmount", label: "Limit", align: "right" },
  { key: "expenseAmount", label: "Expense", align: "right" },
  { key: "cityName", label: "Place" },
];

export default function ExpenseEntryPage() {
  const { user } = useAuth();
  const userId = Number(
    (user as Record<string, unknown> | null)?.userID ??
    (user as Record<string, unknown> | null)?.userId ??
    0
  );
  const { formId: paramFormId } = usePageParams();
  const effectiveFormId = paramFormId || 207;

  const listService = useCallback(
    () => expenseEntryList(userId, "2024-01-01", undefined, effectiveFormId),
    [userId, effectiveFormId]
  );

  const master = useMasterPage<ExpenseItem>({
    defaultTitle: "Expense Entry",
    defaultSubtitle: "Create and manage your field expense claims.",
    formId: effectiveFormId,
    listService,
    deleteService: (row) => expenseDelete(Number(row.expenseId ?? 0), userId),
    idField: "expenseId",
    nameField: "expenseTypeName",
  });

  const columns = useMemo(
    () => buildColumnsFromControlSettings<ExpenseItem>(master.listSettings, DEFAULT_COLUMNS, master.data),
    [master.listSettings, master.data]
  );

  const [viewMode, setViewMode] = useState<"grid" | "table">(() =>
    typeof window !== "undefined" && window.innerWidth < 768 ? "grid" : "table"
  );
  const [visibleCount, setVisibleCount] = useState(20);

  useEffect(() => {
    setVisibleCount(20);
  }, [master.searchString, master.allData]);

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
        viewMode={viewMode}
        onViewModeChange={setViewMode}
      />

      <DataTable
        columns={columns}
        data={viewMode === "grid" ? master.allData.slice(0, visibleCount) : master.data}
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
        renderMode={viewMode}
        onRenderModeChange={setViewMode}
        infiniteScroll={viewMode === "grid"}
        hasMore={visibleCount < master.allData.length}
        onLoadMore={() => setVisibleCount((c) => Math.min(c + 20, master.allData.length))}
        renderGridItem={(row) => {
          const r = row as unknown as Record<string, unknown>;
          const status = String(r.expenseStatusName ?? "").trim();
          const isApproved = status.toLowerCase() === "approved" || status.toLowerCase() === "active";
          return (
            <MobileRecordCard
              code={`#${String(row.expenseId ?? "")}`}
              title={String(row.expenseTypeName ?? "") || "—"}
              subtitle={`${String(row.expenseDate ?? "") || "—"} | ${String(row.cityName ?? "") || "—"}`}
              statusLabel={status || undefined}
              isActive={isApproved}
              fields={[
                { label: "Date", value: String(row.expenseDate ?? "") || "—" },
                { label: "Amount", value: String(row.expenseAmount ?? "—") },
                { label: "Limit", value: String(row.eligibleAmount ?? "—") },
                { label: "Place", value: String(row.cityName ?? "") || "—" },
                { label: "Remarks", value: String(r.remarks ?? "") || "—" },
              ]}
              onView={master.permissions.allowView ? () => master.handleView(row) : undefined}
              onEdit={master.permissions.allowEdit ? () => master.handleEdit(row) : undefined}
              onDelete={master.permissions.allowDelete ? () => master.setDeleteTarget(row) : undefined}
            />
          );
        }}
      />

      <AddExpense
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
        itemName={String(master.deleteTarget?.expenseTypeName ?? "Expense Entry")}
        loading={master.deleting}
      />

      <ToastContainer toasts={master.toasts} onDismiss={master.dismissToast} />
    </div>
  );
}
