import { useEffect, useMemo, useState } from "react";
import { useMenu } from "../../../../menucontext";
import { useAuth } from "../../../../common/hooks/useAuth";
import { globalSearchApi } from "../services/GlobalSearchService";
import { getQuickNavigatorMenus, searchMenuItems } from "../utils/menuSearch";
import type { GlobalSearchResult, MenuSearchResult } from "../types/GlobalSearch.types";

export function useGlobalSearch(query: string) {
  const { menuItems } = useMenu();
  const { user } = useAuth();
  const userId = Number(
    (user as Record<string, unknown> | null)?.userID ??
      (user as Record<string, unknown> | null)?.userId ??
      0
  );

  const [records, setRecords] = useState<GlobalSearchResult[]>([]);
  const [loading, setLoading] = useState(false);

  const pages: MenuSearchResult[] = useMemo(
    () => searchMenuItems(menuItems, query),
    [menuItems, query]
  );

  const quickMenus: MenuSearchResult[] = useMemo(
    () => getQuickNavigatorMenus(menuItems, 6),
    [menuItems]
  );

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setRecords([]);
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);

    const timer = setTimeout(() => {
      void globalSearchApi(trimmed, userId, 5)
        .then((res) => {
          if (cancelled) return;
          const list = Array.isArray(res?.data) ? res.data : [];
          setRecords(list);
        })
        .catch(() => {
          if (!cancelled) setRecords([]);
        })
        .finally(() => {
          if (!cancelled) setLoading(false);
        });
    }, 300);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query, userId]);

  return { records, pages, quickMenus, loading };
}
