import type { WebMenuItem } from "../../../../api/services/menuService";

export const CONTROL_TYPES = [
  "TextBox",
  "Number",
  "TextArea",
  "Dropdown",
  "MultipleDropdown",
  "DatePicker",
  "Checkbox",
  "PhoneInput",
  "Label",
  "Button",
];

export const DATA_TYPES = ["nvarchar", "varchar", "int", "decimal", "bit", "datetime"];

export function flattenMenuForms(items: WebMenuItem[]): { formId: number; label: string }[] {
  const result: { formId: number; label: string }[] = [];
  for (const item of items) {
    if ((!item.children || item.children.length === 0) && item.formId > 0) {
      result.push({ formId: Number(item.formId), label: item.menuText });
    }
    if (item.children?.length) {
      result.push(...flattenMenuForms(item.children));
    }
  }
  return result;
}

export function getControlTypeBadgeClass(controlType: string): string {
  const ct = (controlType || "").toLowerCase();
  if (ct.includes("dropdown") || ct.includes("select")) {
    return "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800";
  }
  if (ct.includes("date")) {
    return "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800";
  }
  if (ct.includes("text") || ct.includes("number") || ct.includes("phone")) {
    return "bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/40 dark:text-sky-300 dark:border-sky-800";
  }
  if (ct === "tab") {
    return "bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950/40 dark:text-purple-300 dark:border-purple-800";
  }
  if (ct === "section") {
    return "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800";
  }
  return "bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700";
}

export function ToggleSwitch({
  checked,
  onChange,
  disabled = false,
  activeColor = "bg-[#004c9e]",
}: {
  checked: boolean;
  onChange: (val: boolean) => void;
  disabled?: boolean;
  activeColor?: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={Boolean(checked)}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${
        checked ? activeColor : "bg-slate-200 dark:bg-slate-700"
      } disabled:opacity-40`}
    >
      <span
        className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition-transform ${
          checked ? "translate-x-[18px]" : "translate-x-[3px]"
        }`}
      />
    </button>
  );
}
