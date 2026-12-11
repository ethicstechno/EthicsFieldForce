import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from "react";
import { menuService, type WebMenuItem } from "./api/services/menuService";
import { buildFallbackMenus } from "./common/utils/menuRouteMap";
import { useAuth } from "./common/hooks/useAuth";

interface MenuContextType {
  menuItems: WebMenuItem[];
  loading: boolean;
  menusLoaded: boolean;
  refreshMenus: () => Promise<void>;
}

const MenuContext = createContext<MenuContextType | undefined>(undefined);
const MENU_CACHE_KEY_PREFIX = "ff_menu_v3_";

export function MenuProvider({ children }: { children: ReactNode }) {
  const { user, isAuthenticated } = useAuth();
  const roleId = Number((user as Record<string, unknown> | null)?.roleId ?? 0);
  const [menuItems, setMenuItems] = useState<WebMenuItem[]>(() => {
    if (!isAuthenticated || !roleId) return [];
    try {
      const cached = sessionStorage.getItem(`${MENU_CACHE_KEY_PREFIX}${roleId}`);
      if (cached) {
        const parsed = JSON.parse(cached) as WebMenuItem[];
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore cache errors
    }
    return [];
  });
  const [loading, setLoading] = useState(false);
  const [menusLoaded, setMenusLoaded] = useState(false);

  const refreshMenus = useCallback(async () => {
    if (!isAuthenticated || !roleId) {
      setMenuItems([]);
      setMenusLoaded(true);
      return;
    }

    setLoading(true);
    try {
      const res = await menuService.getWebMenus(roleId, 0);
      if (res.code === 200 && Array.isArray(res.data)) {
        const root = res.data;
        const normalized =
          root.length === 1 && (root[0].children?.length ?? 0) > 0
            ? root[0].children
            : root;
        setMenuItems(normalized);
        sessionStorage.setItem(`${MENU_CACHE_KEY_PREFIX}${roleId}`, JSON.stringify(normalized));
      } else if (menuItems.length === 0) {
        setMenuItems(buildFallbackMenus());
      }
    } catch {
      if (menuItems.length === 0) {
        setMenuItems(buildFallbackMenus());
      }
    } finally {
      setLoading(false);
      setMenusLoaded(true);
    }
  }, [roleId, isAuthenticated]);

  useEffect(() => {
    setMenusLoaded(false);
    void refreshMenus();
  }, [refreshMenus]);

  return (
    <MenuContext.Provider value={{ menuItems, loading, menusLoaded, refreshMenus }}>
      {children}
    </MenuContext.Provider>
  );
}

export function useMenu() {
  const ctx = useContext(MenuContext);
  if (!ctx) throw new Error("useMenu must be used inside MenuProvider");
  return ctx;
}
