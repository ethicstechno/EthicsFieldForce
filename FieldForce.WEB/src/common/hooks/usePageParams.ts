import { useMemo, useCallback } from "react";
import { useLocation, useSearchParams } from "react-router-dom";
import { decrypt } from "../utils/crypto";

export function usePageParams(_defaultTitle = "", _defaultSubtitle = "") {
  const [searchParams] = useSearchParams();
  const location = useLocation();

  const setPageParams = useCallback((..._args: unknown[]) => {}, []);

  return useMemo(() => {
    const state = (location.state || {}) as Record<string, unknown>;
    const encF = searchParams.get("f");
    const encPn = searchParams.get("pn");
    const encPd = searchParams.get("pd");

    const decF = encF ? Number(decrypt(encF)) : 0;
    const decPn = encPn ? decrypt(encPn) : "";
    const decPd = encPd ? decrypt(encPd) : "";

    const formId = Number(decF || searchParams.get("formId") || state.formId || 101) || 101;
    const SourceFormId = formId;
    const title = String(decPn || searchParams.get("name") || searchParams.get("title") || state.title || _defaultTitle || "");
    const pageTitle = title || _defaultTitle || "Dashboard";
    const pageSubtitle = String(decPd || state.subtitle || _defaultSubtitle || "");
    const action = String(searchParams.get("action") ?? state.action ?? "");
    return { formId, SourceFormId, title, pageTitle, pageSubtitle, action, searchParams, setPageParams };
  }, [searchParams, location.state, _defaultTitle, _defaultSubtitle, setPageParams]);
}

export function useDynamicFormTitle(rawTitle: string): string {
  const { title: menuTitle } = usePageParams("");
  return useMemo(() => {
    const dynamicName = menuTitle.trim();
    if (!dynamicName) return rawTitle;
    const match = /^(Add|Edit|View)\s+(.+)$/i.exec(rawTitle.trim());
    if (!match) return rawTitle;
    const prefix = match[1].charAt(0).toUpperCase() + match[1].slice(1).toLowerCase();
    return `${prefix} ${dynamicName}`;
  }, [rawTitle, menuTitle]);
}

export default usePageParams;
