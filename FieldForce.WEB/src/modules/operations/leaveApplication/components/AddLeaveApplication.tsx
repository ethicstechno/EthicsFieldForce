import { useState, useEffect, useRef, type FormEvent } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSave, faSpinner } from "@fortawesome/free-solid-svg-icons";
import OffCanvas from "../../../../common/components/OffCanvas";
import DynamicFormField, { type FieldDefinition } from "../../../../common/components/forms/DynamicFormField";
import DynamicFormLayout from "../../../../common/components/forms/DynamicFormLayout";
import FormAccordionSection from "../../../../common/components/forms/FormAccordionSection";
import { validateUdfForm } from "../../../../common/utils/udfValidationUtils";
import { buildUdfSqlPayload } from "../../../../common/utils/udfValueConvert";
import { useTransactionUdfFormulas } from "../../../../common/hooks/useTransactionUdfFormulas";
import { useAuth } from "../../../../common/hooks/useAuth";
import { apiRequest } from "../../../../api/httpClient";
import type { ControlSettingItem } from "../../../../modules/settings/usecontrolsettings/types/ControlSetting.types";
import { leaveApplicationGetById, leaveApplicationInsertUpdate } from "../services/LeaveApplicationService";

import { API_ENDPOINTS } from "../../../../common/config/api.config";
interface AddLeaveApplicationProps {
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
  leaveApplicationId: 0,
  companyMasterId: 0,
  branchMasterId: 0,
  divisionMasterId: 0,
  categoryMasterId: 0,
  leaveApplicationDate: "",
  reportingToUserId: 0,
  reportingToUserName: "",
  ddmLeaveTypeId: 0,
  leaveBalance: 0,
  leaveFromDate: "",
  leaveToDate: "",
  isHalfDayLeave: false,
  leaveReason: "",
};

const FALLBACK_FIELDS: FieldDefinition[] = [{ "name": "leaveFromDate", "label": "From Date (dd/MM/yyyy)", "type": "text", "required": true }, { "name": "leaveToDate", "label": "To Date (dd/MM/yyyy)", "type": "text", "required": true }, { "name": "reason", "label": "Reason", "type": "textarea", "required": true }];

