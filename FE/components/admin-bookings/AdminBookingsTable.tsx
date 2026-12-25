'use client';

import { useState } from 'react';
import {
  availableActions,
  PROOF_STATUS_LABEL,
  PROOF_STATUS_STYLE,
  STATUS_LABEL,
  type AdminBookingItem,
  type BookingNextStatus,
  type BookingStatus,
} from './booking-actions';
import { useProofImage } from './use-proof-image';

export type { AdminBookingItem } from './booking-actions';

interface AdminBookingsTableProps {
  bookings: AdminBookingItem[];
  pendingId: string | null;
  onViewDetail: (booking: AdminBookingItem) => void;
  onAction: (booking: AdminBookingItem, next: BookingNextStatus) => void;
}

const formatPrice = (price: number) => `${price.toLocaleString('vi-VN')}đ`;

const STATUS_STYLE: Record<BookingStatus, string> = {
  pending: 'bg-[#FFF3E0] text-[#F6A609]',
  confirmed: 'bg-[#E8F7EC] text-[#2E9E52]',
  completed: 'bg-[#EAF4FF] text-[#1A73C7]',
  rejected: 'bg-[#FDEAEA] text-[#D6372F]',
  cancelled: 'bg-[#FDEAEA] text-[#D6372F]',
};

export const ACTION_STYLE = {
  success: 'bg-[#2E9E52] text-white hover:bg-[#268143]',
  danger: 'bg-[#D6372F] text-white hover:bg-[#b82b24]',
  info: 'bg-[#1A73C7] text-white hover:bg-[#155fa3]',
  neutral: 'border border-slate-300 bg-white text-[#555555] hover:bg-slate-50',
} as const;

function ProofThumb({ bookingId, version, onClick }: { bookingId: string; version: string; onClick: () => void }) {
  const { url, failed } = useProofImage(bookingId, version);
  const [broken, setBroken] = useState(false);
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Xem ảnh biên lai"
      className="relative flex h-11 w-11 items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-slate-50"
    >
      {failed || broken ? (
        <span className="px-0.5 text-center text-[9px] leading-tight text-[#D6372F]">Ảnh lỗi</span>
      ) : url ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={url} alt="Ảnh biên lai" className="h-full w-full object-cover" onError={() => setBroken(true)} />
      ) : (
        <span className="text-[9px] text-[#777777]">Đang tải</span>
      )}
    </button>
  );
}

export function AdminBookingsTable({
  bookings,
  pendingId,
  onViewDetail,
  onAction,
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
        <table className="w-full min-w-[860px] text-left text-xs">
          <thead className="bg-[#F8FAFC] text-[11px] uppercase tracking-wide text-[#777777]">
            <tr>
              <th className="px-3 py-3 font-bold">Mã đơn</th>
              <th className="px-3 py-3 font-bold">Tour</th>
              <th className="px-3 py-3 font-bold">Người đặt</th>
              <th className="px-3 py-3 font-bold">Khởi hành</th>
              <th className="px-3 py-3 font-bold">Khách</th>
              <th className="px-3 py-3 font-bold">Tổng tiền</th>
              <th className="px-3 py-3 font-bold">Biên lai</th>
              <th className="px-3 py-3 font-bold">Trạng thái</th>
              <th className="px-3 py-3 font-bold">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {bookings.map((item) => {
              const isRowPending = pendingId === item.id;
              const actions = availableActions(item.status);
              return (
                <tr key={item.id} className="align-top hover:bg-[#F8FBFF]">
                  <td className="px-3 py-3">
                    <button
                      type="button"
                      onClick={() => onViewDetail(item)}
                      className="whitespace-nowrap font-bold text-[#15355E] hover:underline"
                    >
                      {item.bookingCode}
                    </button>
                    <p className="mt-0.5 whitespace-nowrap text-[11px] text-[#777777]">
                      Đặt {item.createdAtLabel}
                    </p>
                  </td>
                  <td className="max-w-[190px] break-words px-3 py-3 text-[#333333]">
                    {item.tourName}
                  </td>
                  <td className="max-w-[210px] px-3 py-3">
                    <p className="break-words font-semibold text-[#333333]">{item.bookerName}</p>
                    <p className="text-[11px] text-[#777777]">{item.bookerPhone}</p>
                    <p className="break-all text-[11px] text-[#777777]">{item.bookerEmail}</p>
                    {item.note && (
                      <p
                        title={item.note}
                        className="mt-1 line-clamp-2 break-words text-[11px] italic text-[#9a6b00]"
                      >
                        Ghi chú: {item.note}
                      </p>
                    )}
                  </td>
                  <td className="whitespace-nowrap px-3 py-3 text-[#555555]">{item.departureDate}</td>
                  <td className="whitespace-nowrap px-3 py-3 text-[#555555]">
                    {item.guests}
                    {item.infants > 0 && (
                      <span className="block text-[11px] text-[#777777]">
                        (gồm {item.infants} em bé)
                      </span>
                    )}
                  </td>
                  <td className="whitespace-nowrap px-3 py-3 font-bold text-[#15355E]">
                    {formatPrice(item.totalPrice)}
                  </td>
                  <td className="px-3 py-3">
                    {item.paymentProofUrl ? (
                      <div className="flex flex-col items-start gap-1">
                        <ProofThumb
                          bookingId={item.id}
                          version={item.paymentProofUrl}
                          onClick={() => onViewDetail(item)}
                        />
                        {item.paymentProofStatus && (
                          <span
                            data-testid="proof-status"
                            className={`whitespace-nowrap rounded-full px-2 py-0.5 text-[10px] font-bold ${PROOF_STATUS_STYLE[item.paymentProofStatus]}`}
                          >
                            {PROOF_STATUS_LABEL[item.paymentProofStatus]}
                          </span>
                        )}
                      </div>
                    ) : (
                      <span className="whitespace-nowrap text-[11px] text-[#777777]">Chưa có</span>
                    )}
                  </td>
                  <td className="px-3 py-3">
                    <span
                      className={`inline-block whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-bold ${STATUS_STYLE[item.status]}`}
                    >
                      {STATUS_LABEL[item.status]}
                    </span>
                  </td>
                  <td className="px-3 py-3">
                    {actions.length > 0 ? (
                      <div className="flex flex-wrap items-center gap-2">
                        {actions.map((action) => (
                          <button
                            key={action.next}
                            type="button"
                            data-action={action.next}
                            disabled={isRowPending}
                            onClick={() => onAction(item, action.next)}
                            className={`whitespace-nowrap rounded-lg px-2.5 py-1.5 text-[11px] font-bold disabled:cursor-not-allowed disabled:opacity-50 ${ACTION_STYLE[action.tone]}`}
                          >
                            {isRowPending ? 'Đang xử lý...' : action.label}
                          </button>
                        ))}
                      </div>
                    ) : (
                      <span className="text-[11px] text-[#777777]">—</span>
                    )}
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
