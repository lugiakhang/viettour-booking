'use client';

export interface AdminUserItem {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  role: 'customer' | 'staff' | 'admin';
  isActive: boolean;
  createdAt: string;
}

interface AdminUsersTableProps {
  users: AdminUserItem[];
  /** Id các tài khoản đang chờ BE phản hồi: khóa nút để không gửi hai yêu cầu chạy đua. */
  pendingIds?: string[];
  onToggleActive: (id: string) => void;
}

const ROLE_LABEL: Record<AdminUserItem['role'], string> = {
  customer: 'Khách hàng',
  staff: 'Nhân viên',
  admin: 'Quản trị viên',
};

const ROLE_STYLE: Record<AdminUserItem['role'], string> = {
  customer: 'bg-[#EAF4FF] text-[#1A73C7]',
  staff: 'bg-[#FFF3E0] text-[#F6A609]',
  admin: 'bg-[#15355E] text-white',
};

export function AdminUsersTable({ users, pendingIds = [], onToggleActive }: AdminUsersTableProps) {
  if (users.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-[#777777]">
        Không có tài khoản nào khớp điều kiện lọc.
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] text-left text-xs">
          <thead className="bg-[#F8FAFC] text-[11px] uppercase tracking-wide text-[#777777]">
            <tr>
              <th className="px-5 py-3 font-bold">Họ tên</th>
              <th className="px-5 py-3 font-bold">Email</th>
              <th className="px-5 py-3 font-bold">Điện thoại</th>
              <th className="px-5 py-3 font-bold">Vai trò</th>
              <th className="px-5 py-3 font-bold">Ngày tạo</th>
              <th className="px-5 py-3 font-bold">Trạng thái</th>
              <th className="px-5 py-3 font-bold">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {users.map((user) => (
              <tr key={user.id} className="hover:bg-[#F8FBFF]">
                <td className="px-5 py-3 font-bold text-[#15355E]">{user.fullName}</td>
                <td className="px-5 py-3 text-[#333333]">{user.email}</td>
                <td className="px-5 py-3 text-[#555555]">{user.phone}</td>
                <td className="px-5 py-3">
                  <span className={`whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-bold ${ROLE_STYLE[user.role]}`}>
                    {ROLE_LABEL[user.role]}
                  </span>
                </td>
                <td className="px-5 py-3 text-[#777777]">{user.createdAt}</td>
                <td className="px-5 py-3">
                  <span
                    className={`whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-bold ${
                      user.isActive ? 'bg-[#E8F7EC] text-[#2E9E52]' : 'bg-[#FDEAEA] text-[#D6372F]'
                    }`}
                  >
                    {user.isActive ? 'Đang hoạt động' : 'Đã khóa'}
                  </span>
                </td>
                <td className="px-5 py-3">
                  {user.role === 'admin' ? (
                    <span className="text-[11px] text-[#777777]">—</span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onToggleActive(user.id)}
                      disabled={pendingIds.includes(user.id)}
                      aria-busy={pendingIds.includes(user.id)}
                      className={`flex items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 py-1.5 text-[11px] font-bold disabled:cursor-not-allowed disabled:opacity-60 ${
                        user.isActive
                          ? 'bg-[#FDEAEA] text-[#D6372F] hover:bg-[#f8d5d3]'
                          : 'bg-[#E8F7EC] text-[#2E9E52] hover:bg-[#d6f0dd]'
                      }`}
                    >
                      <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="currentColor">
                        {user.isActive ? (
                          <path d="M12 2a5 5 0 0 0-5 5v3H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8a2 2 0 0 0-2-2h-1V7a5 5 0 0 0-5-5Zm0 2a3 3 0 0 1 3 3v3H9V7a3 3 0 0 1 3-3Z" />
                        ) : (
                          <path d="M12 2a5 5 0 0 0-5 5v3H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8a2 2 0 0 0-2-2h-6V7a3 3 0 0 1 5.9-.8l1.94-.52A5 5 0 0 0 12 2Z" />
                        )}
                      </svg>
                      {pendingIds.includes(user.id) ? 'Đang xử lý...' : user.isActive ? 'Khóa' : 'Mở khóa'}
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
