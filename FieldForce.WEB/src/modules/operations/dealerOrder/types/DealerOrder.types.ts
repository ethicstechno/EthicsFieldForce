export interface DefaultOrderSettings {
  userFormWiseDefaultSettingId?: number;
  userId?: number;
  formId?: number;
  companyMasterId?: number;
  branchMasterId?: number;
  divisionMasterId?: number;
  categoryMasterId?: number;
  accountMasterId?: number;
}

export interface DealerProductItem {
  productId: number;
  productName: string;
  productGroupId?: number;
  productGroupName?: string;
  unit: string;
  altUnit: string;
  conversionFactor: number;
  mrp: number;
  salesPrice: number;
  salesPrice1?: number;
  standardDiscount: number;
  additionalDiscount: number;
  stock: number;
  stockQuantity?: number;
  imgFilePath?: string;
  priceListDetailsId?: number;
  schemeDetailsId?: number;
  scheme?: string;
  perUnitWeight?: number;
  quantityRoundOffType?: number;
  isPriceEditable?: boolean;
}

export interface DealerCartItem extends DealerProductItem {
  orderDetailsId?: number;
  boxQty: number;
  pcsQty: number;
  quantity: number;
  discountAmount: number;
  amount: number;
}

export interface ShippingAddressItem {
  shippingAddressId: number;
  shippingAddress: string;
}

export interface DealerOrderItem extends Record<string, unknown> {
  orderId: number;
  documentNo?: number;
  orderDate?: string;
  accountName?: string;
  shipToParty?: string;
  productCount?: number;
  totalQuantity?: number;
  orderAmount?: number;
  orderStatusName?: string;
  statusColor?: string;
  remarks?: string;
  expectedDispatchDate?: string;
  shippingAddressId?: number;
  shippingAddress?: string;
}

export interface OrderTimelineItem {
  srNo: number;
  stageName: string;
  stageDateTime: string;
  stageDetails: string;
  stageExpectedDateTime: string;
  stageStatus: string;
}

export interface ProductFilterGroup {
  headerName: string;
  items: { dropdownKeyId: string; dropdownValue: string }[];
}
