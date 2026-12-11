import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCalendarPlus } from "@fortawesome/free-solid-svg-icons";
import PageHeaderSection from "../../../../common/components/PageHeaderSection";
import DataTable, { type ColumnDef } from "../../../../common/components/table/DataTable";
import MobileRecordCard from "../../../../common/components/table/MobileRecordCard";
import DeleteModal from "../../../../common/components/table/DeleteModal";
import ConfigureColumnsModal from "../../../../common/components/table/ConfigureColumnsModal";
import { ToastContainer } from "../../../../common/components/Toast";
import { useAlert } from "../../../../common/components/AlertModal";
import { useMasterPage } from "../../../../common/hooks/useMasterPage";
import { useAuth } from "../../../../common/hooks/useAuth";
import { usePageParams } from "../../../../common/hooks/usePageParams";
import { buildColumnsFromControlSettings } from "../../../../common/utils/controlSettingColumnUtils";
import { useControlSettings } from "../../../settings/usecontrolsettings/hooks/useControlSettings";
import AddVisit from "../../visits/components/AddVisit";
import { getVisitFromPlace } from "../../visits/services/VisitService";
import { getDayLogTodayStatus } from "../../dayLog/services/DayLogService";
import { getLastSyncLocation } from "../../attendance/services/AttendanceService";
import AddPartyDealer from "../components/AddPartyDealer";
import { partyDealerList, partyDealerDelete } from "../services/PartyDealerService";
import type { PartyDealerItem } from "../types/PartyDealer.types";

const DEFAULT_COLUMNS: ColumnDef<PartyDealerItem>[] = [
  { key: "accountName", label: "Party / Dealer" },
  { key: "categoryName", label: "Category" },
  { key: "contactPersonName", label: "Contact Person" },
  { key: "phoneNo", label: "Phone No" },
  { key: "cityName", label: "City" },
];

