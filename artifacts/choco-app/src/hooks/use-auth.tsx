import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from "react";

interface UserProfile {
  id: number;
  email: string;
  nickname: string;
  ageGroup: string;
  gender: string;
  chocoFrequency: string | null;
  chocoScenes: string[];
  flavorPreferences: string[];
  avgPurchasePrice: string | null;
  favoriteBrands: string | null;
  isAdmin: boolean;
  createdAt: string;
  updatedAt: string;
}

interface AuthContextType {
  user: UserProfile | null;
  isLoading: boolean;
  login: (email: string, password: string, rememberMe: boolean) => Promise<{ error?: string }>;
  register: (data: RegisterData) => Promise<{ error?: string; user?: UserProfile }>;
  logout: () => Promise<void>;
  updateProfile: (data: Record<string, any>) => Promise<{ error?: string }>;
  refreshUser: () => Promise<void>;
}

interface RegisterData {
  email: string;
  password: string;
  nickname: string;
  ageGroup: string;
  gender: string;
  chocoFrequency?: string;
  chocoScenes?: string[];
  flavorPreferences?: string[];
  avgPurchasePrice?: string;
  favoriteBrands?: string;
}

const AuthContext = createContext<AuthContextType | null>(null);

const API_BASE = import.meta.env.BASE_URL.replace(/\/$/, "") + "/api";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE}/auth/me`, { credentials: "include" });
      if (res.ok) {
        setUser(await res.json());
      } else {
        setUser(null);
      }
    } catch {
      setUser(null);
    }
  }, []);

  useEffect(() => {
    refreshUser().finally(() => setIsLoading(false));
  }, [refreshUser]);

  const login = useCallback(async (email: string, password: string, rememberMe: boolean) => {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ email, password, rememberMe }),
    });
    if (!res.ok) {
      const data = await res.json();
      return { error: data.error || "ログインに失敗しました" };
    }
    const userData = await res.json();
    setUser(userData);
    return {};
  }, []);

  const register = useCallback(async (data: RegisterData) => {
    const res = await fetch(`${API_BASE}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      const err = await res.json();
      return { error: err.error || "登録に失敗しました" };
    }
    const userData = await res.json();
    setUser(userData);
    return { user: userData };
  }, []);

  const logout = useCallback(async () => {
    await fetch(`${API_BASE}/auth/logout`, { method: "POST", credentials: "include" });
    setUser(null);
  }, []);

  const updateProfile = useCallback(async (data: Record<string, any>) => {
    const res = await fetch(`${API_BASE}/auth/profile`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      const err = await res.json();
      return { error: err.error || "更新に失敗しました" };
    }
    const userData = await res.json();
    setUser(userData);
    return {};
  }, []);

  return (
    <AuthContext.Provider value={{ user, isLoading, login, register, logout, updateProfile, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
