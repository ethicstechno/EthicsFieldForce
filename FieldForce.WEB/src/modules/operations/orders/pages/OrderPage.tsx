import { useCallback, useEffect, useMemo, useState } from "react";
import { useLocation } from "react-router-dom";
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
import type { TransactionLineItem } from "../../../../common/components/forms/TransactionProductGrid";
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
  const location = useLocation();
  const { user } = useAuth();
  const userId = Number((user as Record<string, unknown> | null)?.userID ?? (user as Record<string, unknown> | null)?.userId ?? 0);
  const { formId: paramFormId } = usePageParams();
  const effectiveFormId = paramFormId || 214;
  const [convertData, setConvertData] = useState<{ header: Record<string, unknown>; items: TransactionLineItem[] } | null>(null);
  const [viewMode, setViewMode] = useState<"grid" | "table">(() =>
    typeof window !== "undefined" && window.innerWidth < 768 ? "grid" : "table"
  );
  const [visibleCount, setVisibleCount] = useState(20);

  const listService = useCallback(() => orderList(userId, effectiveFormId), [userId, effectiveFormId]);

  const master = useMasterPage<OrderItem>({
    defaultTitle: "Orders",
    defaultSubtitle: "Manage field sales orders and dealer orders.",
    formId: effectiveFormId,
    listService,
    deleteService: (row) => orderDelete(Number(row.orderId ?? 0), userId),
    idField: "orderId",
    nameField: "accountName",
  });

  const columns = useMemo(
    () => buildColumnsFromControlSettings<OrderItem>(master.listSettings, DEFAULT_COLUMNS, master.data),
    [master.listSettings, master.data]
  );

  useEffect(() => {
    setVisibleCount(20);
  }, [master.searchString, master.allData]);

  const suggestedDocNo = useMemo(() => {
    const maxNo = master.allData.reduce((max, r) => {
      const n = Number(r.documentNo ?? r.orderId ?? 0);
      return Number.isFinite(n) && n > max ? n : max;
    }, 0);
    return maxNo > 0 ? String(maxNo + 1) : "1";
  }, [master.allData]);

  useEffect(() => {
    const state = location.state as {
      convertFromQuotation?: { header: Record<string, unknown>; items: TransactionLineItem[] };
    } | null;
    if (state?.convertFromQuotation) {
      setConvertData(state.convertFromQuotation);
      master.handleAdd();
      window.history.replaceState({}, "");
    }
  }, [location.state]);

  return (
    <div className="space-y-2">
      {master.isDrawerOpen ? (
        <AddOrder
          isOpen={master.isDrawerOpen}
          onClose={() => {
            setConvertData(null);
            master.handleCloseDrawer();
          }}
          recordIdToEdit={master.editId}
          selectedRow={master.selectedRow}
          onSaveSuccess={(msg) => {
            setConvertData(null);
            master.handleSaveSuccess(msg);
          }}
          onSaveError={master.handleSaveError}
          isViewMode={master.isViewMode}
          canEdit={master.permissions.allowEdit}
          onSwitchToEdit={() => master.selectedRow && master.handleEdit(master.selectedRow)}
          addSettings={master.addSettings}
          suggestedDocNo={suggestedDocNo}
          convertFromQuotation={convertData}
          sourceFormId={effectiveFormId}
        />
      ) : (
        <>
          <PageHeaderSection
            title={master.pageTitle}
            subtitle={master.pageSubtitle}
            showAdd={master.permissions.allowAdd}
            onAdd={master.permissions.allowAdd ? master.handleAdd : undefined}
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
              const status = String(row.orderStatusName ?? "").trim();
              const isActive = status.toLowerCase() === "open" || status.toLowerCase() === "approved" || status.toLowerCase() === "active" || status.toLowerCase() === "completed";
              const docNo = String(row.documentNo ?? "").trim();
              return (
                <MobileRecordCard
                  code={docNo ? `#${docNo}` : `#${String(row.orderId ?? "")}`}
                  title={String(row.accountName ?? "") || "—"}
                  subtitle={`${String(row.orderDate ?? "") || "—"}${status ? ` | ${status}` : ""}`}
                  statusLabel={status || undefined}
                  isActive={isActive}
                  fields={[
                    { label: "Doc No", value: docNo || "—" },
                    { label: "Date", value: String(row.orderDate ?? "") || "—" },
                    { label: "Amount", value: String(row.orderAmount ?? "—") },
                    { label: "Status", value: status || "—" },
                    { label: "Remarks", value: String(r.remarks ?? r.remark ?? "—") || "—" },
                  ]}
                  onView={() => master.handleView(row)}
                  onEdit={() => master.handleEdit(row)}
                  onDelete={() => master.setDeleteTarget(row)}
                />
              );
            }}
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