export default function PartyDealerPage() {
  const navigate = useNavigate();
  const { showAlert } = useAlert();
  const { user } = useAuth();
  const userId = Number((user as Record<string, unknown> | null)?.userID ?? (user as Record<string, unknown> | null)?.userId ?? 0);
  const { formId: paramFormId } = usePageParams();
  const effectiveFormId = paramFormId || 204;
  const [viewMode, setViewMode] = useState<"grid" | "table">(() =>
    typeof window !== "undefined" && window.innerWidth < 768 ? "grid" : "table"
  );
  const [visibleCount, setVisibleCount] = useState(20);
  const [visitDrawerOpen, setVisitDrawerOpen] = useState(false);
  const [visitInitialData, setVisitInitialData] = useState<Record<string, unknown> | null>(null);
  const [checkingVisitId, setCheckingVisitId] = useState<number | null>(null);

  const listService = useCallback(() => partyDealerList(userId, effectiveFormId), [userId, effectiveFormId]);

  const master = useMasterPage<PartyDealerItem>({
    defaultTitle: "Party / Dealer",
    defaultSubtitle: "Manage dealers, distributors, and party accounts.",
    formId: effectiveFormId,
    listService,
    deleteService: (row) => partyDealerDelete(Number(row.accountMasterId ?? 0), userId),
    idField: "accountMasterId",
    nameField: "accountName",
  });

  const { settings: visitAddSettings } = useControlSettings(205, userId, "ADD", master.userRoleId);

  const handleOpenAddVisit = useCallback(
    async (row: PartyDealerItem) => {
      const partyId = Number(row.accountMasterId ?? 0);
      setCheckingVisitId(partyId);
      try {
        let tripId = 0;
        let dayLogId = 0;
        let previousVisitId = 0;
        let fromPlaceLatitude = 0;
        let fromPlaceLongitude = 0;

        try {
          const fromRes = await getVisitFromPlace(userId);
          const fromInfo = Array.isArray(fromRes) && fromRes.length > 0 ? fromRes[0] : null;
          if (fromInfo) {
            tripId = Number(fromInfo.tripId ?? 0);
            dayLogId = Number(fromInfo.dayLogId ?? 0);
            previousVisitId = Number(fromInfo.previousVisitId ?? 0);
            fromPlaceLatitude = Number(fromInfo.fromPlaceLatitude ?? fromInfo.tripFromPlaceLatitude ?? 0);
            fromPlaceLongitude = Number(fromInfo.fromPlaceLongitude ?? fromInfo.tripFromPlaceLongitude ?? 0);
          }
        } catch {
          // fallback to DayLog / last sync check
        }

        if (tripId <= 0 && dayLogId <= 0) {
          try {
            const dayRes = await getDayLogTodayStatus(userId);
            const dayLog = dayRes?.data?.dayLog;
            if (dayLog && !dayRes?.data?.isDayEnd) {
              dayLogId = Number(dayLog.dayLogId ?? 0);
              fromPlaceLatitude = fromPlaceLatitude || Number(dayLog.lastGeoLatitude ?? dayLog.startGeoLatitude ?? 0);
              fromPlaceLongitude = fromPlaceLongitude || Number(dayLog.lastGeoLongitude ?? dayLog.startGeoLongitude ?? 0);
            }
          } catch {
            // ignore
          }
        }

        if (tripId <= 0) {
          try {
            const syncRes = await getLastSyncLocation(userId);
            const syncInfo = Array.isArray(syncRes) && syncRes.length > 0 ? syncRes[0] : null;
            if (syncInfo) {
              tripId = Number(syncInfo.tripId ?? 0);
              fromPlaceLatitude = fromPlaceLatitude || Number(syncInfo.lastSyncLatitude ?? 0);
              fromPlaceLongitude = fromPlaceLongitude || Number(syncInfo.lastSyncLongitude ?? 0);
            }
          } catch {
            // ignore
          }
        }

        if (tripId <= 0 && dayLogId <= 0) {
          showAlert({
            title: "Start Trip or Day Log",
            message: "Please start the trip or day log first.",
            variant: "warning",
            confirmText: "Go to Day Log",
            showCancel: true,
            onConfirm: () => navigate("/day-log"),
          });
          return;
        }

        setVisitInitialData({
          accountMasterId: partyId,
          accountName: String(row.accountName ?? ""),
          cityId: Number(row.cityId ?? 0),
          categoryMasterId: Number(row.categoryMasterId ?? 0),
          contactPersonName: String(row.contactPersonName ?? ""),
          tripId,
          dayLogId,
          previousVisitId,
          fromPlaceLatitude,
          fromPlaceLongitude,
        });
        setVisitDrawerOpen(true);
      } finally {
        setCheckingVisitId(null);
      }
    },
    [userId, navigate]
  );

  useEffect(() => {
    setVisibleCount(20);
  }, [master.searchString, master.allData]);

  const columns = useMemo(
    () => buildColumnsFromControlSettings<PartyDealerItem>(master.listSettings, DEFAULT_COLUMNS, master.data),
    [master.listSettings, master.data]
  );

  return (
    <div className="space-y-2">
      {visitDrawerOpen ? (
        <AddVisit
          isOpen={visitDrawerOpen}
          onClose={() => {
            setVisitDrawerOpen(false);
            setVisitInitialData(null);
          }}
          recordIdToEdit={null}
          initialData={visitInitialData}
          onSaveSuccess={(msg) => {
            setVisitDrawerOpen(false);
            setVisitInitialData(null);
            master.showToast(msg, "success");
          }}
          onSaveError={(msg) => master.showToast(msg, "danger")}
          addSettings={visitAddSettings}
          sourceFormId={205}
        />
      ) : master.isDrawerOpen ? (
        <AddPartyDealer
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
            extraRowActions={(row) => {
              const partyId = Number(row.accountMasterId ?? 0);
              const busy = checkingVisitId === partyId;
              return (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void handleOpenAddVisit(row)}
                  className="w-7 h-7 inline-flex items-center justify-center rounded-md text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/50 transition disabled:opacity-50"
                  title="Add Visit"
                >
                  <FontAwesomeIcon icon={faCalendarPlus} className="text-xs" />
                </button>
              );
            }}
            renderMode={viewMode}
            onRenderModeChange={setViewMode}
            infiniteScroll={viewMode === "grid"}
            hasMore={visibleCount < master.allData.length}
            onLoadMore={() => setVisibleCount((c) => Math.min(c + 20, master.allData.length))}
            renderGridItem={(row, idx) => {
              const r = row as Record<string, unknown>;
              const active = r.isActive === undefined ? true : Boolean(r.isActive);
              const code = String(r.accountCode ?? r.accountMasterId ?? idx + 1);
              const title = String(r.accountName ?? "—");
              const subParts = [r.categoryName, r.cityName].map((v) => String(v ?? "").trim()).filter(Boolean);
              return (
                <MobileRecordCard
                  key={String(r.accountMasterId ?? idx)}
                  code={`#${code}`}
                  title={title}
                  subtitle={subParts.join("  |  ")}
                  statusLabel={active ? "Active" : "Inactive"}
                  isActive={active}
                  fields={[
                    { label: "Category", value: String(r.categoryName ?? "") },
                    { label: "Contact Person", value: String(r.contactPersonName ?? "") },
                    { label: "Phone No", value: String(r.phoneNo ?? r.mobileNo ?? "") },
                    { label: "City", value: String(r.cityName ?? "") },
                    { label: "Email", value: String(r.email ?? "") },
                    { label: "Address", value: String(r.address ?? "") },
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
        itemName={String(master.deleteTarget?.accountName ?? "Party / Dealer")}
        loading={master.deleting}
      />

      <ToastContainer toasts={master.toasts} onDismiss={master.dismissToast} />
    </div>
  );
}
