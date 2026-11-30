import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faPlus,
  faMinus,
  faTrash,
  faImage,
  faSpinner,
  faArrowLeft,
  faCheck,
} from "@fortawesome/free-solid-svg-icons";
import PageHeaderSection from "../../../../common/components/PageHeaderSection";
import { FormSelect } from "../../../../common/components/Forms";
import { ToastContainer } from "../../../../common/components/Toast";
import { useAuth } from "../../../../common/hooks/useAuth";
import {
  getDealerDefaultSettings,
  getShippingAddresses,
  saveDealerOrder,
} from "../services/DealerOrderService";
import type {
  DealerCartItem,
  DefaultOrderSettings,
  ShippingAddressItem,
} from "../types/DealerOrder.types";
import {
  clearDealerCart,
  computeCartLine,
  getDealerCart,
  getEditingOrderId,
  setDealerCart,
} from "../utils/dealerCartStorage";

function todayIso() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate()
  ).padStart(2, "0")}`;
}

export default function ProductCartPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const userId = Number(
    (user as Record<string, unknown> | null)?.userID ??
      (user as Record<string, unknown> | null)?.userId ??
      0
  );

  const [cart, setCart] = useState<DealerCartItem[]>(() => getDealerCart());
  const [editingOrderId] = useState<number>(() => getEditingOrderId());
  const [defaults, setDefaults] = useState<DefaultOrderSettings>({});
  const [shippingList, setShippingList] = useState<ShippingAddressItem[]>([]);

  const [dispatchDate, setDispatchDate] = useState(todayIso);
  const [shippingAddressId, setShippingAddressId] = useState(0);
  const [remarks, setRemarks] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [toasts, setToasts] = useState<{ id: number; message: string; type: "success" | "danger" }[]>([]);

  const showToast = useCallback((message: string, type: "success" | "danger" = "success") => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 3500);
  }, []);

  useEffect(() => {
    getDealerDefaultSettings(214)
      .then((res) => {
        const raw = Array.isArray(res?.data) ? res.data[0] : res?.data;
        if (raw && typeof raw === "object") {
          setDefaults(raw);
          const accId = Number(raw.accountMasterId ?? 0);
          if (accId > 0) {
            getShippingAddresses(accId)
              .then((addrs) => {
                if (Array.isArray(addrs)) setShippingList(addrs);
              })
              .catch(() => {});
          }
        }
      })
      .catch(() => {});
  }, []);

  const updateBoxQty = (idx: number, nextBox: number) => {
    const boxQty = Math.max(0, nextBox);
    setCart((prev) => {
      const target = prev[idx];
      if (!target) return prev;
      const next =
        boxQty === 0 && target.pcsQty === 0
          ? prev.filter((_, i) => i !== idx)
          : prev.map((item, i) =>
              i === idx
                ? computeCartLine(item, boxQty, item.pcsQty, item.orderDetailsId ?? 0)
                : item
            );
      setDealerCart(next);
      return next;
    });
  };

  const removeItem = (idx: number) => {
    setCart((prev) => {
      const next = prev.filter((_, i) => i !== idx);
      setDealerCart(next);
      return next;
    });
  };

  const totals = useMemo(() => {
    const totalQty = cart.reduce((sum, i) => sum + Number(i.quantity || 0), 0);
    const totalAmount = cart.reduce((sum, i) => sum + Number(i.amount || 0), 0);
    return {
      totalQty: totalQty.toFixed(3),
      totalAmount: totalAmount.toFixed(2),
    };
  }, [cart]);

  const handleProceedToOrder = async () => {
    if (cart.length === 0) {
      showToast("Your cart is empty.", "danger");
      return;
    }

    setSubmitting(true);
    try {
      const selectedShip = shippingList.find(
        (s) => s.shippingAddressId === shippingAddressId
      );
      const payload = {
        orderId: editingOrderId,
        orderDate: todayIso(),
        expectedDispatchDate: dispatchDate,
        userId,
        companyMasterId: Number(defaults.companyMasterId ?? 0),
        branchMasterId: Number(defaults.branchMasterId ?? 0),
        divisionMasterId: Number(defaults.divisionMasterId ?? 0),
        categoryMasterId: Number(defaults.categoryMasterId ?? 0),
        accountMasterId: Number(defaults.accountMasterId ?? 0),
        shippingAddressId,
        shippingAddress: selectedShip?.shippingAddress ?? "",
        remarks,
        orderAmount: Number(totals.totalAmount),
        entrySystem: 2,
        orderDetails: cart.map((item) => ({
          orderDetailsId: item.orderDetailsId ?? 0,
          orderId: editingOrderId,
          productId: item.productId,
          productName: item.productName,
          unit: item.unit || "BOX",
          altUnit: item.altUnit || "PCS",
          conversionFactor: item.conversionFactor || 1,
          quantity: item.quantity,
          altUnitQuantity: item.pcsQty,
          rate: item.salesPrice,
          salesPrice: item.salesPrice,
          mrp: item.mrp,
          discount: item.standardDiscount,
          additionalDiscount: item.additionalDiscount,
          discountAmount: item.discountAmount,
          amount: item.amount,
          priceListDetailsId: item.priceListDetailsId ?? 0,
          schemeDetailsId: item.schemeDetailsId ?? 0,
          userId,
        })),
      };

      const res = await saveDealerOrder(payload);
      if (res && (res.success === true || Number(res.orderId ?? 0) > 0)) {
        clearDealerCart();
        showToast(String(res.returnMessage ?? "Order placed successfully."), "success");
        setTimeout(() => navigate("/dealer-order/list"), 600);
      } else {
        showToast(String(res?.returnMessage ?? "Failed to place order."), "danger");
      }
    } catch {
      showToast("Failed to place order.", "danger");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-3">
      <PageHeaderSection
        title="Product Cart List"
        subtitle="Review selected items, set dispatch date & shipping address, and place order."
        showAdd={false}
        showImport={false}
        showExport={false}
        showRefresh={false}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left: Cart Items */}
        <div className="lg:col-span-8 bg-white dark:bg-slate-900 rounded-2xl border border-line dark:border-slate-800 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800 text-secondary-sub border-b border-line dark:border-slate-800">
                <tr>
                  <th className="px-3 py-2.5 font-semibold">Product</th>
                  <th className="px-3 py-2.5 font-semibold text-right">MRP</th>
                  <th className="px-3 py-2.5 font-semibold text-center">Quantity</th>
                  <th className="px-3 py-2.5 font-semibold">Unit</th>
                  <th className="px-3 py-2.5 font-semibold text-right">Price</th>
                  <th className="px-3 py-2.5 font-semibold text-right">Disc. Amount</th>
                  <th className="px-3 py-2.5 font-semibold text-right">Amount</th>
                  <th className="px-3 py-2.5 font-semibold text-center"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line/70 dark:divide-slate-800">
                {cart.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-12 text-center text-secondary-sub">
                      Cart is empty. Add products from Product List.
                    </td>
                  </tr>
                ) : (
                  cart.map((item, idx) => (
                    <tr key={item.productId} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                      <td className="px-3 py-2.5">
                        <div className="flex items-center gap-2.5">
                          <div className="w-9 h-9 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center shrink-0">
                            {item.imgFilePath ? (
                              <img src={item.imgFilePath} alt={item.productName} className="w-full h-full object-cover rounded-lg" />
                            ) : (
                              <FontAwesomeIcon icon={faImage} className="text-slate-400" />
                            )}
                          </div>
                          <div>
                            <div className="font-semibold text-secondary dark:text-white">
                              {item.productName}
                            </div>
                            <div className="text-[10px] text-secondary-hint">
                              MRP:{Number(item.mrp ?? 0).toFixed(2)}, Std. Price:{Number(item.salesPrice ?? 0).toFixed(2)}, Std Disc:{Number(item.standardDiscount ?? 0).toFixed(2)}%, Add. Disc:{Number(item.additionalDiscount ?? 0).toFixed(2)}%
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-2.5 text-right">{Number(item.mrp ?? 0).toFixed(1)}</td>
                      <td className="px-3 py-2.5">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            type="button"
                            onClick={() => updateBoxQty(idx, item.boxQty - 1)}
                            className="w-6 h-6 rounded bg-primary text-white inline-flex items-center justify-center"
                          >
                            <FontAwesomeIcon icon={faMinus} className="text-[9px]" />
                          </button>
                          <input
                            type="number"
                            min={0}
                            value={item.quantity}
                            onChange={(e) => updateBoxQty(idx, Number(e.target.value) || 0)}
                            className="w-16 text-center rounded border border-line dark:border-slate-700 bg-white dark:bg-slate-800 py-0.5 text-xs"
                          />
                          <button
                            type="button"
                            onClick={() => updateBoxQty(idx, item.boxQty + 1)}
                            className="w-6 h-6 rounded bg-primary text-white inline-flex items-center justify-center"
                          >
                            <FontAwesomeIcon icon={faPlus} className="text-[9px]" />
                          </button>
                        </div>
                      </td>
                      <td className="px-3 py-2.5">{item.unit || "BOX"}</td>
                      <td className="px-3 py-2.5 text-right">{Number(item.salesPrice ?? 0).toFixed(1)}</td>
                      <td className="px-3 py-2.5 text-right">{Number(item.discountAmount ?? 0).toFixed(4)}</td>
                      <td className="px-3 py-2.5 text-right font-semibold">{Number(item.amount ?? 0).toFixed(2)}</td>
                      <td className="px-3 py-2.5 text-center">
                        <button
                          type="button"
                          onClick={() => removeItem(idx)}
                          className="p-1.5 rounded text-red-500 hover:bg-red-50 dark:hover:bg-red-950/50"
                          title="Remove"
                        >
                          <FontAwesomeIcon icon={faTrash} />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right: Summary Panel */}
        <div className="lg:col-span-4 bg-white dark:bg-slate-900 rounded-2xl border border-line dark:border-slate-800 shadow-sm p-4 space-y-3 h-fit">
          <h3 className="text-sm font-bold text-secondary dark:text-white border-b border-line dark:border-slate-800 pb-2">
            Summary
          </h3>

          <div>
            <label className="block text-xs font-medium text-secondary-body dark:text-slate-300 mb-1">
              Dispatch Date
            </label>
            <input
              type="date"
              value={dispatchDate}
              onChange={(e) => setDispatchDate(e.target.value)}
              className="w-full rounded-xl border border-line dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-1.5 text-xs"
            />
          </div>

          <div>
            <FormSelect
              label="Shipping Address"
              value={shippingAddressId}
              onChange={(val) => setShippingAddressId(Number(val) || 0)}
              placeholder="Please Select"
              options={[
                { value: 0, label: "Please Select" },
                ...shippingList.map((s) => ({
                  value: s.shippingAddressId,
                  label: s.shippingAddress,
                })),
              ]}
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-secondary-body dark:text-slate-300 mb-1">
              Remarks
            </label>
            <textarea
              rows={2}
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              placeholder="Enter remarks..."
              className="w-full rounded-xl border border-line dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-1.5 text-xs"
            />
          </div>

          <div className="pt-2 border-t border-line dark:border-slate-800 space-y-1.5 text-xs">
            <div className="flex items-center justify-between font-semibold">
              <span className="text-secondary-sub">Total Qty</span>
              <span className="text-secondary dark:text-white">{totals.totalQty}</span>
            </div>
            <div className="flex items-center justify-between font-bold text-sm">
              <span className="text-secondary-sub">Total</span>
              <span className="text-primary">{totals.totalAmount}</span>
            </div>
          </div>

          <div className="space-y-2 pt-2">
            <button
              type="button"
              disabled={submitting || cart.length === 0}
              onClick={() => void handleProceedToOrder()}
              className="w-full py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 disabled:opacity-60"
            >
              <FontAwesomeIcon icon={submitting ? faSpinner : faCheck} spin={submitting} />
              <span>{submitting ? "Placing Order..." : "Proceed to Order"}</span>
            </button>
            <button
              type="button"
              onClick={() => navigate("/dealer-order")}
              className="w-full py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-secondary-body dark:text-slate-200 text-xs font-medium inline-flex items-center justify-center gap-1.5"
            >
              <FontAwesomeIcon icon={faArrowLeft} className="text-[10px]" />
              <span>Return to Product List</span>
            </button>
          </div>
        </div>
      </div>

      <ToastContainer
        toasts={toasts}
        onDismiss={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))}
      />
    </div>
  );
}
