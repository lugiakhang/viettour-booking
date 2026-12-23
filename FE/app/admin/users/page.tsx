'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { apiFetch, ApiError } from '@/lib/api';
import { AdminUsersFilterBar } from '@/components/admin-users/AdminUsersFilterBar';
import { AdminUsersTable, type AdminUserItem } from '@/components/admin-users/AdminUsersTable';

interface UserApiResponse {
  id: string;
  fullName: string;
  email: string;
  phone: string | null;
  role: AdminUserItem['role'];
  isActive: boolean;
  createdAt: string;
}

const formatDate = (iso: string) => {
  const d = new Date(iso);
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  return `${dd}/${mm}/${d.getFullYear()}`;
};

const mapUsers = (res: UserApiResponse[]): AdminUserItem[] =>
  res.map((u) => ({
    id: u.id,
    fullName: u.fullName,
    email: u.email,
    phone: u.phone ?? '—',
    role: u.role,
    isActive: u.isActive,
    createdAt: formatDate(u.createdAt),
  }));

export default function AdminUsersPage() {
  const [users, setUsers] = useState<AdminUserItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [role, setRole] = useState('');
  // Tài khoản đang có yêu cầu khóa/mở khóa chưa xong. Dùng ref để chặn bấm đúp ngay lập tức
  // (state chỉ cập nhật sau lần render kế tiếp), còn state dùng để hiển thị nút đang xử lý.
  const pendingRef = useRef<Set<string>>(new Set());
  const [pendingIds, setPendingIds] = useState<string[]>([]);

  const loadUsers = async () => {
    setIsLoading(true);
    setError(null);
    try {
      setUsers(mapUsers(await apiFetch<UserApiResponse[]>('/users')));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Không tải được danh sách tài khoản');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    let cancelled = false;
    apiFetch<UserApiResponse[]>('/users')
      .then((res) => {
        if (!cancelled) setUsers(mapUsers(res));
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof ApiError ? err.message : 'Không tải được danh sách tài khoản');
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) => {
      if (q && !u.fullName.toLowerCase().includes(q) && !u.email.toLowerCase().includes(q)) return false;
      if (role && u.role !== role) return false;
      return true;
    });
  }, [users, search, role]);

  const handleToggleActive = async (id: string) => {
    if (pendingRef.current.has(id)) return;
    const target = users.find((u) => u.id === id);
    if (!target) return;
    pendingRef.current.add(id);
    setPendingIds(Array.from(pendingRef.current));
    setError(null);
    try {
      // Không đoán trước kết quả: gửi trạng thái đích rồi hiển thị đúng trạng thái BE trả về sau khi lưu.
      const saved = await apiFetch<UserApiResponse>(`/users/${id}`, {
        method: 'PATCH',
        body: { isActive: !target.isActive },
      });
      setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, isActive: saved.isActive } : u)));
    } catch (err) {
      const message = err instanceof ApiError ? err.message : 'Cập nhật trạng thái tài khoản thất bại';
      await loadUsers(); // đồng bộ lại danh sách theo dữ liệu thật rồi mới hiện lỗi (loadUsers xóa lỗi cũ)
      setError(message);
    } finally {
      pendingRef.current.delete(id);
      setPendingIds(Array.from(pendingRef.current));
    }
  };

  return (
    <div className="space-y-5">
      {error && (
        <div className="rounded-xl border border-[#FDEAEA] bg-[#FFF5F5] px-4 py-3 text-xs font-semibold text-[#D6372F]">
          {error}
        </div>
      )}
      <AdminUsersFilterBar search={search} role={role} onSearchChange={setSearch} onRoleChange={setRole} />
      {isLoading ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-[#777777]">
          Đang tải danh sách tài khoản...
        </div>
      ) : (
        <AdminUsersTable users={filtered} pendingIds={pendingIds} onToggleActive={handleToggleActive} />
      )}
    </div>
  );
}
