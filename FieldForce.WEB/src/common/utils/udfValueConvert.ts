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

  if (ct === "date" || ct === "datetime" || dt === "date" || dt === "datetime") {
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
