import { useState, useEffect, useRef, useMemo, type FormEvent } from "react";
import DynamicFormField, { type FieldDefinition } from "../../../../common/components/forms/DynamicFormField";
import FormAccordionSection from "../../../../common/components/forms/FormAccordionSection";
import TransactionDocumentLayout from "../../../../common/components/forms/TransactionDocumentLayout";
import TransactionProductGrid, { type TransactionLineItem } from "../../../../common/components/forms/TransactionProductGrid";
import { validateUdfForm } from "../../../../common/utils/udfValidationUtils";
import { buildUdfSqlPayload } from "../../../../common/utils/udfValueConvert";
import { useTransactionUdfFormulas } from "../../../../common/hooks/useTransactionUdfFormulas";
import { useAuth } from "../../../../common/hooks/useAuth";
import { apiRequest } from "../../../../api/httpClient";
import type { ControlSettingItem } from "../../../../modules/settings/usecontrolsettings/types/ControlSetting.types";
import { quotationGetById, quotationInsertUpdate } from "../services/QuotationService";

import { API_ENDPOINTS } from "../../../../common/config/api.config";
interface AddQuotationProps {
  isOpen: boolean;
  onClose: () => void;
  recordIdToEdit: number | null;
  selectedRow?: Record<string, unknown> | null;
  onSaveSuccess: (message: string) => void;
  onSaveError: (message: string) => void;
  isViewMode?: boolean;
  canEdit?: boolean;
  onSwitchToEdit?: () => void;
  addSettings?: ControlSettingItem[];
  suggestedDocNo?: string;
  convertFromInquiry?: { header: Record<string, unknown>; items: TransactionLineItem[] } | null;
  sourceFormId?: number;
}

const getTodayISO = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

const normalizeDateISO = (raw: unknown): string => {
  const s = String(raw ?? "").trim();
  if (!s) return getTodayISO();
  const iso = /^(\d{4})-(\d{2})-(\d{2})/.exec(s);
  if (iso) return `${iso[1]}-${iso[2]}-${iso[3]}`;
  const dmy = /^(\d{1,2})[/-](\d{1,2})[/-](\d{4})/.exec(s);
  if (dmy) return `${dmy[3]}-${dmy[2].padStart(2, "0")}-${dmy[1].padStart(2, "0")}`;
  return getTodayISO();
};

const DEFAULT_FORM: Record<string, unknown> = {
  quotationId: 0,
  companyMasterId: 0,
  branchMasterId: 0,
  divisionMasterId: 0,
  categoryMasterId: 0,
  quotationDate: "",
  accountMasterId: 0,
  accountName: "",
  contactPersonName: "",
  modeOfCommunication: "0",
  distributorAccountMasterId: 0,
  remarks: "",
  ddmTransactionTypeId: 0,
  consigneeAccountMasterId: 0,
  ddmFreightTermsId: 0,
  expectedDispatchDate: "",
  creditDays: 0,
  shippingAddress: "",
  termsAndCondition: "",
};

const FALLBACK_FIELDS: FieldDefinition[] = [
  { name: "accountName", label: "Account Name", type: "text", required: true },
  { name: "remarks", label: "Remarks", type: "textarea" },
];

