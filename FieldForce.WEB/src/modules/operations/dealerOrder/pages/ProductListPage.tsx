import { useCallback, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faMagnifyingGlass,
  faFilter,
  faCartShopping,
  faPlus,
  faMinus,
  faImage,
  faSpinner,
  faChevronLeft,
  faChevronRight,
  faXmark,
  faClipboardList,
} from "@fortawesome/free-solid-svg-icons";
import PageHeaderSection from "../../../../common/components/PageHeaderSection";
import { ToastContainer } from "../../../../common/components/Toast";
import { useAuth } from "../../../../common/hooks/useAuth";
import {
  getDealerDefaultSettings,
  getDealerProducts,
  getProductFilterDropdowns,
} from "../services/DealerOrderService";
import type {
  DealerCartItem,
  DealerProductItem,
  DefaultOrderSettings,
  ProductFilterGroup,
} from "../types/DealerOrder.types";
import {
  computeCartLine,
  getDealerCart,
  setDealerCart,
} from "../utils/dealerCartStorage";

export default function ProductListPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const userId = Number(
    (user as Record<string, unknown> | null)?.userID ??
    (user as Record<string, unknown> | null)?.userId ??
    0
  );

  const [products, setProducts] = useState<DealerProductItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [defaultsLoaded, setDefaultsLoaded] = useState(false);
  const [defaults, setDefaults] = useState<DefaultOrderSettings>({});
  const [pageNo, setPageNo] = useState(1);
  const [search, setSearch] = useState("");
  const [filterOpen, setFilterOpen] = useState(false);
  const [filterGroups, setFilterGroups] = useState<ProductFilterGroup[]>([]);
  const [selectedFilters, setSelectedFilters] = useState<Record<string, string>>({});
  const [cart, setCart] = useState<DealerCartItem[]>(() => getDealerCart());
  const [toastMsg, setToastMsg] = useState<{ id: number; message: string; type: "success" | "danger" }[]>([]);

  const showToast = useCallback((message: string, type: "success" | "danger" = "success") => {
    const id = Date.now();
    setToastMsg((prev) => [...prev, { id, message, type }]);
    setTimeout(() => setToastMsg((prev) => prev.filter((t) => t.id !== id)), 3500);
  }, []);

  useEffect(() => {
    getDealerDefaultSettings(214)
      .then((res) => {
        const raw = Array.isArray(res?.data) ? res.data[0] : res?.data;
        if (raw && typeof raw === "object") {
          setDefaults(raw);
        }
      })
      .catch(() => { })
      .finally(() => setDefaultsLoaded(true));
  }, []);

  const buildParamString = useCallback(() => {
    const parts: string[] = [];
    if (defaults.accountMasterId) parts.push(`AccountMasterId=${defaults.accountMasterId}`);
    if (defaults.companyMasterId) parts.push(`CompanyMasterId=${defaults.companyMasterId}`);
    if (defaults.branchMasterId) parts.push(`BranchMasterId=${defaults.branchMasterId}`);
    if (search.trim()) parts.push(`ProductName like '%${search.trim()}%'`);
    Object.entries(selectedFilters).forEach(([k, v]) => {
      if (v) parts.push(`${k}=${v}`);
    });
    return parts.join(" AND ");
  }, [defaults, search, selectedFilters]);

  const loadProducts = useCallback(async () => {
    if (!defaultsLoaded) return;
    setLoading(true);
    try {
      const res = await getDealerProducts(userId, pageNo, buildParamString());
      setProducts(Array.isArray(res) ? res : []);
    } catch {
      showToast("Failed to load products.", "danger");
    } finally {
      setLoading(false);
    }
  }, [defaultsLoaded, userId, pageNo, buildParamString, showToast]);

  useEffect(() => {
    void loadProducts();
  }, [loadProducts]);

  useEffect(() => {
    getProductFilterDropdowns(userId)
      .then((res) => {
        if (!res || typeof res !== "object") return;
        const groups: ProductFilterGroup[] = [];
        for (let i = 1; i <= 10; i++) {
          const g = res[`list${i}`] as ProductFilterGroup | undefined;
          if (g && g.headerName && Array.isArray(g.items) && g.items.length > 0) {
            groups.push(g);
          }
        }
        setFilterGroups(groups);
      })
      .catch(() => { });
  }, [userId]);

  const getCartItem = (productId: number) =>
    cart.find((c) => c.productId === productId);

  const updateProductQty = (
    product: DealerProductItem,
    nextBox: number,
    nextPcs: number
  ) => {
    const boxQty = Math.max(0, nextBox);
    const pcsQty = Math.max(0, nextPcs);
    setCart((prev) => {
      const existing = prev.find((c) => c.productId === product.productId);
      let next: DealerCartItem[];
      if (boxQty === 0 && pcsQty === 0) {
        next = prev.filter((c) => c.productId !== product.productId);
      } else {
        const line = computeCartLine(product, boxQty, pcsQty, existing?.orderDetailsId ?? 0);
        if (existing) {
          next = prev.map((c) => (c.productId === product.productId ? line : c));
        } else {
          next = [...prev, line];
        }
      }
      setDealerCart(next);
      return next;
    });
  };

  return (
    <div className="space-y-2 pb-16">
      <PageHeaderSection
        title="Product List"
        subtitle="Browse catalog, set BOX/PCS quantities, and proceed to cart."
        showAdd={true}
        addLabel="Dealer Order List"
        onAdd={() => navigate("/dealer-order/list")}
        showImport={false}
        showExport={false}
        onRefresh={() => void loadProducts()}
        loading={loading}
      />

      {/* Search & Filter Bar */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-line dark:border-slate-800 shadow-sm p-2 flex items-center gap-2">
        <div className="relative flex-1">
          <FontAwesomeIcon
            icon={faMagnifyingGlass}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-secondary-hint text-xs"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                setPageNo(1);
                void loadProducts();
              }
            }}
            placeholder="Search products..."
            className="w-full pl-9 pr-4 py-1.5 rounded-pill border border-line dark:border-slate-700 bg-surface-hover dark:bg-slate-800 text-xs text-secondary dark:text-slate-100"
          />
        </div>
        <button
          type="button"
          onClick={() => {
            setPageNo(1);
            void loadProducts();
          }}
          className="w-9 h-8 rounded-xl bg-primary hover:bg-primary-hover text-white inline-flex items-center justify-center shadow-sm"
          title="Search"
        >
          <FontAwesomeIcon icon={faMagnifyingGlass} className="text-xs" />
        </button>
        {filterGroups.length > 0 && (
          <button
            type="button"
            onClick={() => setFilterOpen(true)}
            className="w-9 h-8 rounded-xl bg-purple-600 hover:bg-purple-700 text-white inline-flex items-center justify-center shadow-sm"
            title="Filter Products"
          >
            <FontAwesomeIcon icon={faFilter} className="text-xs" />
          </button>
        )}
        <button
          type="button"
          onClick={() => navigate("/dealer-order/list")}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-line dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-medium text-secondary-body hover:bg-slate-50"
        >
          <FontAwesomeIcon icon={faClipboardList} />
          <span>Orders</span>
        </button>
      </div>

      {/* Product Grid */}
      {loading ? (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-line dark:border-slate-800 py-16 text-center text-xs text-secondary-sub">
          <FontAwesomeIcon icon={faSpinner} spin className="mr-2 text-primary" />
          Loading products...
        </div>
      ) : products.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-line dark:border-slate-800 py-16 text-center text-xs text-secondary-sub">
          No products found.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
          {products.map((prod) => {
            const cItem = getCartItem(prod.productId);
            const boxQty = cItem?.boxQty ?? 0;
            const pcsQty = cItem?.pcsQty ?? 0;
            const amount = cItem?.amount ?? 0;

            return (
              <div
                key={prod.productId}
                className="bg-white dark:bg-slate-900 rounded-2xl border border-line dark:border-slate-800 shadow-sm p-2 flex flex-col justify-between gap-3 hover:border-primary/40 transition"
              >
                <div className="flex flex-col items-center">
                  <div className="w-20 h-16 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center overflow-hidden mb-2">
                    {prod.imgFilePath ? (
                      <img
                        src={prod.imgFilePath}
                        alt={prod.productName}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <FontAwesomeIcon icon={faImage} className="text-2xl text-slate-400" />
                    )}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <h3 className="text-xs font-bold text-secondary dark:text-white line-clamp-1">
                    {prod.productName}
                  </h3>
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-secondary-sub">
                      Stock :{" "}
                      <span className="font-semibold text-emerald-600">
                        {prod.stock ?? 0}
                      </span>
                    </span>
                    <span className="text-secondary-sub">
                      Price :{" "}
                      <span className="font-semibold text-purple-600">
                        {Number(prod.salesPrice ?? 0).toFixed(2)}
                      </span>
                    </span>
                    <span className="text-secondary-sub">
                      Amount :{" "}
                      <span className="font-semibold text-primary">
                        {amount.toFixed(2)}
                      </span>
                    </span>
                  </div>
                  <p className="text-[10px] text-secondary-hint">
                    MRP:{Number(prod.mrp ?? 0).toFixed(2)}, Std. Price:{Number(prod.salesPrice ?? 0).toFixed(2)}, Std Disc:{Number(prod.standardDiscount ?? 0).toFixed(2)}%, Add. Disc:{Number(prod.additionalDiscount ?? 0).toFixed(2)}%
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-line/70 dark:border-slate-800">
                  <div>
                    <label className="block text-[10px] font-medium text-secondary-sub text-center mb-1">
                      Qty in {prod.unit || "BOX"}
                    </label>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => updateProductQty(prod, boxQty - 1, pcsQty)}
                        className="w-7 h-7 rounded-lg bg-primary/90 hover:bg-primary text-white inline-flex items-center justify-center shrink-0"
                      >
                        <FontAwesomeIcon icon={faMinus} className="text-[10px]" />
                      </button>
                      <input
                        type="number"
                        min={0}
                        value={boxQty || ""}
                        placeholder="0"
                        onChange={(e) =>
                          updateProductQty(prod, Number(e.target.value) || 0, pcsQty)
                        }
                        className="w-full text-center rounded-lg border border-line dark:border-slate-700 bg-white dark:bg-slate-800 py-1 text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => updateProductQty(prod, boxQty + 1, pcsQty)}
                        className="w-7 h-7 rounded-lg bg-primary/90 hover:bg-primary text-white inline-flex items-center justify-center shrink-0"
                      >
                        <FontAwesomeIcon icon={faPlus} className="text-[10px]" />
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-medium text-secondary-sub text-center mb-1">
                      Qty in {prod.altUnit || "PCS"}
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={pcsQty || ""}
                      placeholder="0"
                      onChange={(e) =>
                        updateProductQty(prod, boxQty, Number(e.target.value) || 0)
                      }
                      className="w-full text-center rounded-lg border border-line dark:border-slate-700 bg-white dark:bg-slate-800 py-1 text-xs"
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      <div className="flex items-center justify-end gap-2 pr-16 pb-2">
        <button
          type="button"
          disabled={pageNo <= 1}
          onClick={() => setPageNo((p) => Math.max(1, p - 1))}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-line dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium disabled:opacity-40"
        >
          <FontAwesomeIcon icon={faChevronLeft} className="text-[10px]" />
          <span>Previous</span>
        </button>
        <span className="text-xs font-semibold text-secondary dark:text-slate-200 px-2">
          Page {pageNo}
        </span>
        <button
          type="button"
          disabled={products.length < 20}
          onClick={() => setPageNo((p) => p + 1)}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-line dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium disabled:opacity-40"
        >
          <span>Next</span>
          <FontAwesomeIcon icon={faChevronRight} className="text-[10px]" />
        </button>
      </div>

      {/* Floating Cart Button */}
      {createPortal(
        <button
          type="button"
          onClick={() => navigate("/dealer-order/cart")}
          className="fixed bottom-6 right-6 z-40 w-12 h-12 rounded-full bg-purple-600 hover:bg-purple-700 text-white shadow-xl flex items-center justify-center transition transform hover:scale-105"
          title="View Product Cart"
        >
          <FontAwesomeIcon icon={faCartShopping} className="text-base" />
          {cart.length > 0 && (
            <span className="absolute -top-1 -right-1 min-w-[20px] h-5 px-1 rounded-full bg-cyan-500 text-white text-[10px] font-bold flex items-center justify-center shadow">
              {cart.length}
            </span>
          )}
        </button>,
        document.body
      )}

      {/* Filter Drawer */}
      {filterOpen &&
        createPortal(
          <div className="fixed inset-0 z-[9999] flex justify-end">
            <div className="fixed inset-0 bg-black/30 backdrop-blur-xs animate-fade-in" onClick={() => setFilterOpen(false)} />
            <div className="relative z-10 w-full max-w-sm bg-white dark:bg-slate-900 h-full shadow-2xl border-l border-line dark:border-slate-800 flex flex-col animate-slide-in-right">
              <div className="px-4 py-3 border-b border-line dark:border-slate-800 flex items-center justify-between">
                <h3 className="text-sm font-bold text-secondary dark:text-white">Filter Products</h3>
                <button
                  type="button"
                  onClick={() => setFilterOpen(false)}
                  className="p-1.5 rounded-lg text-secondary-hint hover:bg-slate-100"
                >
                  <FontAwesomeIcon icon={faXmark} />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-2 space-y-2">
                {filterGroups.map((g, i) => (
                  <div key={g.headerName || i}>
                    <label className="block text-xs font-medium text-secondary-body mb-1">
                      {g.headerName}
                    </label>
                    <select
                      value={selectedFilters[g.headerName] ?? ""}
                      onChange={(e) =>
                        setSelectedFilters((prev) => ({
                          ...prev,
                          [g.headerName]: e.target.value,
                        }))
                      }
                      className="w-full rounded-xl border border-line dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-1.5 text-xs"
                    >
                      <option value="">All</option>
                      {g.items.map((opt) => (
                        <option key={opt.dropdownKeyId} value={opt.dropdownKeyId}>
                          {opt.dropdownValue}
                        </option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>
              <div className="px-4 py-3 border-t border-line dark:border-slate-800 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedFilters({});
                    setPageNo(1);
                    setFilterOpen(false);
                  }}
                  className="text-xs text-secondary-sub hover:text-red-500 font-medium"
                >
                  Reset
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPageNo(1);
                    setFilterOpen(false);
                    void loadProducts();
                  }}
                  className="px-4 py-1.5 rounded-lg bg-primary hover:bg-primary-hover text-white text-xs font-semibold"
                >
                  Apply
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}

      <ToastContainer
        toasts={toastMsg}
        onDismiss={(id) => setToastMsg((prev) => prev.filter((t) => t.id !== id))}
      />
    </div>
  );
}
