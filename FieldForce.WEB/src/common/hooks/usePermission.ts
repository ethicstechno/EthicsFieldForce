import { useMemo } from "react";
import { useMenu } from "../../menucontext";

export function usePermission(formId?: number, _extra?: unknown) {
  const { menuItems } = useMenu();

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
    return {
      canView: match ? match.allowView !== false : true,
      canAdd: match ? match.allowAdd !== false : true,
      canEdit: match ? match.allowEdit !== false : true,
      canDelete: match ? match.allowDelete !== false : true,
      canPrint: match ? match.allowPrint !== false : true,
      canExport: true,
      canHelp: false,
      canCustomizeLayout: true,
      allowView: match ? match.allowView !== false : true,
      allowAdd: match ? match.allowAdd !== false : true,
      allowEdit: match ? match.allowEdit !== false : true,
      allowDelete: match ? match.allowDelete !== false : true,
      allowPrint: match ? match.allowPrint !== false : true,
    };
  }, [menuItems, formId]);
}

export default usePermission;
