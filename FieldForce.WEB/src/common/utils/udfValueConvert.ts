import { apiRequest } from "../../api/httpClient";
import type { ApiStatusResponse } from "../../api/services/authService";
import { API_ENDPOINTS } from "../config/api.config";
import type { ControlSettingItem } from "../../modules/settings/usecontrolsettings/types/ControlSetting.types";

export function convertUdfValueForSql(value: unknown, controlType: string, dataType?: string | null): string {
  if (value === null || value === undefined || value === "") {
    return "NULL";
  }

  const ct = (controlType || "").toLowerCase();
  const dt = (dataType || "").toLowerCase();

  if (ct === "checkbox" || ct === "boolean" || ct === "switch" || dt === "bit" || dt === "boolean") {
    return value === true || value === 1 || value === "1" || value === "true" ? "1" : "0";
  }

  if (ct === "number" || ct === "numeric" || ct === "decimal" || dt === "decimal" || dt === "int" || dt === "number") {
    const num = Number(value);
    return Number.isFinite(num) ? String(num) : "NULL";
  }

  if (ct === "date" || ct === "datepicker" || ct === "datetime" || ct === "datetimepicker" || dt === "date" || dt === "datetime") {
    const d = new Date(String(value));
    if (!Number.isNaN(d.getTime())) {
      return `'${d.toISOString().slice(0, 19).replace("T", " ")}'`;
    }
  }

  const escaped = String(value).replace(/'/g, "''");
  return `N'${escaped}'`;
}

export function buildUdfSqlPayload(
  settings: ControlSettingItem[],
  formData: Record<string, unknown>
): { udfColumns: string; udfValues: string; udfUpdateValues: string; hasUdf: boolean } {
  const udfFields = settings.filter(
    (s) =>
      (s.isUserDefinedField || s.fieldName.startsWith("UDF_")) &&
      !["section", "tab", "button"].includes((s.controlType || "").toLowerCase())
  );

  if (udfFields.length === 0) {
    return { udfColumns: "", udfValues: "", udfUpdateValues: "", hasUdf: false };
  }

  const cols: string[] = [];
  const vals: string[] = [];
  const updates: string[] = [];

  for (const field of udfFields) {
    const colName = `[${field.fieldName.replace(/[\[\]]/g, "")}]`;
    const sqlVal = convertUdfValueForSql(formData[field.fieldName], field.controlType, field.dataType);
    cols.push(colName);
    vals.push(sqlVal);
    updates.push(`${colName} = ${sqlVal}`);
  }

  return {
    udfColumns: cols.join(", "),
    udfValues: vals.join(", "),
    udfUpdateValues: updates.join(", "),
    hasUdf: true,
  };
}

export async function saveHeaderUdfValues(params: {
  tableName: string;
  keyColumnName: string;
  keyId: number;
  settings: ControlSettingItem[];
  formData: Record<string, unknown>;
  userId?: number;
}): Promise<void> {
  const { tableName, keyColumnName, keyId, settings, formData, userId = 1 } = params;
  if (!keyId || keyId <= 0 || settings.length === 0) return;

  const { udfColumns, udfValues, udfUpdateValues, hasUdf } = buildUdfSqlPayload(settings, formData);
  if (!hasUdf || !udfColumns) return;

  await apiRequest<ApiStatusResponse<unknown>>(API_ENDPOINTS.CONTROL_SETTING_UDF_SAVE, {
    method: "POST",
    body: {
      tableName,
      keyColumnName,
      keyId,
      udfColumns,
      udfValues,
      udfUpdateValues,
      userId,
    },
  });
}

export async function loadHeaderUdfValues(params: {
  tableName: string;
  keyColumnName: string;
  keyId: number;
  settings?: ControlSettingItem[];
}): Promise<Record<string, unknown>> {
  const { tableName, keyColumnName, keyId, settings = [] } = params;
  if (!keyId || keyId <= 0) return {};

  try {
    const res = await apiRequest<ApiStatusResponse<Record<string, unknown> | null>>(
      `${API_ENDPOINTS.CONTROL_SETTING_UDF_GET}?tableName=${encodeURIComponent(tableName)}&keyColumnName=${encodeURIComponent(keyColumnName)}&keyId=${encodeURIComponent(keyId)}`
    );
    const raw = res?.data;
    if (!raw || typeof raw !== "object") return {};

    const canonicalByLower = new Map<string, string>();
    for (const s of settings) {
      if (s.fieldName) canonicalByLower.set(s.fieldName.toLowerCase(), s.fieldName);
    }

    const mapped: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(raw)) {
      if (v === null || v === undefined) continue;
      const targetKey = canonicalByLower.get(k.toLowerCase()) ?? k;
      mapped[targetKey] = v;
    }
    return mapped;
  } catch {
    return {};
  }
}
