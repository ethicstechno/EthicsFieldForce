import type { DealerCartItem, DealerProductItem } from "../types/DealerOrder.types";

const CART_KEY = "ff_dealer_cart";
const EDIT_ORDER_KEY = "ff_dealer_edit_order_id";

export function computeCartLine(
  item: DealerProductItem,
  boxQty: number,
  pcsQty: number,
  orderDetailsId = 0
): DealerCartItem {
  const cf = Number(item.conversionFactor) > 0 ? Number(item.conversionFactor) : 1;
  const totalQty = Number((boxQty + pcsQty / cf).toFixed(3));
  const price = Number(item.salesPrice || 0);
  const gross = totalQty * price;
  const stdDisc = (gross * Number(item.standardDiscount || 0)) / 100;
  const afterStd = gross - stdDisc;
  const addDisc = (afterStd * Number(item.additionalDiscount || 0)) / 100;
  const discountAmount = Number((stdDisc + addDisc).toFixed(4));
  const amount = Number((gross - discountAmount).toFixed(2));

  return {
    ...item,
    orderDetailsId,
    boxQty,
    pcsQty,
    quantity: totalQty,
    discountAmount,
    amount,
  };
}

export function getDealerCart(): DealerCartItem[] {
  try {
    const raw = sessionStorage.getItem(CART_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as DealerCartItem[]) : [];
  } catch {
    return [];
  }
}

export function setDealerCart(items: DealerCartItem[]): void {
  sessionStorage.setItem(CART_KEY, JSON.stringify(items));
}

export function clearDealerCart(): void {
  sessionStorage.removeItem(CART_KEY);
  sessionStorage.removeItem(EDIT_ORDER_KEY);
}

export function getEditingOrderId(): number {
  const raw = sessionStorage.getItem(EDIT_ORDER_KEY);
  return raw ? Number(raw) || 0 : 0;
}

export function setEditingOrderId(orderId: number): void {
  if (orderId > 0) sessionStorage.setItem(EDIT_ORDER_KEY, String(orderId));
  else sessionStorage.removeItem(EDIT_ORDER_KEY);
}
