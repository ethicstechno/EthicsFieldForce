import { useState, useEffect, useMemo, useRef, type FormEvent } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSave, faSpinner } from "@fortawesome/free-solid-svg-icons";
import OffCanvas from "../../../../common/components/OffCanvas";
import DynamicFormLayout from "../../../../common/components/forms/DynamicFormLayout";
import { validateUdfForm } from "../../../../common/utils/udfValidationUtils";
import { buildUdfSqlPayload, loadHeaderUdfValues, saveHeaderUdfValues } from "../../../../common/utils/udfValueConvert";
import { useTransactionUdfFormulas } from "../../../../common/hooks/useTransactionUdfFormulas";
import { useAuth } from "../../../../common/hooks/useAuth";
import { apiRequest } from "../../../../api/httpClient";
import type { ControlSettingItem } from "../../../../modules/settings/usecontrolsettings/types/ControlSetting.types";
import { usersGetById, usersInsertUpdate } from "../services/UsersService";

import { API_ENDPOINTS } from "../../../../common/config/api.config";
interface AddUsersProps {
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

type OptionItem = { value: string | number; label: string };

const DEFAULT_FORM: Record<string, unknown> = {
  userId: 0,
  roleId: "",
  firstName: "",
  middleName: "",
  lastName: "",
  personalEmailId: "",
  personalMobileNo: "",
  companyEmailId: "",
  companyMobileNo: "",
  photo: "",
  address: "",
  pinCode: "",
  countryId: "",
  stateId: "",
  cityId: "",
  zoneId: "",
  hqCityId: "",
  hqLatitude: "",
  hqLongitude: "",
  erpEmployeeId: "",
  departmentId: "",
  designationId: "",
  reportingToId: "",
  userCategoryGradeId: "",
  expenseAuthorizeBy: "",
  expenseAuthorizeDesignationId: "",
  password: "",
  imeiNumber: "",
  webAppUIType: "1",
  enableWebLogin: true,
  isActive: true,
};

function unwrapList(res: unknown): Record<string, unknown>[] {
  if (Array.isArray(res)) return res as Record<string, unknown>[];
  if (res && typeof res === "object" && "data" in res && Array.isArray((res as { data?: unknown }).data)) {
    return (res as { data: Record<string, unknown>[] }).data;
  }
  return [];
}

export default function AddUsers({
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
  sourceFormId = 11,
}: AddUsersProps) {
  const { user } = useAuth();
  const loggedUserId = Number((user as Record<string, unknown> | null)?.userID ?? (user as Record<string, unknown> | null)?.userId ?? 0);
  const [formData, setFormData] = useState<Record<string, unknown>>(DEFAULT_FORM);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [stateOptions, setStateOptions] = useState<OptionItem[]>([]);
  const [cityOptions, setCityOptions] = useState<OptionItem[]>([]);

  useTransactionUdfFormulas(addSettings, formData, setFormData);

  const selectedRowRef = useRef(selectedRow);
  selectedRowRef.current = selectedRow;
  const onSaveErrorRef = useRef(onSaveError);
  onSaveErrorRef.current = onSaveError;

  // Cascading States when Country changes
  const selectedCountryId = Number(formData.countryId || 0);
  useEffect(() => {
    if (!isOpen) return;
    let cancelled = false;
    void apiRequest<unknown>(API_ENDPOINTS.LOOKUP_STATE_LIST, {
      method: "POST",
      body: { countryId: selectedCountryId },
    })
      .then((res) => {
        if (cancelled) return;
        setStateOptions(
          unwrapList(res).map((r) => ({
            value: Number(r.stateId ?? r.stateID ?? 0),
            label: String(r.stateName ?? ""),
          }))
        );
      })
      .catch(() => {
        if (!cancelled) setStateOptions([]);
      });
    return () => {
      cancelled = true;
    };
  }, [isOpen, selectedCountryId]);

  // Cascading Cities when State changes
  const selectedStateId = Number(formData.stateId || 0);
  useEffect(() => {
    if (!isOpen) return;
    let cancelled = false;
    void apiRequest<unknown>(API_ENDPOINTS.LOOKUP_CITY_LIST, {
      method: "POST",
      body: { stateId: selectedStateId },
    })
      .then((res) => {
        if (cancelled) return;
        setCityOptions(
          unwrapList(res).map((r) => ({
            value: Number(r.cityId ?? r.cityID ?? 0),
            label: String(r.cityName ?? ""),
          }))
        );
      })
      .catch(() => {
        if (!cancelled) setCityOptions([]);
      });
    return () => {
      cancelled = true;
    };
  }, [isOpen, selectedStateId]);

  // Load user record on Edit / View
  useEffect(() => {
    if (!isOpen) return;
    if (!recordIdToEdit) {
      setFormData({ ...DEFAULT_FORM });
      return;
    }
    const baseRow = selectedRowRef.current;
    if (baseRow) {
      setFormData({ ...DEFAULT_FORM, ...baseRow });
    }
    let cancelled = false;
    setLoading(true);
    Promise.all([
      usersGetById(recordIdToEdit),
      loadHeaderUdfValues({
        tableName: "UserMaster",
        keyColumnName: "UserMasterId",
        keyId: recordIdToEdit,
        settings: addSettings,
      }),
    ])
      .then(([res, udfValues]) => {
        if (cancelled) return;
        let raw: Record<string, unknown> | null = null;
        if (Array.isArray(res) && res.length > 0 && typeof res[0] === "object" && res[0] !== null) {
          raw = res[0] as Record<string, unknown>;
        } else if (res && typeof res === "object" && "data" in res) {
          const payload = (res as { data?: unknown }).data;
          if (Array.isArray(payload) && payload.length > 0) {
            raw = payload[0] as Record<string, unknown>;
          } else if (payload && typeof payload === "object") {
            raw = payload as Record<string, unknown>;
          }
        } else if (res && typeof res === "object") {
          raw = res as Record<string, unknown>;
        }

        if (raw) {
          const merged: Record<string, unknown> = { ...DEFAULT_FORM, ...(baseRow ?? {}) };
          for (const [k, v] of Object.entries(raw)) {
            if (v !== null && v !== undefined && v !== "") merged[k] = v;
          }
          setFormData({
            ...merged,
            ...udfValues,
            userId: Number(merged.userId || recordIdToEdit),
            enableWebLogin: merged.enableWebLogin !== false && merged.enableWebLogin !== 0,
            isActive: merged.isActive !== false && merged.isActive !== 0,
          });
        }
      })
      .catch(() => {
        if (!cancelled && !baseRow) onSaveErrorRef.current("Failed to load Users details");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [isOpen, recordIdToEdit, addSettings]);

  const handleFieldChange = (name: string, value: unknown) => {
    if (name === "photo" && typeof value === "string" && value.startsWith("data:")) {
      const base64 = value.split(",")[1] || "";
      const approxBytes = Math.ceil((base64.length * 3) / 4);
      if (approxBytes > 102400) {
        onSaveError("Photo size must be 100 KB or less.");
        return;
      }
    }
    setFormData((prev) => {
      const next = { ...prev, [name]: value };
      if (name === "countryId") {
        next.stateId = "";
        next.cityId = "";
      } else if (name === "stateId") {
        next.cityId = "";
      }
      return next;
    });
  };

  const effectiveSettings = useMemo(
    () =>
      addSettings.map((s) =>
        s.fieldName === "password" && recordIdToEdit ? { ...s, isMandatory: false } : s
      ),
    [addSettings, recordIdToEdit]
  );

  const optionsOverrides = useMemo(
    () => ({
      stateId: stateOptions,
      cityId: cityOptions,
    }),
    [stateOptions, cityOptions]
  );

  const requiredOverrides = useMemo(
    () => ({
      password: !recordIdToEdit,
    }),
    [recordIdToEdit]
  );

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (isViewMode) return;
    if (effectiveSettings.length > 0) {
      const check = validateUdfForm(formData, effectiveSettings);
      if (!check.isValid) {
        onSaveError(check.firstError || "Please fill required fields");
        return;
      }
    }
    setSaving(true);
    try {
      const udfPayload = buildUdfSqlPayload(effectiveSettings, formData);
      const toNum = (v: unknown) => {
        const n = Number(v ?? 0);
        return Number.isNaN(n) ? 0 : n;
      };
      const fullName = [formData.firstName, formData.middleName, formData.lastName]
        .map((v) => String(v ?? "").trim())
        .filter(Boolean)
        .join(" ");

      const normalizedPayload = {
        ...formData,
        userId: Number(formData.userId ?? recordIdToEdit ?? loggedUserId),
        userName: fullName || String(formData.userName ?? ""),
        roleId: toNum(formData.roleId),
        countryId: toNum(formData.countryId),
        stateId: toNum(formData.stateId),
        cityId: toNum(formData.cityId),
        zoneId: toNum(formData.zoneId),
        hqCityId: toNum(formData.hqCityId),
        departmentId: toNum(formData.departmentId),
        designationId: toNum(formData.designationId),
        reportingToId: toNum(formData.reportingToId),
        userCategoryGradeId: toNum(formData.userCategoryGradeId),
        expenseAuthorizeBy: toNum(formData.expenseAuthorizeBy),
        expenseAuthorizeDesignationId: toNum(formData.expenseAuthorizeDesignationId),
        hqLatitude: toNum(formData.hqLatitude),
        hqLongitude: toNum(formData.hqLongitude),
        webAppUIType: toNum(formData.webAppUIType || 1),
        enableWebLogin: Boolean(formData.enableWebLogin),
        isActive: Boolean(formData.isActive),
        sourceFormId,
      };
      const submitBody = udfPayload.hasUdf ? { ...normalizedPayload, ...udfPayload } : normalizedPayload;
      const raw = await usersInsertUpdate(submitBody);
      const res = (raw && typeof raw === "object" ? raw : {}) as {
        code?: number;
        message?: string;
        success?: boolean;
        returnMessage?: string;
        data?: unknown;
      };
      if (res.code === 200 || res.success === true) {
        const savedId = Number(
          (res.data && typeof res.data === "object"
            ? (res.data as Record<string, unknown>).userId ??
            (res.data as Record<string, unknown>).userID
            : res.data) ??
          recordIdToEdit ??
          formData.userId ??
          0
        );
        if (savedId > 0) {
          await saveHeaderUdfValues({
            tableName: "UserMaster",
            keyColumnName: "UserMasterId",
            keyId: savedId,
            settings: effectiveSettings,
            formData,
            userId: loggedUserId || 1,
          });
        }
        onSaveSuccess(res.message || res.returnMessage || "Users saved successfully");
      } else {
        onSaveError(res.message || res.returnMessage || "Failed to save Users");
      }
    } catch (err) {
      const msg =
        err && typeof err === "object" && "message" in err && typeof (err as { message?: unknown }).message === "string"
          ? (err as { message: string }).message
          : "Failed to save Users";
      onSaveError(msg || "Failed to save Users");
    } finally {
      setSaving(false);
    }
  };

  const title = isViewMode ? "View Users" : recordIdToEdit ? "Edit Users" : "Add Users";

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
          {!isViewMode && (
            <button
              type="submit"
              form="add-users-form"
              disabled={saving || loading}
              className="px-4 py-1.5 rounded-lg bg-primary hover:bg-primary-hover text-white text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-60"
            >
              <FontAwesomeIcon icon={saving ? faSpinner : faSave} spin={saving} />
              <span>{saving ? "Saving..." : recordIdToEdit ? "Update" : "Save"}</span>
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
        <form id="add-users-form" onSubmit={handleSubmit} className="space-y-2">
          {effectiveSettings.length > 0 ? (
            <DynamicFormLayout
              settings={effectiveSettings}
              formData={formData}
              isViewMode={isViewMode}
              onChange={handleFieldChange}
              optionsOverrides={optionsOverrides}
              requiredOverrides={requiredOverrides}
            />
          ) : (
            <div className="py-8 text-center text-xs text-secondary-sub">
              No Control Settings configured for Users (FormId = 11). Run UsersControlSettingSeed.sql to configure form fields.
            </div>
          )}
        </form>
      )}
    </OffCanvas>
  );
}
