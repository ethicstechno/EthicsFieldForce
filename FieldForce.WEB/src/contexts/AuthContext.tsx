import { createContext, useContext, useState, useEffect, type ReactNode } from "react";
import { tokenStorage, sessionEvents } from "../api/httpClient";

export interface AuthUser {
  userId?: number;
  userMasterId?: number;
  userRoleId?: number;
  roleId?: number;
  clientId?: number;
  userName?: string;
  userEmailId?: string;
  roleName?: string;
  [key: string]: unknown;
}

interface AuthContextType {
  user: AuthUser | null;
  token: string | null;
  isAuthenticated: boolean;
  loginSuccess: (token: string, userData: AuthUser) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);
const USER_KEY = "ff_user_info";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() => tokenStorage.get());
  const [user, setUser] = useState<AuthUser | null>(() => {
    const raw = localStorage.getItem(USER_KEY);
    try {
      return raw ? (JSON.parse(raw) as AuthUser) : null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    const handleSessionExpired = () => {
      localStorage.removeItem(USER_KEY);
      setToken(null);
      setUser(null);
    };

    sessionEvents.addEventListener("session-expired", handleSessionExpired);
    return () => {
      sessionEvents.removeEventListener("session-expired", handleSessionExpired);
    };
  }, []);

  const loginSuccess = (newToken: string, userData: AuthUser) => {
    localStorage.setItem(USER_KEY, JSON.stringify(userData));
    tokenStorage.set(newToken);
    setToken(newToken);
    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem(USER_KEY);
    tokenStorage.remove();
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: Boolean(token || user),
        loginSuccess,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
