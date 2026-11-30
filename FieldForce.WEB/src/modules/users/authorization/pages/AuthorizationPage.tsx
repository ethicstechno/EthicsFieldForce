import { useCallback, useEffect, useMemo, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCheck, faClipboardCheck, faXmark } from "@fortawesome/free-solid-svg-icons";
import PageHeaderSection from "../../../../common/components/PageHeaderSection";
import DataTable, { type ColumnDef } from "../../../../common/components/table/DataTable";
import { ToastContainer } from "../../../../common/components/Toast";
import { useMasterPage } from "../../../../common/hooks/useMasterPage";
import { useAuth } from "../../../../common/hooks/useAuth";
import {
  authorizationList,
  authorizeApproveReject,
  getApprovalLeavePendingDetails,
  getApprovalPendingDetails,
} from "../services/AuthorizationService";
import type { AuthorizationItem } from "../types/Authorization.types";

const ORDER_QUOTATION_COLUMNS: ColumnDef<Record<string, unknown>>[] = [
  { key: "documentNo", label: "Doc No" },
  { key: "documentDate", label: "Date" },
  { key: "billToParty", label: "Party" },
  { key: "branchName", label: "Branch" },
  { key: "categoryName", label: "Category" },
  { key: "totalUnitQty", label: "Qty" },
  { key: "totalAmount", label: "Amount" },
  { key: "status", label: "Status" },
];

const LEAVE_COLUMNS: ColumnDef<Record<string, unknown>>[] = [
  { key: "userName", label: "Employee" },
  { key: "leaveTypeName", label: "Leave Type" },
  { key: "leaveFromDate", label: "From" },
  { key: "leaveToDate", label: "To" },
  { key: "totalLeaveDays", label: "Days" },
  { key: "leaveReason", label: "Reason" },
  { key: "status", label: "Status" },
];

