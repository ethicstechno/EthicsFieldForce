import { useEffect, useMemo, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faFileImport, faPlus, faSpinner, faTrash, faXmark } from "@fortawesome/free-solid-svg-icons";
import { FormSelect, type FormOption } from "../Forms";
import { apiRequest } from "../../../api/httpClient";
import { API_ENDPOINTS } from "../../config/api.config";

export interface TransactionLineItem {
  inquiryDetailsId?: number;
  quotationDetailsId?: number;
  orderDetailsId?: number;
  productId: number;
  productName: string;
  unit: string;
  altUnit: string;
  conversionFactor: number;
  quantity: number;
  pendingQuantity?: number;
  altUnitQuantity: number;
  rate: number;
  mrp: number;
  discount: number;
  additionalDiscount: number;
  discountAmount: number;
  amount: number;
  priceListDetailsId: number;
  schemeDetailsId: number;
  remarks?: string;
  referenceTableName?: string;
  referenceDetailsId?: number;
}

interface TransactionProductGridProps {
  items: TransactionLineItem[];
  onChange: (items: TransactionLineItem[]) => void;
  isViewMode?: boolean;
  userId?: number;
  pendingImportType?: "inquiry" | "quotation";
}

let productCatalogCache: Record<string, unknown>[] | null = null;

function recalcAmounts(item: TransactionLineItem): TransactionLineItem {
  const qty = Number(item.quantity || 0);
  const rate = Number(item.rate || 0);
  const discPct = Number(item.discount || 0);
  const addDiscPct = Number(item.additionalDiscount || 0);

  const gross = qty * rate;
  const discAmt = Number(((gross * discPct) / 100).toFixed(2));
  const afterDisc = gross - discAmt;
  const addDiscAmt = Number(((afterDisc * addDiscPct) / 100).toFixed(2));
  const totalDisc = Number((discAmt + addDiscAmt).toFixed(2));
  const netAmt = Number((gross - totalDisc).toFixed(2));

  return {
    ...item,
    pendingQuantity: qty,
    discountAmount: totalDisc,
    amount: netAmt,
  };
}

