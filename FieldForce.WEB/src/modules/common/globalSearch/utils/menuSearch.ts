import type { WebMenuItem } from "../../../../api/services/menuService";
import { resolveMenuPath } from "../../../../common/utils/menuRouteMap";
import type { MenuSearchResult } from "../types/GlobalSearch.types";

function flattenMenus(
  items: WebMenuItem[],
  parentLabel = ""
): MenuSearchResult[] {
  const result: MenuSearchResult[] = [];
  for (const item of items) {
    const hasChildren = Array.isArray(item.children) && item.children.length > 0;
    if (!hasChildren) {
      result.push({
        formId: item.formId,
        title: item.menuText,
        category: parentLabel || "General",
        description: item.menuDescription,
        path: resolveMenuPath(item),
      });
    } else {
      result.push(...flattenMenus(item.children, item.menuText));
    }
  }
  return result;
}

export function searchMenuItems(
  menuItems: WebMenuItem[],
  query: string,
  limit = 15
): MenuSearchResult[] {
  const q = query.trim().toLowerCase();
  if (q.length < 2) return [];
  const flat = flattenMenus(menuItems);
  return flat
    .filter(
      (m) =>
        m.title.toLowerCase().includes(q) ||
        m.category.toLowerCase().includes(q) ||
        (m.description || "").toLowerCase().includes(q)
    )
    .slice(0, limit);
}

export function getQuickNavigatorMenus(
  menuItems: WebMenuItem[],
  limit = 6
): MenuSearchResult[] {
  return flattenMenus(menuItems).slice(0, limit);
}
