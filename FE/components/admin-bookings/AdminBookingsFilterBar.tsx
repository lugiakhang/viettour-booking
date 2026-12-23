'use client';

interface AdminBookingsFilterBarProps {
  search: string;
  status: string;
  from: string;
  to: string;
  onSearchChange: (value: string) => void;
  onStatusChange: (value: string) => void;
  onFromChange: (value: string) => void;
  onToChange: (value: string) => void;
}

export function AdminBookingsFilterBar({
  search,
  status,
  from,
  to,
  onSearchChange,
  onStatusChange,
  onFromChange,
  onToChange,
}: AdminBookingsFilterBarProps) {
  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 lg:flex-row lg:flex-wrap lg:items-center">
      <div className="relative min-w-[220px] flex-1">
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
          placeholder="Tìm theo mã đơn, tên khách, tên tour..."
          className="w-full rounded-xl border border-slate-200 py-2.5 pl-9 pr-3 text-xs text-[#333333] outline-none focus:border-[#1A73C7]"
        />
      </div>

      <label className="flex items-center gap-2 text-xs font-semibold text-[#555555]">
        Đặt từ ngày
        <input
          type="date"
          aria-label="Đặt từ ngày"
          value={from}
          max={to || undefined}
          onChange={(e) => onFromChange(e.target.value)}
          className="rounded-xl border border-slate-200 px-3 py-2 text-xs text-[#333333] outline-none focus:border-[#1A73C7]"
        />
      </label>
      <label className="flex items-center gap-2 text-xs font-semibold text-[#555555]">
        đến ngày
        <input
          type="date"
          aria-label="Đặt đến ngày"
          value={to}
          min={from || undefined}
          onChange={(e) => onToChange(e.target.value)}
          className="rounded-xl border border-slate-200 px-3 py-2 text-xs text-[#333333] outline-none focus:border-[#1A73C7]"
        />
      </label>
      {(from || to) && (
        <button
          type="button"
          onClick={() => {
            onFromChange('');
            onToChange('');
          }}
          className="text-xs font-semibold text-[#1A73C7] hover:underline"
        >
          Xóa lọc ngày
        </button>
      )}

      <select
        value={status}
        onChange={(e) => onStatusChange(e.target.value)}
        aria-label="Lọc theo trạng thái"
        className="rounded-xl border border-slate-200 px-3 py-2.5 text-xs font-semibold text-[#333333] outline-none focus:border-[#1A73C7]"
      >
        <option value="">Tất cả trạng thái</option>
        <option value="pending">Chờ duyệt</option>
        <option value="confirmed">Đã xác nhận</option>
        <option value="completed">Hoàn thành</option>
        <option value="rejected">Từ chối</option>
        <option value="cancelled">Đã hủy</option>
      </select>
    </div>
  );
}