export default function AddLeaveApplication({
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
  sourceFormId = 210,
}: AddLeaveApplicationProps) {
  const { user } = useAuth();
  const userObj = (user as Record<string, unknown> | null) ?? {};
  const userId = Number(userObj.userID ?? userObj.userId ?? 0);
  const [formData, setFormData] = useState<Record<string, unknown>>(DEFAULT_FORM);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const leaveTypeCacheRef = useRef<Record<string, unknown>[] | null>(null);

  useTransactionUdfFormulas(addSettings, formData, setFormData);

  useEffect(() => {
    if (!isOpen) return;
    if (!recordIdToEdit) {
      const today = getTodayISO();
      const initialReportToId = Number(userObj.reportingToId ?? userObj.reportingToUserId ?? 0);
      const initialReportToName = String(userObj.reportingToUserName ?? userObj.reportingToName ?? "").trim();
      setFormData({
        ...DEFAULT_FORM,
        leaveApplicationDate: today,
        leaveFromDate: today,
        leaveToDate: today,
        reportingToUserId: initialReportToId,
        reportingToUserName: initialReportToName,
      });

      if (!initialReportToName && userId > 0) {
        let cancelled = false;
        void apiRequest<{ data?: Record<string, unknown> }>(`${API_ENDPOINTS.USERS_VIEW}/${userId}`)
          .then(async (res) => {
            if (cancelled) return;
            const u = (res?.data && typeof res.data === "object" ? res.data : res) as Record<string, unknown>;
            const mgrId = Number(u?.reportingToId ?? u?.reportingToUserId ?? initialReportToId ?? 0);
            let mgrName = String(u?.reportingToUserName ?? u?.reportingToName ?? "").trim();

            if (!mgrName && mgrId > 0) {
              try {
                const mgrRes = await apiRequest<{ data?: Record<string, unknown> }>(
                  `${API_ENDPOINTS.USERS_VIEW}/${mgrId}`
                );
                const m = (mgrRes?.data && typeof mgrRes.data === "object" ? mgrRes.data : mgrRes) as Record<
                  string,
                  unknown
                >;
                const full = [m?.firstName, m?.middleName, m?.lastName]
                  .map((x) => String(x ?? "").trim())
                  .filter(Boolean)
                  .join(" ");
                mgrName = full || String(m?.userName ?? m?.name ?? "").trim();
              } catch {
                // ignore manager lookup error
              }
            }

            if (!cancelled && (mgrId > 0 || mgrName)) {
              setFormData((prev) => ({
                ...prev,
                reportingToUserId: mgrId || prev.reportingToUserId,
                reportingToUserName: mgrName || prev.reportingToUserName,
              }));
            }
          })
          .catch(() => {
            // ignore user lookup error
          });
        return () => {
          cancelled = true;
        };
      }
      return;
    }
    if (selectedRow) {
      setFormData({
        ...selectedRow,
        leaveApplicationDate: normalizeDateISO(selectedRow.leaveApplicationDate),
        leaveFromDate: normalizeDateISO(selectedRow.leaveFromDate),
        leaveToDate: normalizeDateISO(selectedRow.leaveToDate),
        leaveReason: selectedRow.leaveReason ?? selectedRow.reason ?? "",
      });
    }
    setLoading(true);
    leaveApplicationGetById(recordIdToEdit, userId)
      .then((res) => {
        const pickRow = (r: Record<string, unknown>) => ({
          ...r,
          leaveApplicationDate: normalizeDateISO(r.leaveApplicationDate),
          leaveFromDate: normalizeDateISO(r.leaveFromDate),
          leaveToDate: normalizeDateISO(r.leaveToDate),
          leaveReason: r.leaveReason ?? r.reason ?? "",
        });
        if (Array.isArray(res) && res.length > 0 && typeof res[0] === "object" && res[0] !== null) {
          setFormData(pickRow(res[0] as Record<string, unknown>));
        } else if (res && typeof res === "object" && "data" in res) {
          const payload = (res as { data?: unknown }).data;
          if (payload && typeof payload === "object") {
            setFormData(pickRow(payload as Record<string, unknown>));
          }
        } else if (res && typeof res === "object") {
          setFormData(pickRow(res as Record<string, unknown>));
        }
      })
      .catch(() => {
        if (!selectedRow) onSaveError("Failed to load Leave Application details");
      })
      .finally(() => setLoading(false));
  }, [isOpen, recordIdToEdit, selectedRow, userId, onSaveError]);

  const handleFieldChange = (name: string, value: unknown) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (name === "ddmLeaveTypeId" && value) {
      const targetId = Number(value);
      const applyBalance = (list: Record<string, unknown>[]) => {
        const found = list.find(
          (item) => Number(item.ddmLeaveTypeId ?? item.categoryMasterId ?? item.keyId ?? item.id ?? 0) === targetId
        );
        if (!found) return;
        setFormData((prev) => ({
          ...prev,
          leaveBalance: Number(found.leaveBalance ?? 0),
        }));
      };
      if (leaveTypeCacheRef.current) {
        applyBalance(leaveTypeCacheRef.current);
      } else {
        void apiRequest<Record<string, unknown>[]>(API_ENDPOINTS.LEAVE_TYPE_GET, {
          method: "POST",
          body: { userId },
        }).then((res) => {
          if (Array.isArray(res)) {
            leaveTypeCacheRef.current = res;
            applyBalance(res);
          }
        });
      }
    }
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
    const fromDate = normalizeDateISO(formData.leaveFromDate);
    const toDate = normalizeDateISO(formData.leaveToDate);
    const isHalfDay = Boolean(formData.isHalfDayLeave);
    const leaveReason = String(formData.leaveReason ?? formData.reason ?? "").trim();

    if (toNum(formData.ddmLeaveTypeId) <= 0) {
      onSaveError("Please select Leave Type");
      return;
    }
    if (!leaveReason) {
      onSaveError("Reason is required.");
      return;
    }
    if (toDate < fromDate) {
      onSaveError("To Date must be greater than or equal to From Date.");
      return;
    }
    if (isHalfDay && fromDate !== toDate) {
      onSaveError("Half Day Leave is only allowed when From Date and To Date are the same.");
      return;
    }

    setSaving(true);
    try {
      const normalizedForm: Record<string, unknown> = {
        ...formData,
        leaveApplicationId: toNum(formData.leaveApplicationId),
        companyMasterId: toNum(formData.companyMasterId),
        branchMasterId: toNum(formData.branchMasterId),
        divisionMasterId: toNum(formData.divisionMasterId),
        categoryMasterId: toNum(formData.categoryMasterId),
        ddmLeaveTypeId: toNum(formData.ddmLeaveTypeId),
        reportingToUserId: toNum(formData.reportingToUserId),
        leaveApplicationDate: normalizeDateISO(formData.leaveApplicationDate),
        leaveFromDate: fromDate,
        leaveToDate: toDate,
        isHalfDayLeave: isHalfDay,
        leaveReason,
        sourceFormId: sourceFormId > 0 ? sourceFormId : 210,
      };
      const udfPayload = buildUdfSqlPayload(addSettings, normalizedForm);
      const submitBody = udfPayload.hasUdf ? { ...normalizedForm, ...udfPayload, userId } : { ...normalizedForm, userId };
      const raw = await leaveApplicationInsertUpdate(submitBody);
      const res = (raw && typeof raw === "object" ? raw : {}) as {
        code?: number;
        message?: string;
        success?: boolean;
        returnMessage?: string;
      };
      if (res.code === 200 || res.success === true) {
        onSaveSuccess(res.message || res.returnMessage || "Leave Application saved successfully");
      } else {
        onSaveError(res.message || res.returnMessage || "Failed to save Leave Application");
      }
    } catch {
      onSaveError("Failed to save Leave Application");
    } finally {
      setSaving(false);
    }
  };

  const title = isViewMode ? "View Leave Application" : recordIdToEdit ? "Edit Leave Application" : "Add Leave Application";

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
              form="add-leaveApplication-form"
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
        <form id="add-leaveApplication-form" onSubmit={handleSubmit} className="space-y-2">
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
