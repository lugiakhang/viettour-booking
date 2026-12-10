'use client';

import { useEffect, useMemo, useState } from 'react';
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

const formatDate = (iso: string) => new Date(iso).toLocaleDateString('vi-VN');

export default function AdminUsersPage() {
  const [users, setUsers] = useState<AdminUserItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [role, setRole] = useState('');

  const loadUsers = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await apiFetch<UserApiResponse[]>('/users');
      setUsers(
        res.map((u) => ({
          id: u.id,
          fullName: u.fullName,
          email: u.email,
          phone: u.phone ?? '—',
          role: u.role,
          isActive: u.isActive,
          createdAt: formatDate(u.createdAt),
        })),
      );
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Không tải được danh sách tài khoản');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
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
    const target = users.find((u) => u.id === id);
    if (!target) return;
    const nextActive = !target.isActive;
    setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, isActive: nextActive } : u)));
    try {
      await apiFetch(`/users/${id}`, { method: 'PATCH', body: { isActive: nextActive } });
    } catch (err) {
      setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, isActive: !nextActive } : u)));
      alert(err instanceof ApiError ? err.message : 'Cập nhật trạng thái tài khoản thất bại');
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
        <AdminUsersTable users={filtered} onToggleActive={handleToggleActive} />
      )}
    </div>
  );
}
