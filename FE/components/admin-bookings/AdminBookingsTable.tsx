'use client';

export interface AdminBookingItem {
  id: string;
  bookingCode: string;
  tourName: string;
  bookerName: string;
  bookerPhone: string;
  departureDate: string;
  guests: number;
  totalPrice: number;
  status: 'pending' | 'confirmed' | 'rejected' | 'cancelled' | 'completed';
  paymentProofUrl: string | null;
}

interface AdminBookingsTableProps {
  bookings: AdminBookingItem[];
  onViewProof: (booking: AdminBookingItem) => void;
  onApprove: (id: string) => void;
  onReject: (id: string) => void;
}

const formatPrice = (price: number) => `${price.toLocaleString('vi-VN')}đ`;

const STATUS_STYLE: Record<AdminBookingItem['status'], string> = {
  pending: 'bg-[#FFF3E0] text-[#F6A609]',
  confirmed: 'bg-[#E8F7EC] text-[#2E9E52]',
  completed: 'bg-[#EAF4FF] text-[#1A73C7]',
  rejected: 'bg-[#FDEAEA] text-[#D6372F]',
  cancelled: 'bg-[#FDEAEA] text-[#D6372F]',
};

const STATUS_LABEL: Record<AdminBookingItem['status'], string> = {
  pending: 'Chờ duyệt',
  confirmed: 'Đã xác nhận',
  completed: 'Hoàn thành',
  rejected: 'Từ chối',
  cancelled: 'Đã hủy',
};

export function AdminBookingsTable({
  bookings,
  onViewProof,
  onApprove,
  onReject,
}: AdminBookingsTableProps) {
  if (bookings.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-[#777777]">
        Không có đơn đặt tour nào khớp điều kiện lọc.
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[900px] text-left text-xs">
          <thead className="bg-[#F8FAFC] text-[11px] uppercase tracking-wide text-[#777777]">
            <tr>
              <th className="px-5 py-3 font-bold">Mã đơn</th>
              <th className="px-5 py-3 font-bold">Tour</th>
              <th className="px-5 py-3 font-bold">Khách hàng</th>
              <th className="px-5 py-3 font-bold">Ngày khởi hành</th>
              <th className="px-5 py-3 font-bold">Số khách</th>
              <th className="px-5 py-3 font-bold">Tổng tiền</th>
              <th className="px-5 py-3 font-bold">Biên lai</th>
              <th className="px-5 py-3 font-bold">Trạng thái</th>
              <th className="px-5 py-3 font-bold">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {bookings.map((item) => (
              <tr key={item.id} className="hover:bg-[#F8FBFF]">
                <td className="px-5 py-3 font-bold text-[#15355E]">{item.bookingCode}</td>
                <td className="px-5 py-3 text-[#333333]">{item.tourName}</td>
                <td className="px-5 py-3">
                  <p className="font-semibold text-[#333333]">{item.bookerName}</p>
                  <p className="text-[11px] text-[#777777]">{item.bookerPhone}</p>
                </td>
                <td className="px-5 py-3 text-[#555555]">{item.departureDate}</td>
                <td className="px-5 py-3 text-[#555555]">{item.guests}</td>
                <td className="px-5 py-3 font-bold text-[#15355E]">{formatPrice(item.totalPrice)}</td>
                <td className="px-5 py-3">
                  {item.paymentProofUrl ? (
                    <button
                      type="button"
                      onClick={() => onViewProof(item)}
                      className="relative h-11 w-11 overflow-hidden rounded-lg border border-slate-200"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={item.paymentProofUrl} alt="Ảnh biên lai" className="h-full w-full object-cover" />
                    </button>
                  ) : (
                    <span className="text-[11px] text-[#777777]">Chưa có</span>
                  )}
                </td>
                <td className="px-5 py-3">
                  <span
                    className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${STATUS_STYLE[item.status]}`}
                  >
                    {STATUS_LABEL[item.status]}
                  </span>
                </td>
                <td className="px-5 py-3">
                  {item.status === 'pending' ? (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onApprove(item.id)}
                        className="flex items-center gap-1 rounded-lg bg-[#2E9E52] px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-[#268143]"
                      >
                        <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M9.55 17.3 4.85 12.6l1.4-1.4 3.3 3.3 8.2-8.2 1.4 1.4L9.55 17.3Z" />
                        </svg>
                        Duyệt
                      </button>
                      <button
                        type="button"
                        onClick={() => onReject(item.id)}
                        className="flex items-center gap-1 rounded-lg bg-[#D6372F] px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-[#b82b24]"
                      >
                        <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M6.4 4.98 12 10.58l5.6-5.6 1.42 1.42-5.6 5.6 5.6 5.6-1.42 1.42-5.6-5.6-5.6 5.6-1.42-1.42 5.6-5.6-5.6-5.6Z" />
                        </svg>
                        Từ chối
                      </button>
                    </div>
                  ) : (
                    <span className="text-[11px] text-[#777777]">—</span>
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
