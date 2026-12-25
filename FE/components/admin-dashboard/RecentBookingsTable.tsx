import Link from 'next/link';

type BookingRowStatus = 'pending' | 'confirmed' | 'rejected' | 'cancelled' | 'completed';

export interface RecentBookingRow {
  id: string;
  code: string;
  customer: string;
  tourName: string;
  /** Ngày khởi hành của lịch (dd/MM/yyyy). */
  departureDate: string;
  status: BookingRowStatus;
}

interface RecentBookingsTableProps {
  bookings: RecentBookingRow[];
}

const BADGE_STYLE: Record<
  BookingRowStatus,
  { label: string; bg: string; text: string }
> = {
  pending: { label: 'Chờ duyệt', bg: 'bg-[#FFF7E6]', text: 'text-[#B45309]' },
  confirmed: { label: 'Đã xác nhận', bg: 'bg-[#E8F7EC]', text: 'text-[#2E9E52]' },
  rejected: { label: 'Từ chối', bg: 'bg-[#FDEAEA]', text: 'text-[#D6372F]' },
  cancelled: { label: 'Đã hủy', bg: 'bg-[#FDEAEA]', text: 'text-[#D6372F]' },
  completed: { label: 'Hoàn thành', bg: 'bg-[#EAF4FF]', text: 'text-[#1A73C7]' },
};

export function RecentBookingsTable({ bookings }: RecentBookingsTableProps) {
  return (
    <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs" data-testid="recent-bookings-card">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <svg className="h-5 w-5 text-[#1A73C7]" viewBox="0 0 24 24" fill="currentColor">
            <path d="M9 3h6a2 2 0 0 1 2 2v1h3a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h3V5a2 2 0 0 1 2-2Z" />
          </svg>
          <h2 className="text-base font-bold text-[#15355E]">
            Đơn đặt tour gần đây
          </h2>
        </div>

        <Link
          href="/admin/bookings"
          className="text-xs font-semibold text-[#1A73C7] hover:underline"
        >
          Xem tất cả →
        </Link>
      </div>

      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[600px] text-left text-xs">
          <thead className="border-b border-slate-200 bg-[#F8FAFC] font-bold text-[#555555]">
            <tr>
              <th className="px-3 py-2.5">Mã đơn</th>
              <th className="px-3 py-2.5">Tên khách</th>
              <th className="px-3 py-2.5">Tên tour</th>
              <th className="px-3 py-2.5">Ngày khởi hành</th>
              <th className="px-3 py-2.5">Trạng thái</th>
              <th className="px-3 py-2.5 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {bookings.length === 0 && (
              <tr>
                <td colSpan={6} className="px-3 py-6 text-center text-[#777777]">
                  Chưa có đơn đặt tour nào.
                </td>
              </tr>
            )}
            {bookings.map((row) => {
              const badge = BADGE_STYLE[row.status];
              return (
                <tr key={row.code} className="hover:bg-slate-50/70">
                  <td className="whitespace-nowrap px-3 py-3 font-bold text-[#15355E]">
                    {row.code}
                  </td>
                  <td className="max-w-[160px] truncate px-3 py-3 font-medium text-[#333333]" title={row.customer}>
                    {row.customer}
                  </td>
                  <td className="max-w-[180px] truncate px-3 py-3 text-[#555555]" title={row.tourName}>{row.tourName}</td>
                  <td className="whitespace-nowrap px-3 py-3 text-[#555555]">{row.departureDate}</td>
                  <td className="px-3 py-3">
                    <span
                      className={`inline-block whitespace-nowrap rounded-full px-2.5 py-0.5 font-semibold ${badge.bg} ${badge.text}`}
                    >
                      {badge.label}
                    </span>
                  </td>
                  <td className="px-3 py-3 text-right">
                    <Link
                      href={`/admin/bookings?view=${row.id}&code=${encodeURIComponent(row.code)}`}
                      className="inline-flex items-center gap-1 whitespace-nowrap rounded-full border border-[#1A73C7]/30 bg-[#EAF4FF] px-3 py-1 font-semibold text-[#1A73C7] hover:bg-[#dbeafe]"
                    >
                      <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M12 5c-7 0-11 7-11 7s4 7 11 7 11-7 11-7-4-7-11-7Zm0 11a4 4 0 1 1 0-8 4 4 0 0 1 0 8Z" />
                      </svg>
                      <span>Xem</span>
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
