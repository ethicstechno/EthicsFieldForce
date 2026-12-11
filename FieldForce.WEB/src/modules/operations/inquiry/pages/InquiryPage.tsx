import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faFileImport } from "@fortawesome/free-solid-svg-icons";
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
import { apiRequest } from "../../../../api/httpClient";
import { API_ENDPOINTS } from "../../../../common/config/api.config";
import AddInquiry from "../components/AddInquiry";
import { inquiryList, inquiryDelete, inquiryGetById } from "../services/InquiryService";
import type { InquiryItem } from "../types/Inquiry.types";

const DEFAULT_COLUMNS: ColumnDef<InquiryItem>[] = [
  { key: "documentNo", label: "Doc No" },
  { key: "inquiryDate", label: "Date" },
  { key: "accountName", label: "Party" },
  { key: "inquiryStatusName", label: "Status" },
];

export default function InquiryPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const userId = Number((user as Record<string, unknown> | null)?.userID ?? (user as Record<string, unknown> | null)?.userId ?? 0);
  const { formId: paramFormId } = usePageParams();
  const effectiveFormId = paramFormId || 212;
  const [convertingId, setConvertingId] = useState<number | null>(null);
  const [viewMode, setViewMode] = useState<"grid" | "table">(() =>
    typeof window !== "undefined" && window.innerWidth < 768 ? "grid" : "table"
  );
  const [visibleCount, setVisibleCount] = useState(20);

  const listService = useCallback(() => inquiryList(userId, effectiveFormId), [userId, effectiveFormId]);

  const master = useMasterPage<InquiryItem>({
    defaultTitle: "Inquiries",
    defaultSubtitle: "Track customer inquiries and lead follow-ups.",
    formId: effectiveFormId,
    listService,
    deleteService: (row) => inquiryDelete(Number(row.inquiryId ?? 0), userId),
    idField: "inquiryId",
    nameField: "accountName",
  });

  const columns = useMemo(
    () => buildColumnsFromControlSettings<InquiryItem>(master.listSettings, DEFAULT_COLUMNS, master.data),
    [master.listSettings, master.data]
  );

  useEffect(() => {
    setVisibleCount(20);
  }, [master.searchString, master.allData]);

  const suggestedDocNo = useMemo(() => {
    const maxNo = master.allData.reduce((max, r) => {
      const n = Number(r.documentNo ?? r.inquiryId ?? 0);
      return Number.isFinite(n) && n > max ? n : max;
    }, 0);
    return maxNo > 0 ? String(maxNo + 1) : "1";
  }, [master.allData]);

  const handleConvertToQuotation = async (row: InquiryItem) => {
    const inquiryId = Number(row.inquiryId ?? 0);
    if (!inquiryId || convertingId) return;
    setConvertingId(inquiryId);
    try {
      const [detailRes, pendingRes] = await Promise.all([
        inquiryGetById(inquiryId, userId).catch(() => null),
        apiRequest<unknown>(API_ENDPOINTS.INQUIRY_PENDING_DETAILS, {
          method: "POST",
          body: { inquiryId, userId },
        }).catch(() => null),
      ]);

      const extractRows = (raw: unknown): Record<string, unknown>[] => {
        if (Array.isArray(raw)) return raw.filter((x): x is Record<string, unknown> => typeof x === "object" && x !== null);
        if (raw && typeof raw === "object" && "data" in raw) {
          const d = (raw as { data?: unknown }).data;
          if (Array.isArray(d)) return d.filter((x): x is Record<string, unknown> => typeof x === "object" && x !== null);
          if (d && typeof d === "object") return [d as Record<string, unknown>];
        }
        return [];
      };

      const detailRows = extractRows(detailRes);
      const baseHeader = detailRows[0] ? { ...row, ...detailRows[0] } : { ...row };
      if (baseHeader.udfData && typeof baseHeader.udfData === "object" && !Array.isArray(baseHeader.udfData)) {
        Object.assign(baseHeader, baseHeader.udfData);
      }

      const pendingRows = extractRows(pendingRes);
      const fallbackDetails = Array.isArray(baseHeader.inquiryDetails)
        ? (baseHeader.inquiryDetails as Record<string, unknown>[])
        : Array.isArray(baseHeader.InquiryDetails)
          ? (baseHeader.InquiryDetails as Record<string, unknown>[])
          : detailRows.filter((r) => Number(r.productId ?? 0) > 0);

      const sourceItems = pendingRows.length > 0 ? pendingRows : fallbackDetails;
      const mappedItems = sourceItems
        .filter((d) => Number(d.productId ?? 0) > 0 && Number(d.pendingQuantity ?? d.quantity ?? 0) > 0)
        .map((d) => {
          const qty = Number(d.pendingQuantity ?? d.quantity ?? 1) || 1;
          const cf = Number(d.conversionFactor ?? 1) || 1;
          const rate = Number(d.rate ?? d.mrp ?? 0);
          const disc = Number(d.discount ?? d.standardDiscount ?? 0);
          const addDisc = Number(d.additionalDiscount ?? 0);
          const gross = qty * rate;
          const discAmt = Number(((gross * disc) / 100).toFixed(2));
          const addDiscAmt = Number((((gross - discAmt) * addDisc) / 100).toFixed(2));
          const totalDisc = Number((discAmt + addDiscAmt).toFixed(2));
          return {
            productId: Number(d.productId ?? 0),
            productName: String(d.productName ?? ""),
            unit: String(d.unit ?? "BOX"),
            altUnit: String(d.altUnit ?? "PCS"),
            conversionFactor: cf,
            quantity: qty,
            pendingQuantity: qty,
            altUnitQuantity: Number(d.altUnitQuantity ?? (qty * cf).toFixed(3)),
            rate,
            mrp: Number(d.mrp ?? rate),
            discount: disc,
            additionalDiscount: addDisc,
            discountAmount: totalDisc,
            amount: Number((gross - totalDisc).toFixed(2)),
            priceListDetailsId: Number(d.priceListDetailsId ?? 0),
            schemeDetailsId: Number(d.schemeDetailsId ?? 0),
            referenceTableName: "Inquiry",
            referenceDetailsId: Number(d.inquiryDetailsId ?? d.curentDocumentDetailsId ?? 0),
          };
        });

      navigate("/quotation", {
        state: {
          convertFromInquiry: {
            header: baseHeader,
            items: mappedItems,
          },
        },
      });
    } catch {
      master.showToast("Failed to load Inquiry details for conversion.", "danger");
    } finally {
      setConvertingId(null);
    }
  };

  return (
    <div className="space-y-2">
      {master.isDrawerOpen ? (
        <AddInquiry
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
          suggestedDocNo={suggestedDocNo}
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
            renderGridItem={(row) => {
              const r = row as unknown as Record<string, unknown>;
              const status = String(row.inquiryStatusName ?? "").trim();
              const isActive = status.toLowerCase() === "open" || status.toLowerCase() === "approved" || status.toLowerCase() === "active";
              const docNo = String(row.documentNo ?? "").trim();
              return (
                <MobileRecordCard
                  code={docNo ? `#${docNo}` : `#${String(row.inquiryId ?? "")}`}
                  title={String(row.accountName ?? "") || "—"}
                  subtitle={`${String(row.inquiryDate ?? "") || "—"}${status ? ` | ${status}` : ""}`}
                  statusLabel={status || undefined}
                  isActive={isActive}
                  fields={[
                    { label: "Doc No", value: docNo || "—" },
                    { label: "Date", value: String(row.inquiryDate ?? "") || "—" },
                    { label: "Party", value: String(row.accountName ?? "") || "—" },
                    { label: "Status", value: status || "—" },
                    { label: "Remarks", value: String(r.remarks ?? r.remark ?? "—") || "—" },
                  ]}
                  onView={() => master.handleView(row)}
                  onEdit={() => master.handleEdit(row)}
                  onDelete={() => master.setDeleteTarget(row)}
                />
              );
            }}
            extraRowActions={(row) => {
              const convertedVal = row.isConverted ?? (row as Record<string, unknown>).IsConverted;
              const isDone =
                convertedVal === true ||
                convertedVal === 1 ||
                String(convertedVal ?? "").toLowerCase() === "true" ||
                String(convertedVal ?? "") === "1";
              if (isDone) return null;
              const id = Number(row.inquiryId ?? 0);
              const busy = convertingId === id;
              return (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void handleConvertToQuotation(row)}
                  className="w-7 h-7 inline-flex items-center justify-center rounded-md text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 transition disabled:opacity-50"
                  title="Convert to Quotation"
                >
                  <FontAwesomeIcon icon={faFileImport} className="text-xs" spin={busy} />
                </button>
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
        itemName={String(master.deleteTarget?.accountName ?? "Inquiries")}
        loading={master.deleting}
      />

      <ToastContainer toasts={master.toasts} onDismiss={master.dismissToast} />
    </div>
  );
}
