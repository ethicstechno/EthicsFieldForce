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
import { inquiryGetById, inquiryInsertUpdate } from "../services/InquiryService";

import { API_ENDPOINTS } from "../../../../common/config/api.config";
interface AddInquiryProps {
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
  inquiryId: 0,
  companyMasterId: 0,
  branchMasterId: 0,
  divisionMasterId: 0,
  categoryMasterId: 0,
  inquiryDate: "",
  accountMasterId: 0,
  accountName: "",
  contactPersonName: "",
  modeOfCommunication: "0",
  distributorAccountMasterId: 0,
  architectName: "",
  remarks: "",
};

const FALLBACK_FIELDS: FieldDefinition[] = [
  { name: "accountName", label: "Account Name", type: "text", required: true },
  { name: "remarks", label: "Remarks", type: "textarea" },
];

export default function AddInquiry({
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
  sourceFormId = 212,
}: AddInquiryProps) {
  const { user } = useAuth();
  const userId = Number((user as Record<string, unknown> | null)?.userID ?? (user as Record<string, unknown> | null)?.userId ?? 0);
  const [formData, setFormData] = useState<Record<string, unknown>>(DEFAULT_FORM);
  const [items, setItems] = useState<TransactionLineItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const partyCacheRef = useRef<Record<string, unknown>[] | null>(null);
  const initialDetailIdsRef = useRef<number[]>([]);

  useTransactionUdfFormulas(addSettings, formData, setFormData);

  const selectedRowRef = useRef(selectedRow);
  selectedRowRef.current = selectedRow;
  const onSaveErrorRef = useRef(onSaveError);
  onSaveErrorRef.current = onSaveError;

  useEffect(() => {
    if (!isOpen) return;
    if (!recordIdToEdit) {
      setFormData({ ...DEFAULT_FORM, inquiryDate: getTodayISO() });
      setItems([]);
      initialDetailIdsRef.current = [];
      return;
    }
    const baseRow = selectedRowRef.current;
    if (baseRow) {
      setFormData({
        ...baseRow,
        inquiryDate: normalizeDateISO(baseRow.inquiryDate),
      });
    }
    let cancelled = false;
    setLoading(true);
    inquiryGetById(recordIdToEdit, userId)
      .then((res) => {
        if (cancelled) return;
        const mapDetailItem = (d: Record<string, unknown>): TransactionLineItem => ({
          inquiryDetailsId: Number(d.inquiryDetailsId ?? d.curentDocumentDetailsId ?? 0),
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
          merged.inquiryDate = normalizeDateISO(merged.inquiryDate);
          setFormData(merged);
          const rawDetails = (row.inquiryDetails ?? row.InquiryDetails) as Record<string, unknown>[] | undefined;
          if (Array.isArray(rawDetails)) {
            const mapped = rawDetails.map(mapDetailItem);
            setItems(mapped);
            initialDetailIdsRef.current = mapped.map((m) => Number(m.inquiryDetailsId ?? 0)).filter((id) => id > 0);
          } else if (rows.some((r) => Number(r.productId ?? 0) > 0)) {
            const mapped = rows.filter((r) => Number(r.productId ?? 0) > 0).map(mapDetailItem);
            setItems(mapped);
            initialDetailIdsRef.current = mapped.map((m) => Number(m.inquiryDetailsId ?? 0)).filter((id) => id > 0);
          } else {
            initialDetailIdsRef.current = [];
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
        if (!cancelled && !baseRow) onSaveErrorRef.current("Failed to load Inquiries details");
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
    if (name !== "accountMasterId" && name !== "distributorAccountMasterId") return;

    const isDistributor = name === "distributorAccountMasterId";
    const nameField = isDistributor ? "distributorAccountName" : "accountName";
    const contactField = isDistributor ? "architectName" : "contactPersonName";
    const targetId = Number(value || 0);

    if (!targetId) {
      setFormData((prev) => ({ ...prev, [nameField]: "", [contactField]: "" }));
      return;
    }

    const applyParty = (list: Record<string, unknown>[]) => {
      const party = list.find((p) => Number(p.accountMasterId ?? 0) === targetId);
      if (!party) return;
      setFormData((prev) => ({
        ...prev,
        [nameField]: String(party.accountName ?? prev[nameField] ?? ""),
        [contactField]: String(party.contactPersonName ?? ""),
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
        inquiryId: toNum(formData.inquiryId),
        companyMasterId: toNum(formData.companyMasterId),
        branchMasterId: toNum(formData.branchMasterId),
        divisionMasterId: toNum(formData.divisionMasterId),
        categoryMasterId: toNum(formData.categoryMasterId),
        accountMasterId: toNum(formData.accountMasterId),
        distributorAccountMasterId: toNum(formData.distributorAccountMasterId),
        modeOfCommunication: toNum(formData.modeOfCommunication),
        inquiryDate: normalizeDateISO(formData.inquiryDate),
        inquiryAmount: Number(totalAmount.toFixed(2)),
        totalQuantity: Number(totalQty.toFixed(3)),
        sourceFormId: sourceFormId > 0 ? sourceFormId : 212,
        inquiryDetails: (() => {
          const active = items
            .filter((it) => Number(it.productId) > 0)
            .map((it) => ({
              ...it,
              inquiryDetailsId: Number(it.inquiryDetailsId ?? 0),
              inquiryId: toNum(formData.inquiryId),
              userId,
            }));
          const activeIds = new Set(active.map((a) => a.inquiryDetailsId).filter((id) => id > 0));
          const deleted = initialDetailIdsRef.current
            .filter((id) => !activeIds.has(id))
            .map((id) => ({
              inquiryDetailsId: id,
              inquiryId: toNum(formData.inquiryId),
              productId: 0,
              quantity: 0,
              userId,
            }));
          return [...active, ...deleted];
        })(),
      };
      const udfPayload = buildUdfSqlPayload(addSettings, normalizedForm);
      const submitBody = udfPayload.hasUdf ? { ...normalizedForm, ...udfPayload, userId } : { ...normalizedForm, userId };
      const raw = await inquiryInsertUpdate(submitBody);
      const res = (raw && typeof raw === "object" ? raw : {}) as {
        code?: number;
        message?: string;
        success?: boolean;
        returnMessage?: string;
      };
      if (res.code === 200 || res.success === true) {
        onSaveSuccess(res.message || res.returnMessage || "Inquiries saved successfully");
      } else {
        onSaveError(res.message || res.returnMessage || "Failed to save Inquiries");
      }
    } catch {
      onSaveError("Failed to save Inquiries");
    } finally {
      setSaving(false);
    }
  };

  const title = isViewMode ? "View Inquiries" : recordIdToEdit ? "Edit Inquiries" : "Add Inquiries";

  if (!isOpen) return null;

  const fallbackBasicInfo = (
    <FormAccordionSection title="Inquiries Details">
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
    />
  );

  return (
    <TransactionDocumentLayout
      title={title}
      formId="add-inquiry-form"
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
      summaryDate={String(formData.inquiryDate || selectedRow?.inquiryDate || "")}
      summaryContact={String(formData.contactPersonName || "")}
      summaryStatus={String(selectedRow?.inquiryStatusName || "")}
      itemCount={items.length}
      totalQty={totalQty}
      totalAmount={totalAmount}
      fallbackBasicInfo={fallbackBasicInfo}
      productSection={productSection}
    />
  );
}
