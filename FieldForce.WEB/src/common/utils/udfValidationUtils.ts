import type { ControlSettingItem } from "../../modules/settings/usecontrolsettings/types/ControlSetting.types";

export interface ValidationResult {
  isValid: boolean;
  errors: Record<string, string>;
  firstError?: string;
}

function getCaseInsensitiveValue(formData: Record<string, unknown>, fieldName: string): unknown {
  if (fieldName in formData) return formData[fieldName];
  const lower = fieldName.toLowerCase();
  const matchedKey = Object.keys(formData).find((k) => k.toLowerCase() === lower);
  return matchedKey !== undefined ? formData[matchedKey] : undefined;
}

export function evaluateMandatoryCondition(
  condition: string | null | undefined,
  formData: Record<string, unknown>
): boolean {
  if (!condition || !condition.trim()) return false;
  try {
    // Supports simple expressions like "isActive == true" or "amount > 0"
    const expr = condition.replace(/\b([a-zA-Z_][a-zA-Z0-9_]*)\b/g, (token) => {
      if (["true", "false", "null", "undefined", "AND", "OR", "and", "or"].includes(token)) {
        if (token.toLowerCase() === "and") return "&&";
        if (token.toLowerCase() === "or") return "||";
        return token;
      }
      if (token in formData) {
        return JSON.stringify(formData[token]);
      }
      return token;
    });
    const fn = new Function(`return Boolean(${expr});`);
    return Boolean(fn());
  } catch {
    return false;
  }
}

export function validateUdfForm(
  formData: Record<string, unknown>,
  settings: ControlSettingItem[]
): ValidationResult {
  const errors: Record<string, string> = {};

  for (const field of settings) {
    if (!field.isVisible) continue;
    const ct = (field.controlType || "").toLowerCase();
    if (["section", "tab", "button"].includes(ct)) continue;

    const isConditionallyMandatory = evaluateMandatoryCondition(field.mandatoryCondition, formData);
    const val = getCaseInsensitiveValue(formData, field.fieldName);
    const isEmpty =
      val === undefined ||
      val === null ||
      (typeof val === "string" && val.trim() === "") ||
      (Array.isArray(val) && val.length === 0);

    if ((field.isMandatory || isConditionallyMandatory) && isEmpty) {
      errors[field.fieldName] =
        field.mandatoryMessage?.trim() || `${field.fieldCaption || field.fieldName} is required.`;
      continue;
    }

    const maxLen = field.maxLength ? Number(field.maxLength) : 0;
    if (maxLen > 0 && !isEmpty && !Array.isArray(val) && typeof val !== "boolean") {
      if (String(val).length > maxLen) {
        errors[field.fieldName] = `${field.fieldCaption || field.fieldName} cannot exceed ${maxLen} characters.`;
      }
    }
  }

  const keys = Object.keys(errors);
  return {
    isValid: keys.length === 0,
    errors,
    firstError: keys.length > 0 ? errors[keys[0]] : undefined,
  };
}
