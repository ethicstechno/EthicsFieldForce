import { useState, useEffect, useCallback } from "react";
import { apiRequest } from "../../api/httpClient";

export interface SelectOption {
  label: string;
  value: string;
  isDefault?: boolean;
}

export type DropdownOption = SelectOption;

export function useDropdownOptions(...args: unknown[]) {
  const endpoint = typeof args[0] === "string" ? args[0] : undefined;
  const [options, setOptions] = useState<SelectOption[]>([]);
  const [optionsMap, setOptionsMap] = useState<Record<string, SelectOption[]>>({});
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    if (!endpoint) return;
    setLoading(true);
    try {
      const res = await apiRequest<any>(endpoint);
      const raw = Array.isArray(res) ? res : Array.isArray(res?.data) ? res.data : [];
      const mapped: SelectOption[] = raw.map((r: any) => ({
        label: String(r.label ?? r.displayName ?? r.text ?? r.name ?? r.value ?? ""),
        value: String(r.value ?? r.id ?? ""),
        isDefault: Boolean(r.isDefault),
      }));
      setOptions(mapped);
    } catch {
      setOptions([]);
    } finally {
      setLoading(false);
    }
  }, [endpoint]);

  const fetchSources = useCallback(async (..._args: unknown[]) => {
    setOptionsMap((prev) => prev);
    return {};
  }, []);

  const resolve = useCallback(
    (source: string, _opts?: unknown, _extra?: unknown): SelectOption[] => {
      return optionsMap[source] ?? options;
    },
    [optionsMap, options]
  );

  useEffect(() => {
    void load();
  }, [load]);

  return { options, optionsMap, fetchSources, resolve, loading, reload: load };
}

export default useDropdownOptions;
