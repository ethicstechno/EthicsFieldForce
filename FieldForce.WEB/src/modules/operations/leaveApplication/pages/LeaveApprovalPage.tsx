import { useCallback, useEffect, useMemo, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCheck, faXmark } from "@fortawesome/free-solid-svg-icons";
import PageHeaderSection from "../../../../common/components/PageHeaderSection";
import DataTable, { type ColumnDef } from "../../../../common/components/table/DataTable";
import MobileRecordCard from "../../../../common/components/table/MobileRecordCard";
import ApprovalModal from "../../../../common/components/table/ApprovalModal";
import ConfigureColumnsModal from "../../../../common/components/table/ConfigureColumnsModal";
import { ToastContainer } from "../../../../common/components/Toast";
import { useMasterPage } from "../../../../common/hooks/useMasterPage";
import { useAuth } from "../../../../common/hooks/useAuth";
import { usePageParams } from "../../../../common/hooks/usePageParams";
import { buildColumnsFromControlSettings } from "../../../../common/utils/controlSettingColumnUtils";
import {
  leaveApplicationApproval,
  leaveApprovalPendingList,
} from "../services/LeaveApplicationService";
import type { LeaveApplicationItem } from "../types/LeaveApplication.types";

const DEFAULT_COLUMNS: ColumnDef<LeaveApplicationItem>[] = [
  { key: "userName", label: "Employee" },
  { key: "leaveTypeName", label: "Leave Type" },
  { key: "leaveApplicationDate", label: "Applied Date" },
  { key: "leaveFromDate", label: "From Date" },
  { key: "leaveToDate", label: "To Date" },
  { key: "leaveReason", label: "Reason" },
  {
    key: "leaveApprovalStatusName",
    label: "Status",
    render: (val) => {
      const s = String(val ?? "Pending");
      const lower = s.toLowerCase();
      const cls = lower.includes("approve")
        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
        : lower.includes("reject")
          ? "bg-red-50 text-red-700 border-red-200"
          : "bg-amber-50 text-amber-700 border-amber-200";
      return (
        <span className={`inline-flex px-2 py-0.5 rounded-full text-[11px] font-medium border ${cls}`}>
          {s}
        </span>
      );
    },
  },
];

