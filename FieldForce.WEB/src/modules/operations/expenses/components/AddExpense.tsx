import { useState, useEffect, useRef, type FormEvent } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSave, faSpinner } from "@fortawesome/free-solid-svg-icons";
import OffCanvas from "../../../../common/components/OffCanvas";
import DynamicFormField, { type FieldDefinition } from "../../../../common/components/forms/DynamicFormField";
import DynamicFormLayout from "../../../../common/components/forms/DynamicFormLayout";
import FormAccordionSection from "../../../../common/components/forms/FormAccordionSection";
import { validateUdfForm } from "../../../../common/utils/udfValidationUtils";
import { buildUdfSqlPayload, loadHeaderUdfValues, saveHeaderUdfValues } from "../../../../common/utils/udfValueConvert";
import { useTransactionUdfFormulas } from "../../../../common/hooks/useTransactionUdfFormulas";
import { useAuth } from "../../../../common/hooks/useAuth";
import { apiRequest } from "../../../../api/httpClient";
import type { ControlSettingItem } from "../../../../modules/settings/usecontrolsettings/types/ControlSetting.types";
import { expenseGetById, expenseInsertUpdate } from "../services/ExpenseService";

import { API_ENDPOINTS } from "../../../../common/config/api.config";
interface AddExpenseProps {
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
  sourceFormId?: number;
}

const getTodayISO = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

const normalizeExpenseDate = (raw: unknown): string => {
  const s = String(raw ?? "").trim();
  if (!s) return getTodayISO();
  const iso = /^(\d{4})-(\d{2})-(\d{2})/.exec(s);
  if (iso) return `${iso[1]}-${iso[2]}-${iso[3]}`;
  const dmy = /^(\d{1,2})[/-](\d{1,2})[/-](\d{4})/.exec(s);
  if (dmy) return `${dmy[3]}-${dmy[2].padStart(2, "0")}-${dmy[1].padStart(2, "0")}`;
  return getTodayISO();
};

const DEFAULT_FORM: Record<string, unknown> = {
  expenseId: 0,
  companyMasterId: 0,
  branchMasterId: 0,
  divisionMasterId: 0,
  categoryMasterId: 0,
  expenseDate: "",
  cityId: 0,
  expenseTypeId: 0,
  expenseTypeName: "",
  controlModeId: 0,
  controlModeName: "",
  vehicleTypeId: 0,
  vehicleTypeName: "",
  eligibleAmount: 0,
  expenseAmount: 0,
  mapKm: 0,
  actualKm: 0,
  remarks: "",
};

const FALLBACK_FIELDS: FieldDefinition[] = [{ "name": "expenseTypeName", "label": "Expense Type", "type": "text", "required": true }, { "name": "expenseAmount", "label": "Amount", "type": "number", "required": true }, { "name": "remarks", "label": "Remarks", "type": "textarea" }];

