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
  const { formId: paramFormId } = usePageParams();
  const effectiveFormId = paramFormId || 210;

  const listService = useCallback(() => leaveApplicationList(userId, effectiveFormId), [userId, effectiveFormId]);

  const master = useMasterPage<LeaveApplicationItem>({
    defaultTitle: "Leave Application",
    defaultSubtitle: "Manage employee leave requests and approvals.",
    formId: effectiveFormId,
    listService,
    deleteService: (row) => leaveApplicationDelete(Number(row.leaveApplicationId ?? 0), userId),
    idField: "leaveApplicationId",
    nameField: "leaveTypeName",
  });

  const columns = useMemo(
    () => buildColumnsFromControlSettings<LeaveApplicationItem>(master.listSettings, DEFAULT_COLUMNS, master.data),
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
          const status = String(row.leaveApprovalStatusName ?? "").trim();
          const isApproved = status.toLowerCase() === "approved" || status.toLowerCase() === "active";
          return (
            <MobileRecordCard
              code={`#${String(row.leaveApplicationId ?? "")}`}
              title={String(row.userName ?? "") || "—"}
              subtitle={`${String(row.leaveTypeName ?? "") || "—"} | ${String(row.leaveFromDate ?? "") || "—"}`}
              statusLabel={status || undefined}
              isActive={isApproved}
              fields={[
                { label: "Leave Type", value: String(row.leaveTypeName ?? "") || "—" },
                { label: "From Date", value: String(row.leaveFromDate ?? "") || "—" },
                { label: "To Date", value: String(row.leaveToDate ?? "") || "—" },
                { label: "Days", value: String(r.totalDays ?? r.noOfDays ?? "—") || "—" },
                { label: "Reason", value: String(r.reason ?? r.remarks ?? "—") || "—" },
              ]}
              onView={() => master.handleView(row)}
              onEdit={() => master.handleEdit(row)}
              onDelete={() => master.setDeleteTarget(row)}
            />
          );
        }}
      />

      <AddLeaveApplication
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
        itemName={String(master.deleteTarget?.leaveTypeName ?? "Leave Application")}
        loading={master.deleting}
      />

      <ToastContainer toasts={master.toasts} onDismiss={master.dismissToast} />
    </div>
  );
}
