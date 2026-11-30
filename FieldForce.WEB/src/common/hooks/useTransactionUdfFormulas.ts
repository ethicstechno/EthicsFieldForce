import { useEffect } from "react";
import type { ControlSettingItem } from "../../modules/settings/usecontrolsettings/types/ControlSetting.types";

function evaluateFormula(formula: string, formData: Record<string, unknown>): unknown {
  try {
    // Replace {fieldName} or bare fieldName tokens with numeric values from formData
    let expr = formula.replace(/\{([a-zA-Z0-9_]+)\}/g, (_, key) => {
      const n = Number(formData[key] ?? 0);
      return Number.isFinite(n) ? String(n) : "0";
    });

    expr = expr.replace(/\b([a-zA-Z_][a-zA-Z0-9_]*)\b/g, (token) => {
      if (["Math", "round", "floor", "ceil", "abs", "min", "max"].includes(token)) {
        return `Math.${token}`;
      }
      if (token in formData) {
        const n = Number(formData[token] ?? 0);
        return Number.isFinite(n) ? String(n) : "0";
      }
      return token;
    });

    const fn = new Function(`return (${expr});`);
    const result = fn();
    return typeof result === "number" && Number.isFinite(result)
      ? Number(result.toFixed(4))
      : result;
  } catch {
    return undefined;
  }
}

export function useTransactionUdfFormulas(
  settings: ControlSettingItem[],
  formData: Record<string, unknown>,
  setFormData: React.Dispatch<React.SetStateAction<Record<string, unknown>>>
) {
  useEffect(() => {
    const formulaFields = settings.filter((s) => s.formula && s.formula.trim() !== "");
    if (formulaFields.length === 0) return;

    const updates: Record<string, unknown> = {};
    let changed = false;

    for (const field of formulaFields) {
      const computed = evaluateFormula(field.formula!, formData);
      if (computed !== undefined && formData[field.fieldName] !== computed) {
        updates[field.fieldName] = computed;
        changed = true;
      }
    }

    if (changed) {
      setFormData((prev) => ({ ...prev, ...updates }));
    }
  }, [settings, formData, setFormData]);
}