export default function AddExpense({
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
  sourceFormId = 207,
}: AddExpenseProps) {
  const { user } = useAuth();
  const userId = Number((user as Record<string, unknown> | null)?.userID ?? (user as Record<string, unknown> | null)?.userId ?? 0);
  const [formData, setFormData] = useState<Record<string, unknown>>(DEFAULT_FORM);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const expenseTypeCacheRef = useRef<Map<string, Record<string, unknown>[]>>(new Map());

  useTransactionUdfFormulas(addSettings, formData, setFormData);

  useEffect(() => {
    if (!isOpen) return;
    if (!recordIdToEdit) {
      setFormData({
        ...DEFAULT_FORM,
        expenseDate: getTodayISO(),
      });
      return;
    }
    if (selectedRow) {
      setFormData({
        ...selectedRow,
        expenseDate: normalizeExpenseDate(selectedRow.expenseDate),
      });
    }
    setLoading(true);
    Promise.all([
      expenseGetById(recordIdToEdit, userId),
      loadHeaderUdfValues({
        tableName: "tblExpense",
        keyColumnName: "ExpenseId",
        keyId: recordIdToEdit,
        settings: addSettings,
      }),
    ])
      .then(([res, udfValues]) => {
        if (Array.isArray(res) && res.length > 0 && typeof res[0] === "object" && res[0] !== null) {
          const row = res[0] as Record<string, unknown>;
          setFormData({ ...row, expenseDate: normalizeExpenseDate(row.expenseDate), ...udfValues });
        } else if (res && typeof res === "object" && "data" in res) {
          const payload = (res as { data?: unknown }).data;
          if (payload && typeof payload === "object") {
            const row = payload as Record<string, unknown>;
            setFormData({ ...row, expenseDate: normalizeExpenseDate(row.expenseDate), ...udfValues });
          }
        } else if (res && typeof res === "object") {
          const row = res as Record<string, unknown>;
          setFormData({ ...row, expenseDate: normalizeExpenseDate(row.expenseDate), ...udfValues });
        }
      })
      .catch(() => {
        if (!selectedRow) onSaveError("Failed to load Expense Management details");
      })
      .finally(() => setLoading(false));
  }, [isOpen, recordIdToEdit, selectedRow, userId, addSettings, onSaveError]);

  const handleFieldChange = (name: string, value: unknown) => {
    setFormData((prev) => {
      const next = { ...prev, [name]: value };
      if (name === "expenseTypeId" && value) {
        const expTypeId = Number(value);
        const cityId = Number(next.cityId ?? 0);
        const expenseDate = normalizeExpenseDate(next.expenseDate);
        const cacheKey = `${cityId}_${expenseDate}`;

        const applyExpenseTypeMeta = (list: Record<string, unknown>[]) => {
          const found = list.find((item) => Number(item.expenseTypeId ?? 0) === expTypeId);
          if (!found) return;
          setFormData((curr) => ({
            ...curr,
            expenseTypeName: String(found.expenseTypeName ?? curr.expenseTypeName ?? ""),
            controlModeId: Number(found.controlModeId ?? curr.controlModeId ?? 0),
            controlModeName: String(found.controlModeName ?? curr.controlModeName ?? ""),
            vehicleTypeId: Number(found.vehicleTypeId ?? curr.vehicleTypeId ?? 0),
            vehicleTypeName: String(found.vehicleTypeName ?? curr.vehicleTypeName ?? ""),
            eligibleAmount: Number(found.eligibleAmount ?? curr.eligibleAmount ?? 0),
            expenseAmount: Number(found.expenseAmount ?? found.eligibleAmount ?? curr.expenseAmount ?? 0),
            mapKm: Number(found.mapKm ?? curr.mapKm ?? 0),
            actualKm: Number(found.actualKm ?? curr.actualKm ?? 0),
          }));
        };

        const cached = expenseTypeCacheRef.current.get(cacheKey);
        if (cached) {
          applyExpenseTypeMeta(cached);
        } else {
          void apiRequest<Record<string, unknown>[]>(API_ENDPOINTS.EXPENSE_TYPE_LIST, {
            method: "POST",
            body: { userId, cityId, expenseDate },
          }).then((res) => {
            if (Array.isArray(res)) {
              expenseTypeCacheRef.current.set(cacheKey, res);
              applyExpenseTypeMeta(res);
            }
          });
        }
      }
      return next;
    });
  };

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
    const toNum = (v: unknown) => {
      if (v === "" || v === null || v === undefined) return 0;
      const n = Number(v);
      return Number.isNaN(n) ? 0 : n;
    };
    if (toNum(formData.expenseTypeId) <= 0) {
      onSaveError("Please select Expense Type");
      return;
    }
    setSaving(true);
    try {
      const normalizedForm: Record<string, unknown> = {
        ...formData,
        expenseId: toNum(formData.expenseId),
        companyMasterId: toNum(formData.companyMasterId),
        branchMasterId: toNum(formData.branchMasterId),
        divisionMasterId: toNum(formData.divisionMasterId),
        categoryMasterId: toNum(formData.categoryMasterId),
        cityId: toNum(formData.cityId),
        expenseTypeId: toNum(formData.expenseTypeId),
        controlModeId: toNum(formData.controlModeId),
        vehicleTypeId: toNum(formData.vehicleTypeId),
        eligibleAmount: toNum(formData.eligibleAmount),
        expenseAmount: toNum(formData.expenseAmount),
        mapKm: toNum(formData.mapKm),
        actualKm: toNum(formData.actualKm),
        statusId: toNum(formData.statusId) || 1,
        createBy: String(formData.createBy || userId || ""),
        expenseDate: normalizeExpenseDate(formData.expenseDate),
        sourceFormId: sourceFormId > 0 ? sourceFormId : 207,
      };
      const udfPayload = buildUdfSqlPayload(addSettings, normalizedForm);
      const submitBody = udfPayload.hasUdf ? { ...normalizedForm, ...udfPayload, userId } : { ...normalizedForm, userId };
      const raw = await expenseInsertUpdate(submitBody);
      const res = (raw && typeof raw === "object" ? raw : {}) as {
        code?: number;
        message?: string;
        success?: boolean;
        returnMessage?: string;
        expenseId?: number;
        data?: unknown;
      };
      if (res.code === 200 || res.success === true) {
        const savedId = Number(
          res.expenseId ??
            (res.data && typeof res.data === "object"
              ? (res.data as Record<string, unknown>).expenseId
              : res.data) ??
            normalizedForm.expenseId ??
            recordIdToEdit ??
            0
        );
        if (savedId > 0) {
          await saveHeaderUdfValues({
            tableName: "tblExpense",
            keyColumnName: "ExpenseId",
            keyId: savedId,
            settings: addSettings,
            formData: normalizedForm,
            userId,
          });
        }
        onSaveSuccess(res.message || res.returnMessage || "Expense Management saved successfully");
      } else {
        onSaveError(res.message || res.returnMessage || "Failed to save Expense Management");
      }
    } catch {
      onSaveError("Failed to save Expense Management");
    } finally {
      setSaving(false);
    }
  };

  const title = isViewMode ? "View Expense Management" : recordIdToEdit ? "Edit Expense Management" : "Add Expense Management";

  return (
    <OffCanvas
      isViewMode={isViewMode}
      canEdit={canEdit}
      onEdit={onSwitchToEdit}
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg border border-line dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-medium hover:bg-slate-50 dark:hover:bg-slate-700"
          >
            {isViewMode ? "Close" : "Cancel"}
          </button>
          {!isViewMode && true && (
            <button
              type="submit"
              form="add-expense-form"
              disabled={saving || loading}
              className="px-4 py-1.5 rounded-lg bg-primary hover:bg-primary-hover text-white text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-60"
            >
              <FontAwesomeIcon icon={saving ? faSpinner : faSave} spin={saving} />
              <span>{saving ? "Saving..." : "Save"}</span>
            </button>
          )}
        </>
      }
    >
      {loading ? (
        <div className="py-10 text-center text-xs text-secondary-sub">
          <FontAwesomeIcon icon={faSpinner} spin className="mr-2 text-primary" />
          Loading...
        </div>
      ) : (
        <form id="add-expense-form" onSubmit={handleSubmit} className="space-y-2">
          {addSettings.length > 0 ? (
            <DynamicFormLayout
              settings={addSettings}
              formData={formData}
              isViewMode={isViewMode}
              onChange={handleFieldChange}
            />
          ) : (
            <FormAccordionSection title="General Information" defaultOpen={true}>
              {FALLBACK_FIELDS.map((field) => (
                <DynamicFormField
                  key={field.name}
                  field={field}
                  value={formData[field.name]}
                  disabled={isViewMode}
                  onChange={handleFieldChange}
                />
              ))}
            </FormAccordionSection>
          )}
        </form>
      )}
    </OffCanvas>
  );
}
