import { useCallback, useEffect, useMemo, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faMagnifyingGlass,
  faFileExcel,
  faCheck,
  faXmark,
} from "@fortawesome/free-solid-svg-icons";
import PageHeaderSection from "../../../../common/components/PageHeaderSection";
import { FormSelect } from "../../../../common/components/Forms";
import DataTable, { type ColumnDef } from "../../../../common/components/table/DataTable";
import DeleteModal from "../../../../common/components/table/DeleteModal";
import ApprovalModal from "../../../../common/components/table/ApprovalModal";
import ConfigureColumnsModal from "../../../../common/components/table/ConfigureColumnsModal";
import { ToastContainer } from "../../../../common/components/Toast";
import { useMasterPage } from "../../../../common/hooks/useMasterPage";
import { useAuth } from "../../../../common/hooks/useAuth";
import { buildColumnsFromControlSettings } from "../../../../common/utils/controlSettingColumnUtils";
import AddExpense from "../components/AddExpense";
import {
  expenseApproveList,
  expenseCompanyDropdown,
  expenseDelete,
  expenseMassApprove,
  expenseUserDropdown,
} from "../services/ExpenseService";
import type { ExpenseItem } from "../types/Expense.types";

const DEFAULT_COLUMNS: ColumnDef<ExpenseItem>[] = [
  { key: "userName", label: "User" },
  { key: "expenseDate", label: "Date" },
  { key: "expenseTypeName", label: "Expense Type" },
  { key: "cityName", label: "City" },
  { key: "expenseAmount", label: "Claimed", align: "right" },
  { key: "approvedAmount", label: "Approved", align: "right" },
  {
    key: "expenseStatusName",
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

function getMonthBoundsIso() {
  const now = new Date();
  const fmt = (d: Date) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  return {
    start: fmt(new Date(now.getFullYear(), now.getMonth(), 1)),
    end: fmt(new Date(now.getFullYear(), now.getMonth() + 1, 0)),
  };
}

export default function ExpensePage() {
  const { user } = useAuth();
  const userId = Number(
    (user as Record<string, unknown> | null)?.userID ??
    (user as Record<string, unknown> | null)?.userId ??
    0
  );

  const bounds = useMemo(() => getMonthBoundsIso(), []);
  const [fromDate, setFromDate] = useState(bounds.start);
  const [toDate, setToDate] = useState(bounds.end);
  const [selectedUserFilter, setSelectedUserFilter] = useState(0);
  const [selectedCompanyFilter, setSelectedCompanyFilter] = useState(0);

  const [userOptions, setUserOptions] = useState<{ id: number; name: string }[]>([]);
  const [companyOptions, setCompanyOptions] = useState<{ id: number; name: string }[]>([]);

  const [selectedRows, setSelectedRows] = useState<ExpenseItem[]>([]);
  const [approvalModalOpen, setApprovalModalOpen] = useState(false);
  const [approvalTargetRows, setApprovalTargetRows] = useState<ExpenseItem[]>([]);
  const [approvalLoading, setApprovalLoading] = useState(false);

  useEffect(() => {
    expenseUserDropdown()
      .then((res) => {
        if (Array.isArray(res)) {
          setUserOptions(
            res.map((u) => {
              const r = u as Record<string, unknown>;
              return { id: Number(r.userId ?? 0), name: String(r.userName ?? "") };
            })
          );
        }
      })
      .catch(() => { });

    expenseCompanyDropdown(userId)
      .then((res) => {
        if (Array.isArray(res)) {
          setCompanyOptions(
            res.map((c) => {
              const r = c as Record<string, unknown>;
              return {
                id: Number(r.companyMasterId ?? r.companyId ?? 0),
                name: String(r.companyName ?? ""),
              };
            })
          );
        }
      })
      .catch(() => { });
  }, [userId]);

  const listService = useCallback(
    () =>
      expenseApproveList({
        userId,
        startDate: fromDate,
        enddate: toDate,
        userIdFilter: selectedUserFilter,
        companyMasterId: selectedCompanyFilter,
      }),
    [userId, fromDate, toDate, selectedUserFilter, selectedCompanyFilter]
  );

  const master = useMasterPage<ExpenseItem>({
    defaultTitle: "Expense Approve/Reject",
    defaultSubtitle: "Review, filter, approve, reject, and export field force expense claims.",
    formId: 20,
    listService,
    deleteService: (row) => expenseDelete(Number(row.expenseId ?? 0), userId),
    idField: "expenseId",
    nameField: "expenseTypeName",
  });

  const columns = useMemo(
    () => buildColumnsFromControlSettings<ExpenseItem>(master.listSettings, DEFAULT_COLUMNS, master.data),
    [master.listSettings, master.data]
  );

  const handleExportCsv = () => {
    if (master.data.length === 0) {
      master.showToast("No records to export.", "danger");
      return;
    }
    const headers = columns.map((c) => c.label);
    const rows = master.data.map((row) =>
      columns
        .map((c) => {
          const val = String((row as Record<string, unknown>)[c.key] ?? "");
          return `"${val.replace(/"/g, '""')}"`;
        })
        .join(",")
    );
    const csv = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Expense_Approve_Reject_${fromDate}_${toDate}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const openApprovalFor = (rows: ExpenseItem[]) => {
    if (rows.length === 0) {
      master.showToast("Please select at least one expense.", "danger");
      return;
    }
    setApprovalTargetRows(rows);
    setApprovalModalOpen(true);
  };

  const handleConfirmApproval = async (action: "APPROVE" | "REJECT", remarks: string) => {
    if (approvalTargetRows.length === 0) return;
    setApprovalLoading(true);
    try {
      const payload = approvalTargetRows.map((r) => ({
        expenseId: Number(r.expenseId ?? 0),
        approvedAmount: Number(r.approvedAmount ?? r.expenseAmount ?? 0),
        remarks: remarks || (action === "APPROVE" ? "Approved" : "Rejected"),
        isApprove: action === "APPROVE",
      }));
      const res = await expenseMassApprove(payload);
      if (res.code === 200) {
        master.showToast(
          res.message ||
          `Expense(s) ${action === "APPROVE" ? "approved" : "rejected"} successfully.`,
          "success"
        );
        setApprovalModalOpen(false);
        setSelectedRows([]);
        void master.refresh();
      } else {
        master.showToast(res.message || "Failed to update expense status.", "danger");
      }
    } catch {
      master.showToast("Failed to update expense status.", "danger");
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
        showExport={true}
        onExport={handleExportCsv}
        showConfigure={true}
        onConfigure={master.openConfigure}
        loading={master.loading}
      />

      {/* Filter Bar matching old Expense Approve/Reject in new theme */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-line dark:border-slate-800 shadow-sm p-3">
        <div className="flex flex-wrap items-end gap-2.5">
          <div className="w-40">
            <label className="block text-[11px] font-medium text-secondary-sub mb-1">
              From Date
            </label>
            <input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="w-full rounded-xl border border-line dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-1.5 text-xs text-secondary dark:text-slate-100"
            />
          </div>

          <div className="w-40">
            <label className="block text-[11px] font-medium text-secondary-sub mb-1">
              To Date
            </label>
            <input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className="w-full rounded-xl border border-line dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-1.5 text-xs text-secondary dark:text-slate-100"
            />
          </div>

          <div className="flex-1 min-w-[180px]">
            <FormSelect
              label="User"
              value={selectedUserFilter}
              onChange={(val) => setSelectedUserFilter(Number(val) || 0)}
              placeholder="Please Select"
              options={[
                { value: 0, label: "Please Select" },
                ...userOptions.map((u) => ({ value: u.id, label: u.name })),
              ]}
            />
          </div>

          <div className="flex-1 min-w-[180px]">
            <FormSelect
              label="Company"
              value={selectedCompanyFilter}
              onChange={(val) => setSelectedCompanyFilter(Number(val) || 0)}
              placeholder="Please Select"
              options={[
                { value: 0, label: "Please Select" },
                ...companyOptions.map((c) => ({ value: c.id, label: c.name })),
              ]}
            />
          </div>

          <div className="flex items-center gap-1.5 pb-0.5">
            <button
              type="button"
              onClick={() => void master.refresh()}
              title="Search Expenses"
              className="w-9 h-8 rounded-xl bg-primary hover:bg-primary-hover text-white inline-flex items-center justify-center shadow-sm transition"
            >
              <FontAwesomeIcon icon={faMagnifyingGlass} className="text-xs" />
            </button>
            <button
              type="button"
              onClick={handleExportCsv}
              title="Export to CSV"
              className="w-9 h-8 rounded-xl bg-purple-600 hover:bg-purple-700 text-white inline-flex items-center justify-center shadow-sm transition"
            >
              <FontAwesomeIcon icon={faFileExcel} className="text-xs" />
            </button>
            <button
              type="button"
              onClick={() => openApprovalFor(selectedRows)}
              title="Approve Selected"
              className="w-9 h-8 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white inline-flex items-center justify-center shadow-sm transition"
            >
              <FontAwesomeIcon icon={faCheck} className="text-xs" />
            </button>
            <button
              type="button"
              onClick={() => openApprovalFor(selectedRows)}
              title="Reject Selected"
              className="w-9 h-8 rounded-xl bg-red-600 hover:bg-red-700 text-white inline-flex items-center justify-center shadow-sm transition"
            >
              <FontAwesomeIcon icon={faXmark} className="text-xs" />
            </button>
          </div>
        </div>
      </div>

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
        selectable={true}
        rowKeyField="expenseId"
        bulkActions={[
          {
            key: "approve-reject",
            label: "Approve / Reject Selected",
            variant: "primary",
            onClick: (rows) => {
              setSelectedRows(rows);
              openApprovalFor(rows);
            },
          },
        ]}
        onView={master.permissions.allowView ? master.handleView : undefined}
        onEdit={master.permissions.allowEdit ? master.handleEdit : undefined}
        onApprove={(row) => openApprovalFor([row])}
        onDelete={master.permissions.allowDelete ? master.setDeleteTarget : undefined}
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
      />

      <ApprovalModal
        isOpen={approvalModalOpen}
        onClose={() => setApprovalModalOpen(false)}
        title="Expense Approve / Reject"
        itemName={`${approvalTargetRows.length} expense(s)`}
        onConfirm={handleConfirmApproval}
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

      <DeleteModal
        isOpen={Boolean(master.deleteTarget)}
        onClose={() => master.setDeleteTarget(null)}
        onConfirm={() => void master.handleDeleteConfirm()}
        itemName={String(master.deleteTarget?.expenseTypeName ?? "Expense")}
        loading={master.deleting}
      />

      <ToastContainer toasts={master.toasts} onDismiss={master.dismissToast} />
    </div>
  );
}
