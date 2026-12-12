import Image from 'next/image';
import type { BookingSummary } from '@/types/booking';
import { ClockIcon } from '../auth/icons';

const formatPrice = (price: number) => `${price.toLocaleString('vi-VN')}đ`;

interface PaymentOrderSummaryProps {
  booking: BookingSummary;
}

export function PaymentOrderSummary({ booking }: PaymentOrderSummaryProps) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="text-base font-bold text-[#15355E]">Thông tin đơn đặt tour</h2>

      <div className="mt-4 flex gap-3">
        <div className="relative h-20 w-28 shrink-0 overflow-hidden rounded-xl bg-slate-100">
          <Image src={booking.thumbnailUrl} alt={booking.tourName} fill unoptimized sizes="112px" className="object-cover" />
        </div>
        <div>
          <h3 className="text-sm font-bold text-[#15355E]">{booking.tourName}</h3>
          <p className="mt-1 text-xs text-[#777777]">
            Mã đơn: <span className="font-semibold text-[#15355E]">{booking.bookingCode}</span>
          </p>
          <p className="mt-1 flex items-center gap-1 text-xs text-[#555555]">
            <ClockIcon className="h-3.5 w-3.5 text-[#1A73C7]" />
            Khởi hành: {booking.departureDate} · {booking.guests} khách
          </p>
        </div>
      </div>

      <div className="mt-4 space-y-1.5 border-t border-dashed border-slate-200 pt-4 text-sm">
        <div className="flex items-center justify-between text-[#555555]">
          <span>Người đặt</span>
          <span className="font-semibold text-[#15355E]">{booking.bookerName}</span>
        </div>
        <div className="flex items-center justify-between text-[#555555]">
          <span>Số điện thoại</span>
          <span className="font-semibold text-[#15355E]">{booking.bookerPhone}</span>
        </div>
        <div className="flex items-center justify-between text-[#555555]">
          <span>Email</span>
          <span className="font-semibold text-[#15355E]">{booking.bookerEmail}</span>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between rounded-xl bg-[#FFF3E0] px-4 py-3">
        <span className="text-sm font-semibold text-[#15355E]">Tổng thanh toán</span>
        <span className="text-xl font-extrabold text-[#F97316]">{formatPrice(booking.totalPrice)}</span>
      </div>
    </div>
  );
}
