import { useCallback, useMemo, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCalendarAlt, faTableList } from "@fortawesome/free-solid-svg-icons";
import PageHeaderSection from "../../../../common/components/PageHeaderSection";
import DataTable, { type ColumnDef } from "../../../../common/components/table/DataTable";
import DeleteModal from "../../../../common/components/table/DeleteModal";
import ConfigureColumnsModal from "../../../../common/components/table/ConfigureColumnsModal";
import { ToastContainer } from "../../../../common/components/Toast";
import { useMasterPage } from "../../../../common/hooks/useMasterPage";
import { useAuth } from "../../../../common/hooks/useAuth";
import { buildColumnsFromControlSettings } from "../../../../common/utils/controlSettingColumnUtils";
import AddTourPlan from "../components/AddTourPlan";
import TourPlanCalendar from "../components/TourPlanCalendar";
import { tourPlanList, tourPlanDelete } from "../services/TourPlanService";
import type { TourPlanItem } from "../types/TourPlan.types";

const DEFAULT_COLUMNS: ColumnDef<TourPlanItem>[] = [
  { key: "planDate", label: "Plan Date" },
  { key: "cityStateCountry", label: "City" },
  { key: "accountName", label: "Party" },
  { key: "purpose", label: "Purpose" },
];

function fmtYyyyMmDd(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export default function TourPlanPage() {
  const { user } = useAuth();
  const userId = Number((user as Record<string, unknown> | null)?.userID ?? (user as Record<string, unknown> | null)?.userId ?? 0);
  const [viewMode, setViewMode] = useState<"calendar" | "table">("calendar");
  const [currentMonth, setCurrentMonth] = useState<Date>(() => new Date());
  const [selectedPlanDate, setSelectedPlanDate] = useState<string>("");

  const monthFromDate = useMemo(
    () => fmtYyyyMmDd(new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1)),
    [currentMonth]
  );
  const monthToDate = useMemo(
    () => fmtYyyyMmDd(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 0)),
    [currentMonth]
  );

  const listService = useCallback(
    () => tourPlanList(userId, monthFromDate, monthToDate),
    [userId, monthFromDate, monthToDate]
  );

  const master = useMasterPage<TourPlanItem>({
    defaultTitle: "Tour Plan",
    defaultSubtitle: "Plan and approve monthly/weekly field tour schedules.",
    formId: 206,
    listService,
    deleteService: (row) => tourPlanDelete(Number(row.tourPlanId ?? 0), userId),
    idField: "tourPlanId",
    nameField: "accountName",
  });

  const columns = useMemo(
    () => buildColumnsFromControlSettings<TourPlanItem>(master.listSettings, DEFAULT_COLUMNS, master.data),
    [master.listSettings, master.data]
  );

  const handleOpenAddForDate = (yyyyMmDd: string) => {
    setSelectedPlanDate(yyyyMmDd);
    master.handleAdd();
  };

  return (
    <div className="space-y-3">
      <PageHeaderSection
        title={master.pageTitle}
        subtitle={master.pageSubtitle}
        showAdd={true}
        onAdd={() => {
          setSelectedPlanDate("");
          master.handleAdd();
        }}
        onRefresh={() => void master.refresh()}
        showConfigure={true}
        onConfigure={master.openConfigure}
        loading={master.loading}
      />

      {/* View Mode Switcher */}
      <div className="flex items-center justify-end">
        <div className="inline-flex rounded-lg border border-line dark:border-slate-700 bg-white dark:bg-slate-900 p-0.5 shadow-sm">
          <button
            type="button"
            onClick={() => setViewMode("calendar")}
            className={`px-3 py-1 rounded-md text-xs font-semibold inline-flex items-center gap-1.5 transition ${
              viewMode === "calendar"
                ? "bg-primary text-white"
                : "text-gray-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
            }`}
          >
            <FontAwesomeIcon icon={faCalendarAlt} />
            Calendar
          </button>
          <button
            type="button"
            onClick={() => setViewMode("table")}
            className={`px-3 py-1 rounded-md text-xs font-semibold inline-flex items-center gap-1.5 transition ${
              viewMode === "table"
                ? "bg-primary text-white"
                : "text-gray-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
            }`}
          >
            <FontAwesomeIcon icon={faTableList} />
            Table
          </button>
        </div>
      </div>

      {viewMode === "calendar" ? (
        <TourPlanCalendar
          currentMonth={currentMonth}
          onMonthChange={setCurrentMonth}
          events={master.allData}
          loading={master.loading}
          onSelectDate={handleOpenAddForDate}
          onSelectEvent={(item) => {
            setSelectedPlanDate("");
            master.handleEdit(item);
          }}
        />
      ) : (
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
      )}

      <AddTourPlan
        isOpen={master.isDrawerOpen}
        onClose={master.handleCloseDrawer}
        recordIdToEdit={master.editId}
        selectedRow={master.selectedRow}
        defaultPlanDate={selectedPlanDate}
        onSaveSuccess={master.handleSaveSuccess}
        onSaveError={master.handleSaveError}
        onRequestDelete={(row) => {
          master.handleCloseDrawer();
          master.setDeleteTarget(row as TourPlanItem);
        }}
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
        itemName={String(master.deleteTarget?.accountName ?? master.deleteTarget?.purpose ?? "Tour Plan")}
        loading={master.deleting}
      />

      <ToastContainer toasts={master.toasts} onDismiss={master.dismissToast} />
    </div>
  );
}
