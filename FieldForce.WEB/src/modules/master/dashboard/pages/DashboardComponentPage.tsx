import { useCallback, useMemo, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faChartBar, faChartLine, faChartPie, faTable, faStar } from "@fortawesome/free-solid-svg-icons";
import PageHeaderSection from "../../../../common/components/PageHeaderSection";
import DataTable, { type ColumnDef } from "../../../../common/components/table/DataTable";
import DeleteModal from "../../../../common/components/table/DeleteModal";
import ConfigureColumnsModal from "../../../../common/components/table/ConfigureColumnsModal";
import { ToastContainer } from "../../../../common/components/Toast";
import { useMasterPage } from "../../../../common/hooks/useMasterPage";
import { buildColumnsFromControlSettings } from "../../../../common/utils/controlSettingColumnUtils";
import AddDashboardComponent from "./AddDashboardComponent";
import {
  dashboardComponentMasterList,
  dashboardComponentMasterDelete,
  type DashboardComponentItem,
} from "../services/DashboardComponentSettingService";

export const COMPONENT_TYPE_LABELS: Record<number, { label: string; color: string }> = {
  1: { label: "KPI Widget", color: "bg-blue-50 text-blue-700 border-blue-200/80 dark:bg-blue-950/70 dark:text-blue-300 dark:border-blue-700/60" },
  2: { label: "Data Grid", color: "bg-slate-100 text-slate-700 border-slate-200/80 dark:bg-slate-800/90 dark:text-slate-200 dark:border-slate-700" },
  3: { label: "Chart", color: "bg-indigo-50 text-indigo-700 border-indigo-200/80 dark:bg-indigo-950/70 dark:text-indigo-300 dark:border-indigo-700/60" },
  4: { label: "Line Chart", color: "bg-indigo-50 text-indigo-700 border-indigo-200/80 dark:bg-indigo-950/70 dark:text-indigo-300 dark:border-indigo-700/60" },
  5: { label: "Area Chart", color: "bg-amber-50 text-amber-700 border-amber-200/80 dark:bg-amber-950/70 dark:text-amber-300 dark:border-amber-700/60" },
  6: { label: "Pie Chart", color: "bg-rose-50 text-rose-700 border-rose-200/80 dark:bg-rose-950/70 dark:text-rose-300 dark:border-rose-700/60" },
  7: { label: "Donut Chart", color: "bg-pink-50 text-pink-700 border-pink-200/80 dark:bg-pink-950/70 dark:text-pink-300 dark:border-pink-700/60" },
  8: { label: "Funnel Chart", color: "bg-purple-50 text-purple-700 border-purple-200/80 dark:bg-purple-950/70 dark:text-purple-300 dark:border-purple-700/60" },
  9: { label: "Gauge Chart", color: "bg-cyan-50 text-cyan-700 border-cyan-200/80 dark:bg-cyan-950/70 dark:text-cyan-300 dark:border-cyan-700/60" },
  10: { label: "Calendar", color: "bg-emerald-50 text-emerald-700 border-emerald-200/80 dark:bg-emerald-950/70 dark:text-emerald-300 dark:border-emerald-700/60" },
  11: { label: "Gantt Chart", color: "bg-teal-50 text-teal-700 border-teal-200/80 dark:bg-teal-950/70 dark:text-teal-300 dark:border-teal-700/60" },
  12: { label: "Kanban Board", color: "bg-violet-50 text-violet-700 border-violet-200/80 dark:bg-violet-950/70 dark:text-violet-300 dark:border-violet-700/60" },
  13: { label: "List Widget", color: "bg-sky-50 text-sky-700 border-sky-200/80 dark:bg-sky-950/70 dark:text-sky-300 dark:border-sky-700/60" },
  14: { label: "Task List", color: "bg-lime-50 text-lime-700 border-lime-200/80 dark:bg-lime-950/70 dark:text-lime-300 dark:border-lime-700/60" },
  16: { label: "World Map", color: "bg-emerald-50 text-emerald-700 border-emerald-200/80 dark:bg-emerald-950/70 dark:text-emerald-300 dark:border-emerald-700/60" },
  17: { label: "Embedded Report", color: "bg-orange-50 text-orange-700 border-orange-200/80 dark:bg-orange-950/70 dark:text-orange-300 dark:border-orange-700/60" },
  18: { label: "KPI Group", color: "bg-blue-50 text-blue-700 border-blue-200/80 dark:bg-blue-950/70 dark:text-blue-300 dark:border-blue-700/60" },
};

