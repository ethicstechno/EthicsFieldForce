import { useMemo } from "react";
import { useMenu } from "../../menucontext";

export function usePermission(formId?: number, _extra?: unknown) {
  const { menuItems, menusLoaded } = useMenu();

  return useMemo(() => {
    const findItem = (items: any[]): any => {
      for (const item of items || []) {
        if (formId && Number(item.formId) === Number(formId)) return item;
        if (item.children?.length) {
          const found = findItem(item.children);
          if (found) return found;
        }
      }
      return null;
    };

    const match = findItem(menuItems);
    const fallback = !menusLoaded;
    return {
      canView: match ? match.allowView !== false : fallback,
      canAdd: match ? match.allowAdd !== false : fallback,
      canEdit: match ? match.allowEdit !== false : fallback,
      canDelete: match ? match.allowDelete !== false : fallback,
      canPrint: match ? match.allowPrint !== false : fallback,
      canExport: true,
      canHelp: false,
      canCustomizeLayout: true,
      allowView: match ? match.allowView !== false : fallback,
      allowAdd: match ? match.allowAdd !== false : fallback,
      allowEdit: match ? match.allowEdit !== false : fallback,
      allowDelete: match ? match.allowDelete !== false : fallback,
      allowPrint: match ? match.allowPrint !== false : fallback,
    };
  }, [menuItems, menusLoaded, formId]);
}

export default usePermission;