export default function LeaveApprovalPage() {
  const { user } = useAuth();
  const userId = Number(
    (user as Record<string, unknown> | null)?.userID ??
    (user as Record<string, unknown> | null)?.userId ??
    0
  );
  const { formId: paramFormId } = usePageParams();
  const effectiveFormId = paramFormId || 211;

  const listService = useCallback(() => leaveApprovalPendingList(userId), [userId]);

  const master = useMasterPage<LeaveApplicationItem>({
    defaultTitle: "Leave Approval",
    defaultSubtitle: "Review, approve, and reject employee leave requests.",
    formId: effectiveFormId,
    listService,
    idField: "leaveApplicationId",
    nameField: "userName",
  });

  const columns = useMemo(
    () => buildColumnsFromControlSettings<LeaveApplicationItem>(master.listSettings, DEFAULT_COLUMNS, master.data),
    [master.listSettings, master.data]
  );

  const [viewMode, setViewMode] = useState<"grid" | "table">(() =>
    typeof window !== "undefined" && window.innerWidth < 768 ? "grid" : "table"
  );
  const [visibleCount, setVisibleCount] = useState(20);
  const [approvalTarget, setApprovalTarget] = useState<LeaveApplicationItem | null>(null);
  const [approvalLoading, setApprovalLoading] = useState(false);

  useEffect(() => {
    setVisibleCount(20);
  }, [master.searchString, master.allData]);

  const handleApprovalConfirm = async (action: "APPROVE" | "REJECT", remarks: string) => {
    if (!approvalTarget) return;
    setApprovalLoading(true);
    try {
      const res = (await leaveApplicationApproval({
        leaveApplicationId: Number(approvalTarget.leaveApplicationId ?? 0),
        userId,
        leaveApprovalStatus: action === "APPROVE" ? 2 : 3,
        leaveApprovalRemarks: remarks,
      })) as { success?: boolean; returnMessage?: string; message?: string };

      if (res?.success === false) {
        master.showToast(res.returnMessage || res.message || "Failed to update leave status", "danger");
      } else {
        master.showToast(
          res?.returnMessage || `Leave ${action === "APPROVE" ? "approved" : "rejected"} successfully.`,
          "success"
        );
        setApprovalTarget(null);
        await master.refresh();
      }
    } catch {
      master.showToast("Failed to update leave status", "danger");
    } finally {
      setApprovalLoading(false);
    }
  };

  return (
    <div className="space-y-2">
      <PageHeaderSection
        title={master.pageTitle}
        subtitle={master.pageSubtitle}
        showAdd={false}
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
        extraRowActions={(row) => (
          <div className="inline-flex items-center gap-1">
            <button
              type="button"
              onClick={() => setApprovalTarget(row)}
              className="w-7 h-7 rounded-lg inline-flex items-center justify-center text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 transition-colors"
              title="Approve"
            >
              <FontAwesomeIcon icon={faCheck} className="text-xs" />
            </button>
            <button
              type="button"
              onClick={() => setApprovalTarget(row)}
              className="w-7 h-7 rounded-lg inline-flex items-center justify-center text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
              title="Reject"
            >
              <FontAwesomeIcon icon={faXmark} className="text-xs" />
            </button>
          </div>
        )}
        renderMode={viewMode}
        onRenderModeChange={setViewMode}
        infiniteScroll={viewMode === "grid"}
        hasMore={visibleCount < master.allData.length}
        onLoadMore={() => setVisibleCount((c) => Math.min(c + 20, master.allData.length))}
        renderGridItem={(row, idx) => {
          const r = row as Record<string, unknown>;
          const status = String(r.leaveApprovalStatusName ?? "Pending").trim();
          const code = String(r.leaveApplicationId ?? idx + 1);
          return (
            <MobileRecordCard
              key={String(r.leaveApplicationId ?? idx)}
              code={`#${code}`}
              title={String(r.userName ?? r.leaveTypeName ?? "—")}
              subtitle={`${String(r.leaveFromDate ?? "")} - ${String(r.leaveToDate ?? "")}`}
              statusLabel={status}
              isActive={!status.toLowerCase().includes("reject")}
              fields={[
                { label: "Leave Type", value: String(r.leaveTypeName ?? "") },
                { label: "Applied Date", value: String(r.leaveApplicationDate ?? "") },
                { label: "From", value: String(r.leaveFromDate ?? "") },
                { label: "To", value: String(r.leaveToDate ?? "") },
                { label: "Reason", value: String(r.leaveReason ?? "") },
              ]}
              extraActions={
                <div className="inline-flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setApprovalTarget(row)}
                    className="w-7 h-7 rounded-lg bg-white/90 dark:bg-slate-800 border border-line dark:border-slate-700 inline-flex items-center justify-center text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 transition-colors"
                    title="Approve"
                  >
                    <FontAwesomeIcon icon={faCheck} className="text-xs" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setApprovalTarget(row)}
                    className="w-7 h-7 rounded-lg bg-white/90 dark:bg-slate-800 border border-line dark:border-slate-700 inline-flex items-center justify-center text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                    title="Reject"
                  >
                    <FontAwesomeIcon icon={faXmark} className="text-xs" />
                  </button>
                </div>
              }
            />
          );
        }}
      />

      <ApprovalModal
        isOpen={Boolean(approvalTarget)}
        onClose={() => setApprovalTarget(null)}
        title="Leave Approval Action"
        itemName={String(approvalTarget?.userName ?? approvalTarget?.leaveTypeName ?? "Leave Request")}
        onConfirm={handleApprovalConfirm}
        loading={approvalLoading}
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

      <ToastContainer toasts={master.toasts} onDismiss={master.dismissToast} />
    </div>
  );
}