export default function TransactionProductGrid({
  items,
  onChange,
  isViewMode = false,
  userId = 0,
  pendingImportType,
}: TransactionProductGridProps) {
  const [products, setProducts] = useState<Record<string, unknown>[]>(() => productCatalogCache ?? []);
  const [loadingProducts, setLoadingProducts] = useState(false);

  const [showImport, setShowImport] = useState(false);
  const [loadingPending, setLoadingPending] = useState(false);
  const [pendingRows, setPendingRows] = useState<Record<string, unknown>[]>([]);

  useEffect(() => {
    if (productCatalogCache && productCatalogCache.length > 0) {
      setProducts(productCatalogCache);
      return;
    }
    let cancelled = false;
    setLoadingProducts(true);
    void apiRequest<Record<string, unknown> | Record<string, unknown>[]>(`${API_ENDPOINTS.MASTER_PRODUCT}/get`)
      .then((res) => {
        if (cancelled) return;
        const list = Array.isArray(res)
          ? res
          : Array.isArray((res as { data?: unknown })?.data)
            ? ((res as { data: Record<string, unknown>[] }).data)
            : [];
        productCatalogCache = list;
        setProducts(list);
      })
      .catch(() => {
        if (!cancelled) setProducts([]);
      })
      .finally(() => {
        if (!cancelled) setLoadingProducts(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const productOptions: FormOption[] = useMemo(
    () =>
      products.map((p) => ({
        value: Number(p.productId ?? p.id ?? 0),
        label: String(p.productName ?? p.name ?? ""),
      })),
    [products]
  );

  const productById = useMemo(() => {
    const map = new Map<number, Record<string, unknown>>();
    for (const p of products) {
      const id = Number(p.productId ?? p.id ?? 0);
      if (id > 0) map.set(id, p);
    }
    return map;
  }, [products]);

  const handleAddRow = () => {
    onChange([
      ...items,
      {
        productId: 0,
        productName: "",
        unit: "BOX",
        altUnit: "PCS",
        conversionFactor: 1,
        quantity: 1,
        pendingQuantity: 1,
        altUnitQuantity: 1,
        rate: 0,
        mrp: 0,
        discount: 0,
        additionalDiscount: 0,
        discountAmount: 0,
        amount: 0,
        priceListDetailsId: 0,
        schemeDetailsId: 0,
      },
    ]);
  };

  const handleSelectProduct = (idx: number, rawProductId: string) => {
    const pid = Number(rawProductId || 0);
    const prod = productById.get(pid);
    if (!prod) return;

    const rate = Number(prod.salesPrice1 ?? prod.salesPrice ?? prod.rate ?? prod.mrp ?? 0);
    const mrp = Number(prod.mrp ?? rate);
    const cf = Number(prod.conversionFactor ?? 1) || 1;
    const disc = Number(prod.standardDiscountRate ?? 0);
    const addDisc = Number(prod.additionalDiscountRate ?? 0);

    onChange(
      items.map((item, i) => {
        if (i !== idx) return item;
        const qty = Number(item.quantity || 1) || 1;
        return recalcAmounts({
          ...item,
          productId: pid,
          productName: String(prod.productName ?? prod.name ?? ""),
          unit: String(prod.unit ?? "BOX"),
          altUnit: String(prod.altUnit ?? "PCS"),
          conversionFactor: cf,
          quantity: qty,
          altUnitQuantity: Number((qty * cf).toFixed(3)),
          rate,
          mrp,
          discount: disc,
          additionalDiscount: addDisc,
          priceListDetailsId: Number(prod.priceListDetailsId ?? 0),
          schemeDetailsId: Number(prod.schemeDetailsId ?? 0),
        });
      })
    );
  };

  const handleNumberChange = (
    idx: number,
    field: "quantity" | "altUnitQuantity" | "rate" | "discount" | "additionalDiscount",
    rawVal: number
  ) => {
    const val = Number.isNaN(rawVal) || rawVal < 0 ? 0 : rawVal;
    onChange(
      items.map((item, i) => {
        if (i !== idx) return item;
        const next: TransactionLineItem = { ...item, [field]: val };
        const cf = Number(next.conversionFactor || 1);
        if (field === "quantity") {
          next.altUnitQuantity = cf > 0 ? Number((val * cf).toFixed(3)) : 0;
        } else if (field === "altUnitQuantity" && cf > 0) {
          next.quantity = Number((val / cf).toFixed(3));
        }
        return recalcAmounts(next);
      })
    );
  };

  const handleOpenPendingImport = async () => {
    if (!pendingImportType) return;
    setShowImport(true);
    setLoadingPending(true);
    try {
      const endpoint =
        pendingImportType === "inquiry"
          ? API_ENDPOINTS.INQUIRY_PENDING_DETAILS
          : API_ENDPOINTS.QUOTATION_PENDING_DETAILS;
      const res = await apiRequest<unknown>(endpoint, {
        method: "POST",
        body: { userId },
      });
      const list = Array.isArray(res)
        ? (res as Record<string, unknown>[])
        : Array.isArray((res as { data?: unknown })?.data)
          ? ((res as { data: Record<string, unknown>[] }).data)
          : [];
      setPendingRows(list);
    } catch {
      setPendingRows([]);
    } finally {
      setLoadingPending(false);
    }
  };

  const handleImportPendingRow = (r: Record<string, unknown>) => {
    const pid = Number(r.productId ?? 0);
    if (!pid) return;
    const qty = Number(r.pendingQuantity ?? r.quantity ?? 1) || 1;
    const cf = Number(r.conversionFactor ?? 1) || 1;
    const rate = Number(r.rate ?? r.mrp ?? 0);
    const newItem = recalcAmounts({
      productId: pid,
      productName: String(r.productName ?? ""),
      unit: String(r.unit ?? "BOX"),
      altUnit: String(r.altUnit ?? "PCS"),
      conversionFactor: cf,
      quantity: qty,
      altUnitQuantity: Number(r.altUnitQuantity ?? qty * cf),
      rate,
      mrp: Number(r.mrp ?? rate),
      discount: Number(r.discount ?? 0),
      additionalDiscount: Number(r.additionalDiscount ?? 0),
      discountAmount: Number(r.discountAmount ?? 0),
      amount: Number(r.amount ?? qty * rate),
      priceListDetailsId: Number(r.priceListDetailsId ?? 0),
      schemeDetailsId: Number(r.schemeDetailsId ?? 0),
      referenceTableName: pendingImportType === "inquiry" ? "InquiryDetails" : "QuotationDetails",
      referenceDetailsId: Number(
        pendingImportType === "inquiry"
          ? r.inquiryDetailsId ?? r.curentDocumentDetailsId ?? 0
          : r.quotationDetailsId ?? r.curentDocumentDetailsId ?? 0
      ),
    });
    onChange([...items, newItem]);
  };

  const totals = useMemo(
    () =>
      items.reduce(
        (acc, it) => ({
          qty: acc.qty + Number(it.quantity || 0),
          altQty: acc.altQty + Number(it.altUnitQuantity || 0),
          disc: acc.disc + Number(it.discountAmount || 0),
          amt: acc.amt + Number(it.amount || 0),
        }),
        { qty: 0, altQty: 0, disc: 0, amt: 0 }
      ),
    [items]
  );

  return (
    <div className="space-y-2">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="px-2.5 py-1 rounded-md bg-slate-100 dark:bg-slate-800 font-semibold">
            Items: <span className="text-primary">{items.length}</span>
          </span>
          <span className="px-2.5 py-1 rounded-md bg-slate-100 dark:bg-slate-800 font-semibold">
            Total Qty: <span className="text-primary">{totals.qty.toFixed(2)}</span>
          </span>
          <span className="px-2.5 py-1 rounded-md bg-slate-100 dark:bg-slate-800 font-semibold">
            Total Disc: <span className="text-amber-600">{totals.disc.toFixed(2)}</span>
          </span>
          <span className="px-2.5 py-1 rounded-md bg-slate-100 dark:bg-slate-800 font-semibold">
            Net Amount: <span className="text-emerald-600">{totals.amt.toFixed(2)}</span>
          </span>
        </div>

        {!isViewMode && (
          <div className="flex items-center gap-2">
            {pendingImportType && (
              <button
                type="button"
                onClick={() => void handleOpenPendingImport()}
                className="px-3 py-1.5 rounded-lg border border-primary/30 bg-primary/5 text-primary hover:bg-primary/10 text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <FontAwesomeIcon icon={faFileImport} />
                <span>Import {pendingImportType === "inquiry" ? "Inquiry" : "Quotation"}</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleAddRow}
              className="px-3 py-1.5 rounded-lg bg-primary text-white hover:bg-primary-hover text-xs font-semibold inline-flex items-center gap-1.5 shadow-sm"
            >
              <FontAwesomeIcon icon={faPlus} />
              <span>Add Row</span>
            </button>
          </div>
        )}
      </div>

      {/* Pending Import Panel */}
      {showImport && !isViewMode && (
        <div className="p-3 rounded-xl border border-primary/30 bg-slate-50 dark:bg-slate-800/60 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-primary">
              Pending {pendingImportType === "inquiry" ? "Inquiry" : "Quotation"} Items
            </span>
            <button
              type="button"
              onClick={() => setShowImport(false)}
              className="text-gray-400 hover:text-gray-600 text-xs"
            >
              <FontAwesomeIcon icon={faXmark} />
            </button>
          </div>
          {loadingPending ? (
            <div className="py-4 text-center text-xs text-secondary-sub">
              <FontAwesomeIcon icon={faSpinner} spin className="mr-1.5" />
              Loading pending items...
            </div>
          ) : pendingRows.length === 0 ? (
            <div className="py-3 text-center text-xs text-secondary-sub">No pending items found.</div>
          ) : (
            <div className="max-h-44 overflow-y-auto divide-y divide-line dark:divide-slate-700 bg-white dark:bg-slate-900 rounded-lg border border-line dark:border-slate-700">
              {pendingRows.map((r, i) => (
                <div key={i} className="px-3 py-1.5 flex items-center justify-between text-xs hover:bg-slate-50 dark:hover:bg-slate-800">
                  <div>
                    <span className="font-semibold">{String(r.productName ?? "Product")}</span>
                    <span className="ml-2 text-secondary-sub">
                      Qty: {Number(r.pendingQuantity ?? r.quantity ?? 0)} {String(r.unit ?? "")} | Rate: {Number(r.rate ?? 0).toFixed(2)}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleImportPendingRow(r)}
                    className="px-2.5 py-1 rounded bg-primary/10 text-primary hover:bg-primary/20 text-[11px] font-semibold"
                  >
                    + Add
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Line Items Grid */}
      {items.length === 0 ? (
        <div className="py-8 text-center border border-dashed border-line dark:border-slate-700 rounded-xl text-xs text-secondary-sub space-y-2">
          <div>No products added yet.</div>
          {!isViewMode && (
            <button
              type="button"
              onClick={handleAddRow}
              className="px-3 py-1.5 rounded-lg bg-primary/10 text-primary hover:bg-primary/20 font-semibold inline-flex items-center gap-1.5"
            >
              <FontAwesomeIcon icon={faPlus} />
              <span>Add First Product</span>
            </button>
          )}
        </div>
      ) : (
        <div className="border border-line dark:border-slate-800 rounded-xl overflow-visible">
          <div className="overflow-x-auto overflow-y-visible pb-2">
            <table className="w-full text-xs border-collapse min-w-[920px]">
              <thead className="bg-slate-50 dark:bg-slate-800/80 text-secondary-sub border-b border-line dark:border-slate-800">
                <tr>
                  <th className="px-2 py-2 text-center w-10">#</th>
                  <th className="px-2 py-2 text-left min-w-[230px]">Product</th>
                  <th className="px-2 py-2 text-center w-16">Unit</th>
                  <th className="px-2 py-2 text-right w-20">Qty</th>
                  <th className="px-2 py-2 text-center w-16">Alt Unit</th>
                  <th className="px-2 py-2 text-right w-20">Alt Qty</th>
                  <th className="px-2 py-2 text-right w-20">MRP</th>
                  <th className="px-2 py-2 text-right w-24">Rate</th>
                  <th className="px-2 py-2 text-right w-16">Disc %</th>
                  <th className="px-2 py-2 text-right w-16">Add %</th>
                  <th className="px-2 py-2 text-right w-20">Disc Amt</th>
                  <th className="px-2 py-2 text-right w-24">Amount</th>
                  {!isViewMode && <th className="px-2 py-2 text-center w-10"></th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-line dark:divide-slate-800">
                {items.map((item, idx) => (
                  <tr key={`${item.productId}-${idx}`} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                    <td className="px-2 py-1.5 text-center text-secondary-sub font-medium">{idx + 1}</td>
                    <td className="px-2 py-1.5">
                      {isViewMode ? (
                        <span className="font-medium text-gray-800 dark:text-slate-100">{item.productName || "—"}</span>
                      ) : (
                        <FormSelect
                          value={item.productId || ""}
                          options={
                            item.productId > 0 &&
                              item.productName &&
                              !productOptions.some((o) => Number(o.value) === Number(item.productId))
                              ? [{ value: item.productId, label: item.productName }, ...productOptions]
                              : productOptions
                          }
                          placeholder={loadingProducts ? "Loading..." : "Select Product"}
                          onChange={(val) => handleSelectProduct(idx, val)}
                        />
                      )}
                    </td>
                    <td className="px-2 py-1.5 text-center">
                      <span className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[10px] font-semibold">
                        {item.unit || "BOX"}
                      </span>
                    </td>
                    <td className="px-2 py-1.5">
                      <input
                        type="number"
                        min={0}
                        step="any"
                        disabled={isViewMode}
                        value={item.quantity}
                        onChange={(e) => handleNumberChange(idx, "quantity", Number(e.target.value))}
                        className="w-full px-1.5 py-1 text-right rounded border border-line dark:border-slate-700 bg-white dark:bg-slate-900"
                      />
                    </td>
                    <td className="px-2 py-1.5 text-center">
                      <span className="text-[11px] text-secondary-sub">{item.altUnit || "PCS"}</span>
                    </td>
                    <td className="px-2 py-1.5">
                      <input
                        type="number"
                        min={0}
                        step="any"
                        disabled={isViewMode}
                        value={item.altUnitQuantity}
                        onChange={(e) => handleNumberChange(idx, "altUnitQuantity", Number(e.target.value))}
                        className="w-full px-1.5 py-1 text-right rounded border border-line dark:border-slate-700 bg-white dark:bg-slate-900"
                      />
                    </td>
                    <td className="px-2 py-1.5 text-right text-secondary-sub">{Number(item.mrp || 0).toFixed(2)}</td>
                    <td className="px-2 py-1.5">
                      <input
                        type="number"
                        min={0}
                        step="any"
                        disabled={isViewMode}
                        value={item.rate}
                        onChange={(e) => handleNumberChange(idx, "rate", Number(e.target.value))}
                        className="w-full px-1.5 py-1 text-right rounded border border-line dark:border-slate-700 bg-white dark:bg-slate-900"
                      />
                    </td>
                    <td className="px-2 py-1.5">
                      <input
                        type="number"
                        min={0}
                        max={100}
                        step="any"
                        disabled={isViewMode}
                        value={item.discount}
                        onChange={(e) => handleNumberChange(idx, "discount", Number(e.target.value))}
                        className="w-full px-1.5 py-1 text-right rounded border border-line dark:border-slate-700 bg-white dark:bg-slate-900"
                      />
                    </td>
                    <td className="px-2 py-1.5">
                      <input
                        type="number"
                        min={0}
                        max={100}
                        step="any"
                        disabled={isViewMode}
                        value={item.additionalDiscount}
                        onChange={(e) => handleNumberChange(idx, "additionalDiscount", Number(e.target.value))}
                        className="w-full px-1.5 py-1 text-right rounded border border-line dark:border-slate-700 bg-white dark:bg-slate-900"
                      />
                    </td>
                    <td className="px-2 py-1.5 text-right text-amber-600">{Number(item.discountAmount || 0).toFixed(2)}</td>
                    <td className="px-2 py-1.5 text-right font-bold text-gray-800 dark:text-slate-100">
                      {Number(item.amount || 0).toFixed(2)}
                    </td>
                    {!isViewMode && (
                      <td className="px-2 py-1.5 text-center">
                        <button
                          type="button"
                          onClick={() => onChange(items.filter((_, i) => i !== idx))}
                          className="text-red-500 hover:text-red-700"
                          title="Remove row"
                        >
                          <FontAwesomeIcon icon={faTrash} />
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
              <tfoot className="bg-slate-50/80 dark:bg-slate-800/50 border-t border-line dark:border-slate-800 font-bold">
                <tr>
                  <td colSpan={3} className="px-2 py-2 text-right text-secondary-sub">
                    Total
                  </td>
                  <td className="px-2 py-2 text-right text-primary">{totals.qty.toFixed(2)}</td>
                  <td></td>
                  <td className="px-2 py-2 text-right text-secondary-sub">{totals.altQty.toFixed(2)}</td>
                  <td colSpan={4}></td>
                  <td className="px-2 py-2 text-right text-amber-600">{totals.disc.toFixed(2)}</td>
                  <td className="px-2 py-2 text-right text-emerald-600">{totals.amt.toFixed(2)}</td>
                  {!isViewMode && <td></td>}
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
