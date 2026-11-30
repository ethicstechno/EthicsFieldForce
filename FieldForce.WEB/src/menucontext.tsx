import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from "react";
import { menuService, type WebMenuItem } from "./api/services/menuService";
import { buildFallbackMenus } from "./common/utils/menuRouteMap";
import { useAuth } from "./common/hooks/useAuth";

interface MenuContextType {
  menuItems: WebMenuItem[];
  loading: boolean;
  refreshMenus: () => Promise<void>;
}

const MenuContext = createContext<MenuContextType | undefined>(undefined);
const MENU_CACHE_KEY = "ff_menu";

export function MenuProvider({ children }: { children: ReactNode }) {
  const { user, isAuthenticated } = useAuth();
  const [menuItems, setMenuItems] = useState<WebMenuItem[]>(() => {
    try {
      const cached = sessionStorage.getItem(MENU_CACHE_KEY);
      if (cached) {
        const parsed = JSON.parse(cached) as WebMenuItem[];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore cache errors
    }
    return buildFallbackMenus();
  });
  const [loading, setLoading] = useState(false);

  const refreshMenus = useCallback(async () => {
    const roleId = Number((user as Record<string, unknown> | null)?.roleId ?? 0);
    if (!isAuthenticated || !roleId) {
      setMenuItems(buildFallbackMenus());
      return;
    }

    setLoading(true);
    try {
      const res = await menuService.getWebMenus(roleId, 0);
      if (res.code === 200 && Array.isArray(res.data) && res.data.length > 0) {
        const root = res.data;
        const normalized =
          root.length === 1 && (root[0].children?.length ?? 0) > 0
            ? root[0].children
            : root;
        setMenuItems(normalized);
        sessionStorage.setItem(MENU_CACHE_KEY, JSON.stringify(normalized));
      }
    } catch {
      // Keep fallback or cached menus
    } finally {
      setLoading(false);
    }
  }, [user, isAuthenticated]);

  useEffect(() => {
    void refreshMenus();
  }, [refreshMenus]);

  return (
    <MenuContext.Provider value={{ menuItems, loading, refreshMenus }}>
      {children}
    </MenuContext.Provider>
  );
}

export function useMenu() {
  const ctx = useContext(MenuContext);
  if (!ctx) throw new Error("useMenu must be used inside MenuProvider");
  return ctx;
}
