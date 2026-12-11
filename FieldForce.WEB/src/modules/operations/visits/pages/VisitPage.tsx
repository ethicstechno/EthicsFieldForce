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
import AddVisit from "../components/AddVisit";
import { visitList, visitDelete } from "../services/VisitService";
import type { VisitItem } from "../types/Visit.types";

const DEFAULT_COLUMNS: ColumnDef<VisitItem>[] = [
  { key: "accountName", label: "Party / Account" },
  { key: "visitDate", label: "Visit Date" },
  { key: "cityName", label: "City" },
  { key: "remarks", label: "Remarks" },
];

export default function VisitPage() {
  const { user } = useAuth();
  const userId = Number((user as Record<string, unknown> | null)?.userID ?? (user as Record<string, unknown> | null)?.userId ?? 0);
  const { formId: paramFormId } = usePageParams();
  const effectiveFormId = paramFormId || 205;
  const [viewMode, setViewMode] = useState<"grid" | "table">(() =>
    typeof window !== "undefined" && window.innerWidth < 768 ? "grid" : "table"
  );
  const [visibleCount, setVisibleCount] = useState(20);

  const listService = useCallback(async () => {
    const raw = await visitList(userId, effectiveFormId);
    const list = Array.isArray(raw)
      ? raw
      : Array.isArray((raw as { data?: unknown })?.data)
        ? ((raw as { data: Record<string, unknown>[] }).data)
        : [];
    return list.map((r) => ({
      ...r,
      remarks: String(r.remarks ?? r.remakrs ?? r.visitDetails ?? ""),
    }));
  }, [userId, effectiveFormId]);

  const master = useMasterPage<VisitItem>({
    defaultTitle: "Visit Management",
    defaultSubtitle: "Track customer visits, check-in/out locations, and visit notes.",
    formId: effectiveFormId,
    listService,
    deleteService: (row) => visitDelete(Number(row.visitId ?? 0), userId),
    idField: "visitId",
    nameField: "accountName",
  });

  const columns = useMemo(
    () => buildColumnsFromControlSettings<VisitItem>(master.listSettings, DEFAULT_COLUMNS, master.data),
    [master.listSettings, master.data]
  );

  useEffect(() => {
    setVisibleCount(20);
  }, [master.searchString, master.allData]);

  return (
    <div className="space-y-2">
      {master.isDrawerOpen ? (
        <AddVisit
          isOpen={master.isDrawerOpen}
          onClose={master.handleCloseDrawer}
          recordIdToEdit={master.editId}
          selectedRow={master.selectedRow}
          onSaveSuccess={master.handleSaveSuccess}
          onSaveError={master.handleSaveError}
          isViewMode={master.isViewMode}
          canEdit={master.permissions.allowEdit}
          onSwitchToEdit={() => master.selectedRow && master.handleEdit(master.selectedRow)}
          addSettings={master.addSettings}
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
            renderGridItem={(row, idx) => {
              const r = row as Record<string, unknown>;
              const active = r.isActive === undefined ? true : Boolean(r.isActive);
              const code = String(r.documentNo ?? r.visitId ?? idx + 1);
              const title = String(r.accountName ?? "—");
              const subParts = [r.visitDate, r.cityName].map((v) => String(v ?? "").trim()).filter(Boolean);
              return (
                <MobileRecordCard
                  key={String(r.visitId ?? idx)}
                  code={`#${code}`}
                  title={title}
                  subtitle={subParts.join("  |  ")}
                  statusLabel={active ? "Active" : "Inactive"}
                  isActive={active}
                  fields={[
                    { label: "Visit Date", value: String(r.visitDate ?? "") },
                    { label: "City", value: String(r.cityName ?? "") },
                    { label: "Contact Person", value: String(r.contactPersonName ?? "") },
                    { label: "Remarks", value: String(r.remarks ?? r.visitDetails ?? "") },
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
        itemName={String(master.deleteTarget?.accountName ?? "Visit Management")}
        loading={master.deleting}
      />

      <ToastContainer toasts={master.toasts} onDismiss={master.dismissToast} />
    </div>
  );
}
