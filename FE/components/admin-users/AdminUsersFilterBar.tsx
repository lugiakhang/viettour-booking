'use client';

interface AdminUsersFilterBarProps {
  search: string;
  role: string;
  onSearchChange: (value: string) => void;
  onRoleChange: (value: string) => void;
}

export function AdminUsersFilterBar({ search, role, onSearchChange, onRoleChange }: AdminUsersFilterBarProps) {
  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center">
      <div className="relative flex-1">
        <svg
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#777777]"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
        <input
          type="text"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Tìm theo tên, email..."
          className="w-full rounded-xl border border-slate-200 py-2.5 pl-9 pr-3 text-xs text-[#333333] outline-none focus:border-[#1A73C7]"
        />
      </div>

      <select
        value={role}
        onChange={(e) => onRoleChange(e.target.value)}
        className="rounded-xl border border-slate-200 px-3 py-2.5 text-xs font-semibold text-[#333333] outline-none focus:border-[#1A73C7]"
      >
        <option value="">Tất cả vai trò</option>
        <option value="customer">Khách hàng</option>
        <option value="staff">Nhân viên</option>
        <option value="admin">Quản trị viên</option>
      </select>
    </div>
  );
}