export function getTypeIcon(typeId: number, _chartType?: string | null) {
  if (typeId === 1 || typeId === 18) return <FontAwesomeIcon icon={faStar} className="w-3 h-3" />;
  if (typeId === 2) return <FontAwesomeIcon icon={faTable} className="w-3 h-3" />;
  if (typeId === 4 || typeId === 5) return <FontAwesomeIcon icon={faChartLine} className="w-3 h-3" />;
  if (typeId === 6 || typeId === 7) return <FontAwesomeIcon icon={faChartPie} className="w-3 h-3" />;
  return <FontAwesomeIcon icon={faChartBar} className="w-3 h-3" />;
}

type ComponentRow = DashboardComponentItem & Record<string, unknown>;

const DEFAULT_COLUMNS: ColumnDef<ComponentRow>[] = [
  { key: "componentTitle", label: "Component Title" },
  { key: "componentTypeName", label: "Type" },
  { key: "resultStoreProcedure", label: "Stored Procedure" },
  { key: "displayOrder", label: "Order" },
  { key: "width", label: "Width" },
  { key: "isActive", label: "Active" },
];

export default function DashboardComponentPage() {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [isViewMode, setIsViewMode] = useState(false);

  const listService = useCallback(async () => {
    const res = await dashboardComponentMasterList(1, 0, "", 0);
    if (res?.code === 200 && res?.data?.data) {
      return res.data.data as ComponentRow[];
    }
    return [];
  }, []);

  const deleteService = useCallback(async (row: ComponentRow) => {
    return await dashboardComponentMasterDelete({
      dashboardComponentId: Number(row.dashboardComponentId),
      userMasterId: 0,
      formId: 101,
      deletedDeviceId: "web",
    });
  }, []);

  const master = useMasterPage<ComponentRow>({
    defaultTitle: "Dashboard Components",
    defaultSubtitle: "Configure dashboard widgets, charts, SPs, and filters.",
    listService,
    deleteService,
    idField: "dashboardComponentId",
    nameField: "componentTitle",
  });

  const columns = useMemo(() => {
    const hasComponentCols = master.listSettings.some((s) =>
      ["componenttitle", "componenttypename", "resultstoreprocedure"].includes((s.fieldName || "").toLowerCase())
    );
    return buildColumnsFromControlSettings<ComponentRow>(
      hasComponentCols ? master.listSettings : [],
      DEFAULT_COLUMNS,
      master.data
    );
  }, [master.listSettings, master.data]);

  return (
    <div className="space-y-3">
      {isDrawerOpen ? (
        <AddDashboardComponent
          isOpen={isDrawerOpen}
          onClose={() => {
            setIsDrawerOpen(false);
            setEditId(null);
            setIsViewMode(false);
          }}
          editingId={editId}
          isViewMode={isViewMode}
          formId={101}
          onSaveSuccess={(msg) => {
            setIsDrawerOpen(false);
            setEditId(null);
            setIsViewMode(false);
            void master.refresh();
            master.showToast(msg || "Dashboard component saved.", "success");
          }}
          onSaveError={(msg) => {
            master.showToast(msg || "Failed to save component.", "danger");
          }}
        />
      ) : (
        <>
          <PageHeaderSection
            title={master.pageTitle}
            subtitle={master.pageSubtitle}
            showAdd={true}
            onAdd={() => {
              setEditId(null);
              setIsViewMode(false);
              setIsDrawerOpen(true);
            }}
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
            onView={(row) => {
              setEditId(Number(row.dashboardComponentId));
              setIsViewMode(true);
              setIsDrawerOpen(true);
            }}
            onEdit={(row) => {
              setEditId(Number(row.dashboardComponentId));
              setIsViewMode(false);
              setIsDrawerOpen(true);
            }}
            onDelete={(row) => master.setDeleteTarget(row)}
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
        itemName={String(master.deleteTarget?.componentTitle ?? "Component")}
        loading={master.deleting}
      />

      <ToastContainer toasts={master.toasts} onDismiss={master.dismissToast} />
    </div>
  );
}
