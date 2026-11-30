import { useCallback, useMemo } from "react";
import PageHeaderSection from "../../../../common/components/PageHeaderSection";
import DataTable, { type ColumnDef } from "../../../../common/components/table/DataTable";
import DeleteModal from "../../../../common/components/table/DeleteModal";
import ConfigureColumnsModal from "../../../../common/components/table/ConfigureColumnsModal";
import { ToastContainer } from "../../../../common/components/Toast";
import { useMasterPage } from "../../../../common/hooks/useMasterPage";
import { useAuth } from "../../../../common/hooks/useAuth";
import { buildColumnsFromControlSettings } from "../../../../common/utils/controlSettingColumnUtils";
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
  const { user } = useAuth();
  const userId = Number((user as Record<string, unknown> | null)?.userID ?? (user as Record<string, unknown> | null)?.userId ?? 0);

  const listService = useCallback(() => partyDealerList(userId), [userId]);

  const master = useMasterPage<PartyDealerItem>({
    defaultTitle: "Party / Dealer",
    defaultSubtitle: "Manage dealers, distributors, and party accounts.",
    formId: 204,
    listService,
    deleteService: (row) => partyDealerDelete(Number(row.accountMasterId ?? 0), userId),
    idField: "accountMasterId",
    nameField: "accountName",
  });

  const columns = useMemo(
    () => buildColumnsFromControlSettings<PartyDealerItem>(master.listSettings, DEFAULT_COLUMNS, master.data),
    [master.listSettings, master.data]
  );

  return (
    <div className="space-y-3">
      <PageHeaderSection
        title={master.pageTitle}
        subtitle={master.pageSubtitle}
        showAdd={true}
        onAdd={master.handleAdd}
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
        onView={master.handleView}
        onEdit={master.handleEdit}
        onDelete={master.setDeleteTarget}
      />

      <AddPartyDealer
        isOpen={master.isDrawerOpen}
        onClose={master.handleCloseDrawer}
        recordIdToEdit={master.editId}
        selectedRow={master.selectedRow}
        onSaveSuccess={master.handleSaveSuccess}
        onSaveError={master.handleSaveError}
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
        itemName={String(master.deleteTarget?.accountName ?? "Party / Dealer")}
        loading={master.deleting}
      />

      <ToastContainer toasts={master.toasts} onDismiss={master.dismissToast} />
    </div>
  );
}
