import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { AppUser } from "@/types";
import { authService, subscribeDb } from "@/services";

interface AuthContextValue {
  user: AppUser | null;
  loading: boolean;
  isSuperadmin: boolean;
  signIn: (username: string, password: string) => Promise<AppUser>;
  signOut: () => Promise<void>;
  refresh: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setUser(await authService.getCurrentUser());
  }, []);

  useEffect(() => {
    refresh().finally(() => setLoading(false));
    // perubahan data user (mis. kelas diubah superadmin) langsung terlihat
    return subscribeDb(() => void refresh());
  }, [refresh]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      isSuperadmin: user?.role === "superadmin",
      signIn: async (u, p) => {
        const res = await authService.signIn(u, p);
        setUser(res);
        return res;
      },
      signOut: async () => {
        await authService.signOut();
        setUser(null);
      },
      refresh,
    }),
    [user, loading, refresh],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth harus dipakai di dalam <AuthProvider>");
  return ctx;
}
