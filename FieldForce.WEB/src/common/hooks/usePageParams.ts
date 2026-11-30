import { useMemo, useCallback } from "react";
import { useLocation, useSearchParams } from "react-router-dom";

export function usePageParams(_defaultTitle = "", _defaultSubtitle = "") {
  const [searchParams] = useSearchParams();
  const location = useLocation();

  const setPageParams = useCallback((..._args: unknown[]) => {}, []);

  return useMemo(() => {
    const state = (location.state || {}) as Record<string, unknown>;
    const formId = Number(searchParams.get("formId") ?? state.formId ?? 101) || 101;
    const SourceFormId = formId;
    const title = String(searchParams.get("name") ?? searchParams.get("title") ?? state.title ?? _defaultTitle ?? "");
    const pageTitle = title || _defaultTitle || "Dashboard";
    const pageSubtitle = String(state.subtitle ?? _defaultSubtitle ?? "");
    const action = String(searchParams.get("action") ?? state.action ?? "");
    return { formId, SourceFormId, title, pageTitle, pageSubtitle, action, searchParams, setPageParams };
  }, [searchParams, location.state, _defaultTitle, _defaultSubtitle, setPageParams]);
}

export default usePageParams;
