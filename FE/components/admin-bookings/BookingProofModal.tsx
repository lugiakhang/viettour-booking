'use client';

import type { AdminBookingItem } from './AdminBookingsTable';

interface BookingProofModalProps {
  booking: AdminBookingItem;
  onClose: () => void;
  onApprove: (id: string) => void;
  onReject: (id: string) => void;
}

const formatPrice = (price: number) => `${price.toLocaleString('vi-VN')}đ`;

export function BookingProofModal({ booking, onClose, onApprove, onReject }: BookingProofModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <h3 className="text-base font-bold text-[#15355E]">{booking.bookingCode}</h3>
            <p className="text-xs text-[#777777]">{booking.tourName}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="rounded-lg p-1.5 text-[#777777] hover:bg-slate-100 hover:text-[#15355E]"
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
        </div>

        <div className="space-y-4 p-6">
          <div className="relative h-72 w-full overflow-hidden rounded-xl border border-slate-200">
            {booking.paymentProofUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={booking.paymentProofUrl}
                alt="Ảnh biên lai chuyển khoản"
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-xs text-[#777777]">
                Khách chưa upload ảnh biên lai
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div>
              <p className="text-[#777777]">Khách hàng</p>
              <p className="font-bold text-[#333333]">{booking.bookerName}</p>
            </div>
            <div>
              <p className="text-[#777777]">Điện thoại</p>
              <p className="font-bold text-[#333333]">{booking.bookerPhone}</p>
            </div>
            <div>
              <p className="text-[#777777]">Ngày khởi hành</p>
              <p className="font-bold text-[#333333]">{booking.departureDate}</p>
            </div>
            <div>
              <p className="text-[#777777]">Tổng tiền</p>
              <p className="font-bold text-[#15355E]">{formatPrice(booking.totalPrice)}</p>
            </div>
          </div>

          {booking.status === 'pending' && (
            <div className="flex items-center gap-3 border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={() => onReject(booking.id)}
                className="flex-1 rounded-xl border border-[#D6372F] py-2.5 text-xs font-bold text-[#D6372F] hover:bg-[#FDEAEA]"
              >
                Từ chối
              </button>
              <button
                type="button"
                onClick={() => onApprove(booking.id)}
                className="flex-1 rounded-xl bg-[#2E9E52] py-2.5 text-xs font-bold text-white hover:bg-[#268143]"
              >
                Duyệt đơn
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
