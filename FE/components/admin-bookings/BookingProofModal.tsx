'use client';

import { useEffect, useState } from 'react';
import {
  availableActions,
  PASSENGER_TYPE_LABEL,
  PROOF_STATUS_LABEL,
  PROOF_STATUS_STYLE,
  STATUS_LABEL,
  type AdminBookingItem,
  type BookingNextStatus,
} from './booking-actions';
import { ACTION_STYLE } from './AdminBookingsTable';
import { useProofImage } from './use-proof-image';

interface BookingProofModalProps {
  readonly booking: AdminBookingItem;
  readonly pendingId: string | null;
  readonly onClose: () => void;
  readonly onAction: (booking: AdminBookingItem, next: BookingNextStatus) => void;
  readonly onRejectProof: (booking: AdminBookingItem) => void;
}

const formatPrice = (price: number) => `${price.toLocaleString('vi-VN')}đ`;

export function BookingProofModal({
  booking,
  pendingId,
  onClose,
  onAction,
  onRejectProof,
}: BookingProofModalProps) {
  const [imageBroken, setImageBroken] = useState(false);
  const proof = useProofImage(booking.id, booking.paymentProofUrl);
  const isPending = pendingId === booking.id;
  const actions = availableActions(booking.status);
  // FR-23: biên lai đang chờ kiểm tra của đơn chờ duyệt thì nhân viên đánh dấu được hợp lệ / không hợp lệ.
  const proofReviewable = booking.status === 'pending' && booking.paymentProofStatus === 'pending';
  const confirmLabel = proofReviewable ? 'Biên lai hợp lệ — duyệt đơn' : 'Duyệt đơn';
  const labelOf = (action: { next: BookingNextStatus; label: string }) =>
    action.next === 'confirmed' ? confirmLabel : action.label;

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`Chi tiết đơn ${booking.bookingCode}`}
        className="flex max-h-[92vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
      >
        <div className="flex shrink-0 items-center justify-between border-b border-slate-200 px-6 py-4">
          <div className="min-w-0">
            <h3 className="break-words text-base font-bold text-[#15355E]">{booking.bookingCode}</h3>
            <p className="break-words text-xs text-[#777777]">{booking.tourName}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="ml-3 shrink-0 rounded-lg p-1.5 text-[#777777] hover:bg-slate-100 hover:text-[#15355E]"
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
        </div>

        <div className="space-y-4 overflow-y-auto p-6">
          {proof.url && !imageBroken ? (
            <div>
              <div
                data-testid="proof-scroll"
                className="max-h-[48vh] overflow-y-auto rounded-xl border border-slate-200 bg-slate-50"
              >
                <a
                  href={proof.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  title="Bấm để mở ảnh gốc ở tab mới"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={proof.url}
                    alt="Ảnh biên lai chuyển khoản"
                    className="mx-auto block h-auto w-full object-contain"
                    onError={() => setImageBroken(true)}
                  />
                </a>
              </div>
              <p className="mt-1 text-[11px] text-[#777777]">
                Bấm vào ảnh để mở ảnh gốc ở tab mới. Ảnh dài có thể cuộn trong khung.
              </p>
            </div>
          ) : (
            <div className="flex h-40 w-full items-center justify-center rounded-xl border border-slate-200 text-xs text-[#777777]">
              {!booking.paymentProofUrl
                ? 'Khách chưa upload ảnh biên lai'
                : proof.failed || imageBroken
                  ? 'Không tải được ảnh biên lai'
                  : 'Đang tải ảnh biên lai...'}
            </div>
          )}

          {booking.paymentProofStatus && (
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="text-[#777777]">Trạng thái biên lai:</span>
              <span
                data-testid="modal-proof-status"
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${PROOF_STATUS_STYLE[booking.paymentProofStatus]}`}
              >
                {PROOF_STATUS_LABEL[booking.paymentProofStatus]}
              </span>
              {booking.paymentProofStatus === 'rejected' && booking.status === 'pending' && (
                <span className="text-[11px] text-[#777777]">— đang chờ khách tải lại biên lai khác</span>
              )}
            </div>
          )}

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="min-w-0">
              <p className="text-[#777777]">Người đặt</p>
              <p className="break-words font-bold text-[#333333]">{booking.bookerName}</p>
            </div>
            <div className="min-w-0">
              <p className="text-[#777777]">Điện thoại</p>
              <p className="break-words font-bold text-[#333333]">{booking.bookerPhone}</p>
            </div>
            <div className="col-span-2 min-w-0">
              <p className="text-[#777777]">Email người đặt</p>
              <p className="break-all font-bold text-[#333333]">{booking.bookerEmail}</p>
            </div>
            {booking.accountEmail !== booking.bookerEmail && (
              <div className="col-span-2 min-w-0">
                <p className="text-[#777777]">Email tài khoản đặt</p>
                <p className="break-all font-bold text-[#333333]">{booking.accountEmail}</p>
              </div>
            )}
            <div>
              <p className="text-[#777777]">Ngày khởi hành</p>
              <p className="font-bold text-[#333333]">{booking.departureDate}</p>
            </div>
            <div>
              <p className="text-[#777777]">Ngày đặt</p>
              <p className="font-bold text-[#333333]">{booking.createdAtLabel}</p>
            </div>
            <div>
              <p className="text-[#777777]">Tổng tiền</p>
              <p className="font-bold text-[#15355E]">{formatPrice(booking.totalPrice)}</p>
            </div>
            <div>
              <p className="text-[#777777]">Trạng thái</p>
              <p className="font-bold text-[#333333]">{STATUS_LABEL[booking.status]}</p>
            </div>
          </div>

          <div className="text-xs">
            <p className="text-[#777777]">Ghi chú của khách</p>
            {booking.note ? (
              <p
                data-testid="booking-note"
                className="mt-1 max-h-28 overflow-y-auto whitespace-pre-wrap break-words rounded-lg bg-[#FFFBF2] px-3 py-2 text-[#333333]"
              >
                {booking.note}
              </p>
            ) : (
              <p className="mt-1 text-[#999999]">Không có ghi chú</p>
            )}
          </div>

          {booking.passengers.length > 0 && (
            <div className="text-xs">
              <p className="text-[#777777]">Hành khách ({booking.passengers.length})</p>
              <ul className="mt-1 max-h-28 space-y-0.5 overflow-y-auto">
                {booking.passengers.map((p, index) => (
                  <li key={index} className="break-words text-[#333333]">
                    {p.name}{' '}
                    <span className="text-[#777777]">— {PASSENGER_TYPE_LABEL[p.type]}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {actions.length > 0 && (
            <div className="space-y-2 border-t border-slate-100 pt-4">
              <div className="flex items-center gap-3">
                {actions.map((action) => (
                  <button
                    key={action.next}
                    type="button"
                    data-action={action.next}
                    disabled={isPending}
                    onClick={() => onAction(booking, action.next)}
                    className={`flex-1 rounded-xl py-2.5 text-xs font-bold disabled:cursor-not-allowed disabled:opacity-50 ${ACTION_STYLE[action.tone]}`}
                  >
                    {isPending ? 'Đang xử lý...' : labelOf(action)}
                  </button>
                ))}
              </div>
              {proofReviewable && (
                <button
                  type="button"
                  data-action="reject-proof"
                  disabled={isPending}
                  onClick={() => onRejectProof(booking)}
                  className={`w-full rounded-xl py-2.5 text-xs font-bold disabled:cursor-not-allowed disabled:opacity-50 ${ACTION_STYLE.neutral}`}
                >
                  {isPending ? 'Đang xử lý...' : 'Biên lai không hợp lệ (yêu cầu khách tải lại)'}
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
