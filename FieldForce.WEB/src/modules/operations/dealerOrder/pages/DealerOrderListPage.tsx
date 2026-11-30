import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faMagnifyingGlass, faXmark, faSpinner } from "@fortawesome/free-solid-svg-icons";
import PageHeaderSection from "../../../../common/components/PageHeaderSection";
import { FormSelect } from "../../../../common/components/Forms";
import DataTable, { type ColumnDef } from "../../../../common/components/table/DataTable";
import DeleteModal from "../../../../common/components/table/DeleteModal";
import { ToastContainer } from "../../../../common/components/Toast";
import { useAuth } from "../../../../common/hooks/useAuth";
import {
  deleteDealerOrder,
  getDealerOrderDetails,
  getDealerOrderList,
  getOrderTimeline,
} from "../services/DealerOrderService";
import type {
  DealerCartItem,
  DealerOrderItem,
  OrderTimelineItem,
} from "../types/DealerOrder.types";
import { setDealerCart, setEditingOrderId } from "../utils/dealerCartStorage";

function getDefaultDates() {
  const now = new Date();
  const fmt = (d: Date) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
      d.getDate()
    ).padStart(2, "0")}`;
  return {
    from: fmt(new Date(now.getFullYear(), now.getMonth(), 1)),
    to: fmt(now),
  };
}

export default function DealerOrderListPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const userId = Number(
    (user as Record<string, unknown> | null)?.userID ??
      (user as Record<string, unknown> | null)?.userId ??
      0
  );

  const defaults = useMemo(() => getDefaultDates(), []);
  const [fromDate, setFromDate] = useState(defaults.from);
  const [toDate, setToDate] = useState(defaults.to);
  const [orderStatus, setOrderStatus] = useState(0);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const [orders, setOrders] = useState<DealerOrderItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<DealerOrderItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const [timelineOpen, setTimelineOpen] = useState(false);
  const [timelineLoading, setTimelineLoading] = useState(false);
  const [timelineItems, setTimelineItems] = useState<OrderTimelineItem[]>([]);

  const [toasts, setToasts] = useState<{ id: number; message: string; type: "success" | "danger" }[]>([]);

  const showToast = useCallback((message: string, type: "success" | "danger" = "success") => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 3500);
  }, []);

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getDealerOrderList({
        userId,
        fromDate,
        toDate,
        orderStatus,
      });
      setOrders(Array.isArray(res) ? res : []);
    } catch {
      showToast("Failed to load dealer orders.", "danger");
    } finally {
      setLoading(false);
    }
  }, [userId, fromDate, toDate, orderStatus, showToast]);

  useEffect(() => {
    void fetchOrders();
  }, [fetchOrders]);

  const openTimeline = async (orderId: number) => {
    setTimelineOpen(true);
    setTimelineLoading(true);
    try {
      const res = await getOrderTimeline(orderId);
      setTimelineItems(Array.isArray(res?.data) ? res.data : []);
    } catch {
      setTimelineItems([]);
    } finally {
      setTimelineLoading(false);
    }
  };

  const handleEditOrder = async (row: DealerOrderItem) => {
    try {
      const res = await getDealerOrderDetails(Number(row.orderId));
      const rows = Array.isArray(res?.data) ? res.data : [];
      const cartItems: DealerCartItem[] = rows.map((d) => ({
        productId: Number(d.productId ?? 0),
        productName: String(d.productName ?? ""),
        unit: String(d.unit ?? "BOX"),
        altUnit: String(d.altUnit ?? "PCS"),
        conversionFactor: Number(d.conversionFactor ?? 1),
        mrp: Number(d.mrp ?? 0),
        salesPrice: Number(d.salesPrice ?? d.rate ?? 0),
        standardDiscount: Number(d.discount ?? 0),
        additionalDiscount: Number(d.additionalDiscount ?? 0),
        stock: Number(d.stockQuantity ?? 0),
        imgFilePath: String(d.imgFilePath ?? ""),
        orderDetailsId: Number(d.orderDetailsId ?? 0),
        boxQty: Number(d.quantity ?? 0),
        pcsQty: Number(d.altUnitQuantity ?? 0),
        quantity: Number(d.quantity ?? 0),
        discountAmount: Number(d.discountAmount ?? 0),
        amount: Number(d.amount ?? 0),
      }));
      setEditingOrderId(Number(row.orderId));
      setDealerCart(cartItems);
      navigate("/dealer-order/cart");
    } catch {
      showToast("Failed to load order details.", "danger");
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await deleteDealerOrder(Number(deleteTarget.orderId), userId);
      if (res.code === 200) {
        showToast(res.message || "Order deleted successfully.", "success");
        setDeleteTarget(null);
        void fetchOrders();
      } else {
        showToast(res.message || "Delete failed.", "danger");
      }
    } catch {
      showToast("Delete failed.", "danger");
    } finally {
      setDeleting(false);
    }
  };

  const handlePrintOrder = (row: DealerOrderItem) => {
    const win = window.open("", "_blank", "width=720,height=600");
    if (!win) return;
    win.document.write(
      `<html><head><title>Order #${row.documentNo ?? row.orderId}</title></head><body style="font-family:sans-serif;padding:24px;">
      <h2>Dealer Order #${row.documentNo ?? row.orderId}</h2>
      <p><strong>Date:</strong> ${row.orderDate ?? ""}</p>
      <p><strong>Bill To:</strong> ${row.accountName ?? ""}</p>
      <p><strong>Ship To:</strong> ${row.shipToParty ?? ""}</p>
      <p><strong>Total Qty:</strong> ${row.totalQuantity ?? 0}</p>
      <p><strong>Total Amount:</strong> ${row.orderAmount ?? 0}</p>
      <p><strong>Status:</strong> ${row.orderStatusName ?? ""}</p>
      </body></html>`
    );
    win.document.close();
    win.print();
  };

  const columns: ColumnDef<DealerOrderItem>[] = useMemo(
    () => [
      { key: "documentNo", label: "Order Number" },
      { key: "orderDate", label: "Order Date" },
      { key: "accountName", label: "Bill To Party" },
      { key: "shipToParty", label: "Ship To Party" },
      { key: "productCount", label: "Count of Product", align: "right" },
      { key: "totalQuantity", label: "Total Quantity", align: "right" },
      { key: "orderAmount", label: "Total Amount", align: "right" },
      {
        key: "orderStatusName",
        label: "Order Status",
        render: (val, row) => {
          const text = String(val ?? "Draft");
          const lower = text.toLowerCase();
          const cls = lower.includes("approve") || lower.includes("complete")
            ? "bg-emerald-50 text-emerald-700 border-emerald-200"
            : lower.includes("pending")
            ? "bg-amber-50 text-amber-700 border-amber-200"
            : "bg-yellow-50 text-yellow-700 border-yellow-200";
          return (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                void openTimeline(Number(row.orderId));
              }}
              className={`inline-flex px-2 py-0.5 rounded-full text-[11px] font-semibold border ${cls}`}
              title="View Status Timeline"
            >
              {text}
            </button>
          );
        },
      },
    ],
    []
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return orders;
    return orders.filter((o) =>
      Object.values(o).some((v) => String(v ?? "").toLowerCase().includes(q))
    );
  }, [orders, search]);

  const paged = useMemo(() => {
    const start = (page - 1) * rowsPerPage;
    return filtered.slice(start, start + rowsPerPage);
  }, [filtered, page, rowsPerPage]);

  const handleExportCsv = () => {
    if (orders.length === 0) return;
    const headers = columns.map((c) => c.label);
    const rows = orders.map((r) =>
      columns.map((c) => `"${String(r[c.key] ?? "").replace(/"/g, '""')}"`).join(",")
    );
    const blob = new Blob([[headers.join(","), ...rows].join("\n")], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Dealer_Orders_${fromDate}_${toDate}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-3">
      <PageHeaderSection
        title="Dealer Orders List"
        subtitle="Track dealer orders, status timelines, edits, and prints."
        showAdd={true}
        addLabel="Product List"
        onAdd={() => navigate("/dealer-order")}
        showImport={false}
        showExport={true}
        onExport={handleExportCsv}
        onRefresh={() => void fetchOrders()}
        loading={loading}
      />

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
              className="w-full rounded-xl border border-line dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-1.5 text-xs"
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
              className="w-full rounded-xl border border-line dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-1.5 text-xs"
            />
          </div>
          <div className="w-48">
            <FormSelect
              label="Order Status"
              value={orderStatus}
              onChange={(val) => setOrderStatus(Number(val) || 0)}
              placeholder="Please Select"
              options={[
                { value: 0, label: "Please Select" },
                { value: 1, label: "Raised / Draft" },
                { value: 2, label: "Pending" },
                { value: 3, label: "Completed" },
              ]}
            />
          </div>
          <button
            type="button"
            onClick={() => void fetchOrders()}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-sm"
          >
            <FontAwesomeIcon icon={faMagnifyingGlass} className="text-[11px]" />
            <span>Search</span>
          </button>
        </div>
      </div>

      <DataTable
        columns={columns}
        data={paged}
        loading={loading}
        totalItems={filtered.length}
        currentPage={page}
        rowsPerPage={rowsPerPage}
        onPageChange={setPage}
        onRowsPerPageChange={(s) => {
          setRowsPerPage(s);
          setPage(1);
        }}
        searchValue={search}
        onSearch={(val) => {
          setSearch(val);
          setPage(1);
        }}
        onEdit={(row) => void handleEditOrder(row)}
        onPrint={handlePrintOrder}
        onDelete={setDeleteTarget}
      />

      <DeleteModal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => void handleDeleteConfirm()}
        itemName={`Order #${deleteTarget?.documentNo ?? deleteTarget?.orderId ?? ""}`}
        loading={deleting}
      />

      {timelineOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/40" onClick={() => setTimelineOpen(false)} />
          <div className="relative z-10 w-full max-w-lg rounded-2xl bg-white dark:bg-slate-900 border border-line dark:border-slate-800 shadow-2xl p-5 space-y-3">
            <div className="flex items-center justify-between border-b border-line dark:border-slate-800 pb-2">
              <h3 className="text-sm font-bold text-secondary dark:text-white">
                Order Status Timeline
              </h3>
              <button
                type="button"
                onClick={() => setTimelineOpen(false)}
                className="p-1 rounded-lg text-secondary-hint hover:bg-slate-100"
              >
                <FontAwesomeIcon icon={faXmark} />
              </button>
            </div>
            {timelineLoading ? (
              <div className="py-8 text-center text-xs text-secondary-sub">
                <FontAwesomeIcon icon={faSpinner} spin className="mr-2 text-primary" />
                Loading timeline...
              </div>
            ) : timelineItems.length === 0 ? (
              <p className="py-6 text-center text-xs text-secondary-sub">No timeline events found.</p>
            ) : (
              <div className="space-y-2 max-h-72 overflow-y-auto">
                {timelineItems.map((t, i) => (
                  <div key={i} className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 text-xs">
                    <div className="flex items-center justify-between font-semibold">
                      <span className="text-secondary dark:text-white">{t.stageName}</span>
                      <span className="text-primary">{t.stageStatus}</span>
                    </div>
                    <div className="text-[11px] text-secondary-sub mt-0.5">{t.stageDetails}</div>
                    <div className="text-[10px] text-secondary-hint mt-0.5">{t.stageDateTime}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      <ToastContainer
        toasts={toasts}
        onDismiss={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))}
      />
    </div>
  );
}
