import { useCallback, useMemo } from "react";
import PageHeaderSection from "../../../common/components/PageHeaderSection";
import DataTable, { type ColumnDef } from "../../../common/components/table/DataTable";
import ConfigureColumnsModal from "../../../common/components/table/ConfigureColumnsModal";
import Modal from "../../../common/components/Modal";
import { ToastContainer } from "../../../common/components/Toast";
import { useMasterPage } from "../../../common/hooks/useMasterPage";
import { useAuth } from "../../../common/hooks/useAuth";
import { buildColumnsFromControlSettings } from "../../../common/utils/controlSettingColumnUtils";
import { notificationReadUpdate, notificationsList } from "../services/NotificationsService";
import type { NotificationsItem } from "../types/Notifications.types";

const DEFAULT_COLUMNS: ColumnDef<NotificationsItem>[] = [
  { key: "notificationTitle", label: "Title" },
  { key: "notificationMessage", label: "Message" },
  { key: "fromUserName", label: "From" },
  { key: "sentDateTime", label: "Sent Date" },
];

export default function NotificationsPage() {
  const { user } = useAuth();
  const userId = Number((user as Record<string, unknown> | null)?.userID ?? (user as Record<string, unknown> | null)?.userId ?? 0);

  const listService = useCallback(() => notificationsList(userId), [userId]);

  const master = useMasterPage<NotificationsItem>({
    defaultTitle: "Notifications",
    defaultSubtitle: "Broadcast and view push/in-app notifications.",
    formId: 502,
    listService,

    idField: "notificationDetailsId",
    nameField: "notificationTitle",
  });

  const columns = useMemo(
    () => buildColumnsFromControlSettings<NotificationsItem>(master.listSettings, DEFAULT_COLUMNS, master.data),
    [master.listSettings, master.data]
  );

  const handleViewAndRead = useCallback(
    async (row: NotificationsItem) => {
      master.handleView(row);
      const detailsId = Number((row as Record<string, unknown>)?.notificationDetailsId ?? 0);
      if (userId && detailsId) {
        try {
          await notificationReadUpdate(userId, detailsId, 0);
          window.dispatchEvent(new CustomEvent("notifications-updated"));
          void master.refresh();
        } catch {
          // ignore
        }
      }
    },
    [master, userId]
  );

  const handleMarkAllRead = useCallback(async () => {
    if (!userId) return;
    try {
      await notificationReadUpdate(userId, 0, 1);
      window.dispatchEvent(new CustomEvent("notifications-updated"));
      master.showToast("All notifications marked as read.", "success");
      void master.refresh();
    } catch {
      master.showToast("Failed to mark notifications as read.", "danger");
    }
  }, [master, userId]);

  return (
    <div className="space-y-2">
      <PageHeaderSection
        title={master.pageTitle}
        subtitle={master.pageSubtitle}
        showAdd={false}
        showImport={false}
        showExport={false}
        onAdd={master.handleAdd}
        onRefresh={() => void master.refresh()}
        showConfigure={true}
        onConfigure={master.openConfigure}
        loading={master.loading}
      />

      {master.data.length > 0 && (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => void handleMarkAllRead()}
            className="px-3 py-1.5 rounded-lg border border-line dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-medium text-primary hover:bg-slate-50 dark:hover:bg-slate-700"
          >
            Mark All Read
          </button>
        </div>
      )}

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
        onView={(row) => void handleViewAndRead(row)}
        onEdit={undefined}
        onDelete={undefined}
      />

      <Modal
        isOpen={master.isDrawerOpen}
        onClose={master.handleCloseDrawer}
        title={String(master.selectedRow?.notificationTitle ?? "Notification")}
      >
        <div className="space-y-2 text-sm">
          <div>
            <div className="text-xs font-semibold text-slate-500 mb-1">Message</div>
            <p className="text-slate-800 dark:text-slate-100 whitespace-pre-wrap">
              {String(master.selectedRow?.notificationMessage ?? "—")}
            </p>
          </div>
          {Boolean(master.selectedRow?.fromUserName) && (
            <div className="text-xs text-slate-500">
              From: <span className="font-medium text-slate-700 dark:text-slate-200">{String(master.selectedRow?.fromUserName)}</span>
            </div>
          )}
          {Boolean(master.selectedRow?.sentDateTime) && (
            <div className="text-xs text-slate-500">
              Date: <span className="font-medium text-slate-700 dark:text-slate-200">{String(master.selectedRow?.sentDateTime)}</span>
            </div>
          )}
        </div>
      </Modal>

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