export default function AuthorizationPage() {
  const { user } = useAuth();
  const userId = Number((user as Record<string, unknown> | null)?.userID ?? (user as Record<string, unknown> | null)?.userId ?? 0);

  const listService = useCallback(() => authorizationList(userId), [userId]);

  const master = useMasterPage<AuthorizationItem>({
    defaultTitle: "Authorization",
    defaultSubtitle: "Review and approve or reject pending Orders, Quotations, and Leave requests.",
    formId: 225,
    listService,
    idField: "formId",
    nameField: "documentName",
  });

  const [selectedDocName, setSelectedDocName] = useState<string>("");
  const [pendingRows, setPendingRows] = useState<Record<string, unknown>[]>([]);
  const [loadingRows, setLoadingRows] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [actionModal, setActionModal] = useState<{
    rows: Record<string, unknown>[];
    isApprove: boolean;
  } | null>(null);
  const [remarks, setRemarks] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const docCards = useMemo(() => master.allData, [master.allData]);

  useEffect(() => {
    if (!selectedDocName && docCards.length > 0) {
      const withPending = docCards.find((d) => Number(d.documentCount ?? 0) > 0) ?? docCards[0];
      setSelectedDocName(String(withPending.documentName ?? ""));
    }
  }, [docCards, selectedDocName]);

  const fetchPendingList = useCallback(async () => {
    if (!selectedDocName || !userId) {
      setPendingRows([]);
      return;
    }
    setLoadingRows(true);
    try {
      const lower = selectedDocName.toLowerCase();
      const res = lower.includes("leave")
        ? await getApprovalLeavePendingDetails(userId)
        : await getApprovalPendingDetails(userId, selectedDocName);

      const list = Array.isArray(res)
        ? (res as Record<string, unknown>[])
        : Array.isArray((res as { data?: unknown })?.data)
        ? ((res as { data: Record<string, unknown>[] }).data)
        : [];
      setPendingRows(list);
      setPage(1);
    } catch {
      setPendingRows([]);
      master.showToast(`Failed to load pending ${selectedDocName} list.`, "danger");
    } finally {
      setLoadingRows(false);
    }
  }, [selectedDocName, userId, master.showToast]);

  useEffect(() => {
    void fetchPendingList();
  }, [fetchPendingList]);

  const isLeaveDoc = selectedDocName.toLowerCase().includes("leave");

  const activeColumns = useMemo<ColumnDef<Record<string, unknown>>[]>(() => {
    const base = isLeaveDoc ? LEAVE_COLUMNS : ORDER_QUOTATION_COLUMNS;
    return [
      ...base,
      {
        key: "_actions",
        label: "Decision",
        sortable: false,
        filterable: false,
        render: (_val, row) => (
          <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              onClick={() => {
                setRemarks("");
                setActionModal({ rows: [row], isApprove: true });
              }}
              className="px-2.5 py-1 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-semibold inline-flex items-center gap-1"
            >
              <FontAwesomeIcon icon={faCheck} />
              Approve
            </button>
            <button
              type="button"
              onClick={() => {
                setRemarks("");
                setActionModal({ rows: [row], isApprove: false });
              }}
              className="px-2.5 py-1 rounded-md bg-rose-600 hover:bg-rose-700 text-white text-[11px] font-semibold inline-flex items-center gap-1"
            >
              <FontAwesomeIcon icon={faXmark} />
              Reject
            </button>
          </div>
        ),
      },
    ];
  }, [isLeaveDoc]);

  const filteredRows = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    if (!q) return pendingRows;
    return pendingRows.filter((r) =>
      Object.values(r).some((v) => String(v ?? "").toLowerCase().includes(q))
    );
  }, [pendingRows, searchText]);

  const pagedRows = useMemo(() => {
    const start = (page - 1) * pageSize;
    return filteredRows.slice(start, start + pageSize);
  }, [filteredRows, page, pageSize]);

  const handleConfirmDecision = async () => {
    if (!actionModal) return;
    if (!actionModal.isApprove && !remarks.trim()) {
      master.showToast("Please enter remarks for rejection.", "danger");
      return;
    }
    setSubmitting(true);
    try {
      const payload = actionModal.rows.map((r) => ({
        documentId: Number(r.documentId ?? r.leaveApplicationId ?? 0),
        remarks: remarks.trim() || (actionModal.isApprove ? "Approved" : "Rejected"),
        isApprove: actionModal.isApprove,
        documentName: selectedDocName,
      }));
      const res = (await authorizeApproveReject(userId, payload)) as {
        success?: boolean;
        returnMessage?: string;
        code?: number;
      };
      if (res?.success !== false) {
        master.showToast(
          res?.returnMessage ||
            `${actionModal.rows.length} ${selectedDocName}(s) ${actionModal.isApprove ? "approved" : "rejected"} successfully.`,
          "success"
        );
        setActionModal(null);
        void master.refresh();
        void fetchPendingList();
      } else {
        master.showToast(res?.returnMessage || "Approval action failed.", "danger");
      }
    } catch {
      master.showToast("Failed to process approval.", "danger");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-3">
      <PageHeaderSection
        title={master.pageTitle}
        subtitle={master.pageSubtitle}
        showAdd={false}
        onRefresh={() => {
          void master.refresh();
          void fetchPendingList();
        }}
        showConfigure={true}
        onConfigure={master.openConfigure}
        loading={master.loading || loadingRows}
      />

      {/* Document Category Cards with Pending Counts */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {docCards.map((doc) => {
          const name = String(doc.documentName ?? "");
          const count = Number(doc.documentCount ?? 0);
          const isActive = selectedDocName === name;
          return (
            <button
              key={name}
              type="button"
              onClick={() => setSelectedDocName(name)}
              className={`text-left rounded-xl border p-3.5 transition shadow-sm flex items-center justify-between ${
                isActive
                  ? "border-primary bg-primary/5 dark:bg-primary/10 ring-1 ring-primary/30"
                  : "border-line dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-primary/40"
              }`}
            >
              <div className="space-y-0.5">
                <div className="text-xs font-bold text-gray-800 dark:text-slate-100 flex items-center gap-1.5">
                  <FontAwesomeIcon icon={faClipboardCheck} className={isActive ? "text-primary" : "text-secondary-sub"} />
                  <span>{name}</span>
                </div>
                <div className="text-[11px] text-secondary-sub">Pending Approvals</div>
              </div>
              <span
                className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                  count > 0
                    ? "bg-amber-100 text-amber-800 dark:bg-amber-950/50 dark:text-amber-300"
                    : "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400"
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Pending Approvals DataTable */}
      <DataTable
        columns={activeColumns}
        data={pagedRows}
        loading={loadingRows}
        totalItems={filteredRows.length}
        currentPage={page}
        rowsPerPage={pageSize}
        onPageChange={setPage}
        onRowsPerPageChange={(s) => {
          setPageSize(s);
          setPage(1);
        }}
        searchValue={searchText}
        onSearch={(v) => {
          setSearchText(v);
          setPage(1);
        }}
        selectable={true}
        rowKeyField="documentId"
        bulkActions={[
          {
            key: "approve",
            label: "Approve Selected",
            onClick: (rows) => {
              setRemarks("");
              setActionModal({ rows, isApprove: true });
            },
          },
          {
            key: "reject",
            label: "Reject Selected",
            variant: "danger",
            onClick: (rows) => {
              setRemarks("");
              setActionModal({ rows, isApprove: false });
            },
          },
        ]}
        emptyMessage={selectedDocName ? `No pending ${selectedDocName} approvals.` : "Select a document above."}
      />

      {/* Approve / Reject Remarks Modal */}
      {actionModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-slate-950/50 backdrop-blur-[1px]" onClick={() => !submitting && setActionModal(null)} />
          <div className="relative z-10 w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl border border-line dark:border-slate-800 shadow-2xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-gray-800 dark:text-white">
                {actionModal.isApprove ? "Approve" : "Reject"} {selectedDocName} ({actionModal.rows.length})
              </h3>
              <button
                type="button"
                disabled={submitting}
                onClick={() => setActionModal(null)}
                className="text-gray-400 hover:text-gray-600 text-xs"
              >
                <FontAwesomeIcon icon={faXmark} />
              </button>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-gray-700 dark:text-slate-300">
                Remarks {!actionModal.isApprove && <span className="text-red-500">*</span>}
              </label>
              <textarea
                rows={3}
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                placeholder={actionModal.isApprove ? "Optional approval remarks..." : "Enter rejection reason..."}
                className="w-full px-3 py-2 text-xs rounded-lg border border-line dark:border-slate-700 bg-white dark:bg-slate-800 focus:outline-none focus:border-primary"
              />
            </div>

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                disabled={submitting}
                onClick={() => setActionModal(null)}
                className="px-3.5 py-1.5 rounded-lg border border-line dark:border-slate-700 text-xs font-medium"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={() => void handleConfirmDecision()}
                className={`px-4 py-1.5 rounded-lg text-white text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-60 ${
                  actionModal.isApprove ? "bg-emerald-600 hover:bg-emerald-700" : "bg-rose-600 hover:bg-rose-700"
                }`}
              >
                <FontAwesomeIcon icon={actionModal.isApprove ? faCheck : faXmark} />
                <span>{submitting ? "Processing..." : actionModal.isApprove ? "Confirm Approve" : "Confirm Reject"}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      <ToastContainer toasts={master.toasts} onDismiss={master.dismissToast} />
    </div>
  );
}