export default function AddQuotation({
  isOpen,
  onClose,
  recordIdToEdit,
  selectedRow = null,
  onSaveSuccess,
  onSaveError,
  isViewMode = false,
  canEdit = false,
  onSwitchToEdit,
  addSettings = [],
  suggestedDocNo = "",
  convertFromInquiry = null,
  sourceFormId = 213,
}: AddQuotationProps) {
  const { user } = useAuth();
  const userId = Number((user as Record<string, unknown> | null)?.userID ?? (user as Record<string, unknown> | null)?.userId ?? 0);
  const [formData, setFormData] = useState<Record<string, unknown>>(DEFAULT_FORM);
  const [items, setItems] = useState<TransactionLineItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const partyCacheRef = useRef<Record<string, unknown>[] | null>(null);

  useTransactionUdfFormulas(addSettings, formData, setFormData);

  const selectedRowRef = useRef(selectedRow);
  selectedRowRef.current = selectedRow;
  const onSaveErrorRef = useRef(onSaveError);
  onSaveErrorRef.current = onSaveError;

  useEffect(() => {
    if (!isOpen) return;
    if (!recordIdToEdit) {
      const today = getTodayISO();
      if (convertFromInquiry) {
        const h = convertFromInquiry.header ?? {};
        const udfEntries: Record<string, unknown> = {};
        for (const [k, v] of Object.entries(h)) {
          if (k.toLowerCase().endsWith("udf") && v !== null && v !== undefined) {
            udfEntries[k] = v;
          }
        }
        setFormData({
          ...DEFAULT_FORM,
          ...udfEntries,
          quotationId: 0,
          quotationDate: today,
          expectedDispatchDate: today,
          companyMasterId: Number(h.companyMasterId ?? 0),
          companyName: String(h.companyName ?? ""),
          branchMasterId: Number(h.branchMasterId ?? 0),
          branchName: String(h.branchName ?? ""),
          divisionMasterId: Number(h.divisionMasterId ?? 0),
          divisionName: String(h.divisionName ?? ""),
          categoryMasterId: Number(h.categoryMasterId ?? 0),
          categoryName: String(h.categoryName ?? ""),
          accountMasterId: Number(h.accountMasterId ?? 0),
          accountName: String(h.accountName ?? ""),
          contactPersonName: String(h.contactPersonName ?? ""),
          consigneeAccountMasterId: Number(h.consigneeAccountMasterId ?? h.accountMasterId ?? 0),
          distributorAccountMasterId: Number(h.distributorAccountMasterId ?? 0),
          distributorAccountName: String(h.distributorAccountName ?? ""),
          modeOfCommunication: Number(h.modeOfCommunication ?? 0),
          remarks: String(h.remarks ?? ""),
          filePath: String(h.filePath ?? ""),
          filePath2: String(h.filePath2 ?? ""),
          filePath3: String(h.filePath3 ?? ""),
          filePath4: String(h.filePath4 ?? ""),
          referenceTableName: "Inquiry",
          referenceId: Number(h.inquiryId ?? 0),
        });
        setItems(convertFromInquiry.items ?? []);
        const partyIdForShipping = Number(h.consigneeAccountMasterId ?? h.accountMasterId ?? 0);
        if (partyIdForShipping > 0 && !String(h.shippingAddress ?? "").trim()) {
          void apiRequest<{ address?: string; shippingAddress?: string }[]>(API_ENDPOINTS.SHIPPING_ADDRESS_GET, {
            method: "POST",
            body: { accountMasterId: partyIdForShipping },
          })
            .then((res) => {
              const first = Array.isArray(res) ? res[0] : null;
              const addr = String(first?.shippingAddress ?? first?.address ?? "").trim();
              if (addr) {
                setFormData((prev) => (String(prev.shippingAddress ?? "").trim() ? prev : { ...prev, shippingAddress: addr }));
              }
            })
            .catch(() => {});
        }
        return;
      }
      setFormData({ ...DEFAULT_FORM, quotationDate: today, expectedDispatchDate: today });
      setItems([]);
      return;
    }
    const baseRow = selectedRowRef.current;
    if (baseRow) {
      setFormData({
        ...baseRow,
        quotationDate: normalizeDateISO(baseRow.quotationDate),
        expectedDispatchDate: normalizeDateISO(baseRow.expectedDispatchDate),
      });
    }
    let cancelled = false;
    setLoading(true);
    quotationGetById(recordIdToEdit, userId)
      .then((res) => {
        if (cancelled) return;
        const mapDetailItem = (d: Record<string, unknown>): TransactionLineItem => ({
          quotationDetailsId: Number(d.quotationDetailsId ?? 0),
          productId: Number(d.productId ?? 0),
          productName: String(d.productName ?? ""),
          unit: String(d.unit ?? "BOX"),
          altUnit: String(d.altUnit ?? "PCS"),
          conversionFactor: Number(d.conversionFactor ?? 1),
          quantity: Number(d.quantity ?? 0),
          altUnitQuantity: Number(d.altUnitQuantity ?? 0),
          rate: Number(d.rate ?? 0),
          mrp: Number(d.mrp ?? 0),
          discount: Number(d.discount ?? 0),
          additionalDiscount: Number(d.additionalDiscount ?? 0),
          discountAmount: Number(d.discountAmount ?? 0),
          amount: Number(d.amount ?? 0),
          priceListDetailsId: Number(d.priceListDetailsId ?? 0),
          schemeDetailsId: Number(d.schemeDetailsId ?? 0),
        });
        const applyRows = (rows: Record<string, unknown>[]) => {
          if (rows.length === 0) return;
          const row = rows[0];
          const merged: Record<string, unknown> = { ...(baseRow ?? {}) };
          for (const [k, v] of Object.entries(row)) {
            if (k === "udfData" && v && typeof v === "object" && !Array.isArray(v)) {
              for (const [uk, uv] of Object.entries(v as Record<string, unknown>)) {
                if (uv !== null && uv !== undefined) merged[uk] = uv;
              }
              continue;
            }
            if (v === null || v === undefined || v === "") continue;
            if (v === 0 && merged[k] !== undefined && merged[k] !== null && merged[k] !== "" && merged[k] !== 0) continue;
            merged[k] = v;
          }
          merged.quotationDate = normalizeDateISO(merged.quotationDate);
          merged.expectedDispatchDate = normalizeDateISO(merged.expectedDispatchDate);
          setFormData(merged);
          const rawDetails = (row.quotationDetails ?? row.QuotationDetails) as Record<string, unknown>[] | undefined;
          if (Array.isArray(rawDetails)) {
            setItems(rawDetails.map(mapDetailItem));
          } else if (rows.some((r) => Number(r.productId ?? 0) > 0)) {
            setItems(rows.filter((r) => Number(r.productId ?? 0) > 0).map(mapDetailItem));
          }
        };
        if (Array.isArray(res)) {
          applyRows(res.filter((x): x is Record<string, unknown> => typeof x === "object" && x !== null));
        } else if (res && typeof res === "object" && "data" in res) {
          const payload = (res as { data?: unknown }).data;
          if (Array.isArray(payload)) {
            applyRows(payload.filter((x): x is Record<string, unknown> => typeof x === "object" && x !== null));
          } else if (payload && typeof payload === "object") {
            applyRows([payload as Record<string, unknown>]);
          }
        } else if (res && typeof res === "object") {
          applyRows([res as Record<string, unknown>]);
        }
      })
      .catch(() => {
        if (!cancelled && !baseRow) onSaveErrorRef.current("Failed to load Quotations details");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [isOpen, recordIdToEdit, userId]);

  const handleFieldChange = (name: string, value: unknown) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
    if ((name === "accountMasterId" || name === "consigneeAccountMasterId") && value) {
      const targetId = Number(value);
      if (name === "accountMasterId") {
        const applyParty = (list: Record<string, unknown>[]) => {
          const party = list.find((p) => Number(p.accountMasterId ?? 0) === targetId);
          if (!party) return;
          setFormData((prev) => ({
            ...prev,
            accountName: String(party.accountName ?? prev.accountName ?? ""),
            contactPersonName: String(party.contactPersonName ?? prev.contactPersonName ?? ""),
            consigneeAccountMasterId: Number(prev.consigneeAccountMasterId || targetId),
          }));
        };
        if (partyCacheRef.current) {
          applyParty(partyCacheRef.current);
        } else {
          void apiRequest<Record<string, unknown>[]>(API_ENDPOINTS.PARTY_DEALER_LIST, {
            method: "POST",
            body: { userId },
          }).then((res) => {
            if (Array.isArray(res)) {
              partyCacheRef.current = res;
              applyParty(res);
            }
          });
        }
      }
      if (targetId > 0) {
        void apiRequest<{ address?: string; shippingAddress?: string }[]>(API_ENDPOINTS.SHIPPING_ADDRESS_GET, {
          method: "POST",
          body: { accountMasterId: targetId },
        })
          .then((res) => {
            const first = Array.isArray(res) ? res[0] : null;
            const addr = String(first?.shippingAddress ?? first?.address ?? "").trim();
            if (addr) {
              setFormData((prev) => (String(prev.shippingAddress ?? "").trim() ? prev : { ...prev, shippingAddress: addr }));
            }
          })
          .catch(() => {});
      }
    }
  };

  const { totalQty, totalAmount } = useMemo(
    () =>
      items.reduce(
        (acc, item) => ({
          totalQty: acc.totalQty + Number(item.quantity || 0),
          totalAmount: acc.totalAmount + Number(item.amount || 0),
        }),
        { totalQty: 0, totalAmount: 0 }
      ),
    [items]
  );

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (isViewMode) return;
    if (addSettings.length > 0) {
      const check = validateUdfForm(formData, addSettings);
      if (!check.isValid) {
        onSaveError(check.firstError || "Please fill required fields");
        return;
      }
    }
    setSaving(true);
    try {
      const toNum = (v: unknown) => {
        if (v === "" || v === null || v === undefined) return 0;
        const n = Number(v);
        return Number.isNaN(n) ? 0 : n;
      };
      const normalizedForm: Record<string, unknown> = {
        ...formData,
        quotationId: toNum(formData.quotationId),
        companyMasterId: toNum(formData.companyMasterId),
        branchMasterId: toNum(formData.branchMasterId),
        divisionMasterId: toNum(formData.divisionMasterId),
        categoryMasterId: toNum(formData.categoryMasterId),
        accountMasterId: toNum(formData.accountMasterId),
        distributorAccountMasterId: toNum(formData.distributorAccountMasterId),
        consigneeAccountMasterId: toNum(formData.consigneeAccountMasterId),
        ddmTransactionTypeId: toNum(formData.ddmTransactionTypeId),
        ddmFreightTermsId: toNum(formData.ddmFreightTermsId),
        creditDays: toNum(formData.creditDays),
        modeOfCommunication: toNum(formData.modeOfCommunication),
        quotationDate: normalizeDateISO(formData.quotationDate),
        expectedDispatchDate: normalizeDateISO(formData.expectedDispatchDate),
        quotationAmount: Number(totalAmount.toFixed(2)),
        totalQuantity: Number(totalQty.toFixed(3)),
        sourceFormId: sourceFormId > 0 ? sourceFormId : 213,
        quotationDetails: items.filter((it) => Number(it.productId) > 0),
      };
      const udfPayload = buildUdfSqlPayload(addSettings, normalizedForm);
      const submitBody = udfPayload.hasUdf ? { ...normalizedForm, ...udfPayload, userId } : { ...normalizedForm, userId };
      const raw = await quotationInsertUpdate(submitBody);
      const res = (raw && typeof raw === "object" ? raw : {}) as {
        code?: number;
        message?: string;
        success?: boolean;
        returnMessage?: string;
      };
      if (res.code === 200 || res.success === true) {
        onSaveSuccess(res.message || res.returnMessage || "Quotations saved successfully");
      } else {
        onSaveError(res.message || res.returnMessage || "Failed to save Quotations");
      }
    } catch {
      onSaveError("Failed to save Quotations");
    } finally {
      setSaving(false);
    }
  };

  const title = isViewMode ? "View Quotations" : recordIdToEdit ? "Edit Quotations" : "Add Quotations";

  if (!isOpen) return null;

  const fallbackBasicInfo = (
    <FormAccordionSection title="Quotations Details">
      {FALLBACK_FIELDS.map((field) => (
        <div key={field.name} className={field.type === "textarea" ? "md:col-span-12" : "md:col-span-6"}>
          <DynamicFormField
            field={field}
            value={formData[field.name] ?? ""}
            disabled={isViewMode}
            onChange={handleFieldChange}
          />
        </div>
      ))}
    </FormAccordionSection>
  );

  const productSection = (
    <TransactionProductGrid
      items={items}
      onChange={setItems}
      isViewMode={isViewMode}
      userId={userId}
      pendingImportType="inquiry"
    />
  );

  return (
    <TransactionDocumentLayout
      title={title}
      formId="add-quotation-form"
      onBack={onClose}
      onSubmit={handleSubmit}
      saving={saving}
      loading={loading}
      isViewMode={isViewMode}
      isEdit={Boolean(recordIdToEdit)}
      canEdit={canEdit}
      onEdit={onSwitchToEdit}
      addSettings={addSettings}
      formData={formData}
      onFieldChange={handleFieldChange}
      summaryParty={String(formData.accountName || selectedRow?.accountName || "")}
      summaryDocNo={String(formData.documentNo || selectedRow?.documentNo || suggestedDocNo || "")}
      summaryDate={String(formData.quotationDate || selectedRow?.quotationDate || "")}
      summaryContact={String(formData.contactPersonName || "")}
      summaryStatus={String(selectedRow?.quotationStatusName || "")}
      itemCount={items.length}
      totalQty={totalQty}
      totalAmount={totalAmount}
      fallbackBasicInfo={fallbackBasicInfo}
      productSection={productSection}
    />
  );
}
