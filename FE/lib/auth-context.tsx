'use client';

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { apiFetch, ApiError, setAuthToken, getAuthToken, clearAuthToken, AUTH_EXPIRED_EVENT } from './api';

export interface AuthUser {
  id: string;
  fullName: string;
  email: string;
  phone?: string | null;
  avatarUrl?: string | null;
  dateOfBirth?: string | null;
  gender?: 'male' | 'female' | 'other' | null;
  address?: string | null;
  role: 'customer' | 'staff' | 'admin';
}

interface AuthResponse {
  accessToken: string;
  user: AuthUser;
}

interface AuthContextValue {
  user: AuthUser | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (fullName: string, email: string, password: string, phone?: string) => Promise<void>;
  logout: () => void;
  refreshMe: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const refreshMe = useCallback(async () => {
    const token = getAuthToken();
    if (!token) {
      setUser(null);
      setIsLoading(false);
      return;
    }
    try {
      // Kiểm tra phiên ngầm: không tự chuyển trang ở đây, để từng trang (admin, profile...) quyết định
      // vì trang công khai vẫn dùng được khi chưa đăng nhập.
      const me = await apiFetch<AuthUser>('/auth/me', { onUnauthorized: 'ignore' });
      setUser(me);
    } catch (err) {
      // 401/403: token không còn dùng được -> xóa. Lỗi mạng/5xx: giữ token (có thể chỉ là máy chủ đang
      // tạm gián đoạn), chỉ coi như chưa đăng nhập để không kẹt ở trạng thái "đang tải".
      if (err instanceof ApiError && (err.statusCode === 401 || err.statusCode === 403 || err.statusCode === 404)) {
        clearAuthToken();
      }
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshMe();
  }, [refreshMe]);

  // Một yêu cầu API bất kỳ bị 401 (phiên hết hạn/khóa tài khoản) -> bỏ trạng thái đã đăng nhập ngay.
  useEffect(() => {
    const handleExpired = () => setUser(null);
    window.addEventListener(AUTH_EXPIRED_EVENT, handleExpired);
    return () => window.removeEventListener(AUTH_EXPIRED_EVENT, handleExpired);
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const res = await apiFetch<AuthResponse>('/auth/login', {
      method: 'POST',
      body: { email, password },
      skipAuth: true,
    });
    setAuthToken(res.accessToken);
    setUser(res.user);
  }, []);

  const register = useCallback(async (fullName: string, email: string, password: string, phone?: string) => {
    const res = await apiFetch<AuthResponse>('/auth/register', {
      method: 'POST',
      body: { fullName, email, password, phone },
      skipAuth: true,
    });
    setAuthToken(res.accessToken);
    setUser(res.user);
  }, []);

  const logout = useCallback(() => {
    clearAuthToken();
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, isLoading, login, register, logout, refreshMe }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth phải được dùng bên trong AuthProvider');
  }
  return ctx;
}

export { ApiError };
