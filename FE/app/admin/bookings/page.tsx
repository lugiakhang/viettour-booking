'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { apiFetch, ApiError } from '@/lib/api';
import { AdminBookingsFilterBar } from '@/components/admin-bookings/AdminBookingsFilterBar';
import { AdminBookingsTable } from '@/components/admin-bookings/AdminBookingsTable';
import { BookingProofModal } from '@/components/admin-bookings/BookingProofModal';
import { ConfirmDialog } from '@/components/admin-bookings/ConfirmDialog';
import {
  type AdminBookingItem,
  type AdminBookingPassenger,
  type BookingNextStatus,
  type BookingStatus,
} from '@/components/admin-bookings/booking-actions';
import { formatDateTimeVN, formatDateVN } from '@/components/admin-bookings/format';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000';
/** Sự kiện cho AdminShell biết số đơn chờ duyệt (chuông) có thể đã đổi. */
const BOOKINGS_CHANGED_EVENT = 'viettour:bookings-changed';
const VALID_STATUSES = ['pending', 'confirmed', 'completed', 'rejected', 'cancelled'];

interface BookingApiResponse {
  id: string;
  bookingCode: string;
  totalPrice: string | number;
  status: BookingStatus;
  note: string | null;
  createdAt: string;
  user: { fullName: string; phone: string | null; email: string } | null;
  tourSchedule: { departureDate: string; tour: { name: string } } | null;
  details: { id: string; passengerName: string; passengerType: AdminBookingPassenger['type'] }[];
  paymentProof: { imageUrl: string } | null;
}

interface Notice {
  type: 'success' | 'error';
  text: string;
}

interface PendingConfirm {
  booking: AdminBookingItem;
  next: BookingNextStatus;
  title: string;
  message: string;
  confirmLabel: string;
  tone: 'primary' | 'danger';
}

const ACTION_SUCCESS_TEXT: Record<BookingNextStatus, string> = {
  confirmed: 'Đã duyệt đơn',
  rejected: 'Đã từ chối đơn',
  completed: 'Đã chuyển đơn sang hoàn thành',
  cancelled: 'Đã hủy đơn',
};

const toItem = (b: BookingApiResponse): AdminBookingItem => ({
  id: b.id,
  bookingCode: b.bookingCode,
  tourName: b.tourSchedule?.tour.name ?? '—',
  bookerName: b.user?.fullName ?? '—',
  bookerPhone: b.user?.phone ?? '—',
  bookerEmail: b.user?.email ?? '—',
  note: b.note ?? '',
  createdAtLabel: formatDateTimeVN(b.createdAt),
  departureDate: b.tourSchedule ? formatDateVN(b.tourSchedule.departureDate) : '—',
  guests: b.details.length,
  infants: b.details.filter((d) => d.passengerType === 'infant').length,
  passengers: b.details.map((d) => ({ name: d.passengerName, type: d.passengerType })),
  totalPrice: Number(b.totalPrice),
  status: b.status,
  paymentProofUrl: b.paymentProof ? `${API_BASE_URL}${b.paymentProof.imageUrl}` : null,
});

export default function AdminBookingsPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  // Trạng thái lọc lấy thẳng từ URL: bấm chuông (?status=pending) luôn áp bộ lọc, kể cả khi đang ở sẵn trang này.
  const rawStatus = searchParams.get('status') ?? '';
  const status = VALID_STATUSES.includes(rawStatus) ? rawStatus : '';

  // Kết quả tải gắn với khoảng ngày đã dùng để tải; khoảng ngày đổi mà chưa có kết quả mới = đang tải.
  const [data, setData] = useState<{ key: string; items: AdminBookingItem[]; error: string | null } | null>(
    null,
  );
  const [notice, setNotice] = useState<Notice | null>(null);
  const [search, setSearch] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [viewingId, setViewingId] = useState<string | null>(null);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [confirming, setConfirming] = useState<PendingConfirm | null>(null);
  const inFlightRef = useRef<Set<string>>(new Set());
  const [reloadToken, setReloadToken] = useState(0);

  const rangeKey = `${from}|${to}`;
  const invalidRange = Boolean(from && to && from > to);

  useEffect(() => {
    // Khoảng ngày sai (từ > đến) thì không gọi API, chỉ báo lỗi ở dưới ô lọc.
    if (invalidRange) return;
    let cancelled = false;
    const qs = new URLSearchParams();
    if (from) qs.set('from', from);
    if (to) qs.set('to', to);
    apiFetch<BookingApiResponse[]>(`/bookings${qs.size ? `?${qs}` : ''}`)
      .then((res) => {
        if (!cancelled) setData({ key: rangeKey, items: res.map(toItem), error: null });
      })
      .catch((err) => {
        if (cancelled) return;
        const message = err instanceof ApiError ? err.message : 'Không tải được danh sách đơn đặt tour';
        setData((prev) => ({ key: rangeKey, items: prev?.items ?? [], error: message }));
      });
    return () => {
      cancelled = true;
    };
  }, [rangeKey, from, to, invalidRange, reloadToken]);

  const bookings = useMemo(() => data?.items ?? [], [data]);
  const error = data?.error ?? null;
  const isLoading = !invalidRange && data?.key !== rangeKey;

  const setStatusFilter = (value: string) => {
    router.replace(value ? `/admin/bookings?status=${value}` : '/admin/bookings');
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return bookings.filter((item) => {
      if (
        q &&
        !item.bookingCode.toLowerCase().includes(q) &&
        !item.bookerName.toLowerCase().includes(q) &&
        !item.tourName.toLowerCase().includes(q)
      )
        return false;
      if (status && item.status !== status) return false;
      return true;
    });
  }, [bookings, search, status]);

  const viewing = useMemo(
    () => (viewingId ? (bookings.find((b) => b.id === viewingId) ?? null) : null),
    [bookings, viewingId],
  );

  const runAction = async (booking: AdminBookingItem, next: BookingNextStatus) => {
    // Chặn bấm đúp ngay cả khi React chưa kịp vẽ lại nút bị vô hiệu hóa.
    if (inFlightRef.current.has(booking.id)) return;
    inFlightRef.current.add(booking.id);
    setPendingId(booking.id);
    setNotice(null);
    try {
      await apiFetch(`/bookings/${booking.id}/status`, { method: 'PATCH', body: { status: next } });
      setData((prev) =>
        prev
          ? { ...prev, items: prev.items.map((b) => (b.id === booking.id ? { ...b, status: next } : b)) }
          : prev,
      );
      setViewingId(null);
      setNotice({ type: 'success', text: `${ACTION_SUCCESS_TEXT[next]} ${booking.bookingCode}.` });
      window.dispatchEvent(new CustomEvent(BOOKINGS_CHANGED_EVENT));
    } catch (err) {
      const message =
        err instanceof ApiError ? err.message : 'Cập nhật trạng thái đơn thất bại, vui lòng thử lại';
      setNotice({
        type: 'error',
        text:
          err instanceof ApiError && err.statusCode === 400
            ? `${booking.bookingCode}: ${message}. Danh sách đã được tải lại theo trạng thái mới nhất.`
            : `${booking.bookingCode}: ${message}`,
      });
      // Trạng thái trên màn hình có thể đã cũ (tab khác/khách vừa hủy): tải lại để khớp với hệ thống.
      setViewingId(null);
      setReloadToken((t) => t + 1);
      window.dispatchEvent(new CustomEvent(BOOKINGS_CHANGED_EVENT));
    } finally {
      inFlightRef.current.delete(booking.id);
      setPendingId(null);
    }
  };

  const requestAction = (booking: AdminBookingItem, next: BookingNextStatus) => {
    if (inFlightRef.current.has(booking.id)) return;
    if (next === 'confirmed' && !booking.paymentProofUrl) {
      setConfirming({
        booking,
        next,
        title: 'Duyệt đơn chưa có biên lai?',
        message: 'Đơn này chưa có biên lai thanh toán. Vẫn duyệt?',
        confirmLabel: 'Vẫn duyệt',
        tone: 'primary',
      });
      return;
    }
    if (next === 'cancelled') {
      setConfirming({
        booking,
        next,
        title: `Hủy đơn ${booking.bookingCode}?`,
        message: 'Đơn đã xác nhận sẽ bị hủy và số chỗ được hoàn lại cho lịch khởi hành. Không thể hoàn tác.',
        confirmLabel: 'Hủy đơn',
        tone: 'danger',
      });
      return;
    }
    void runAction(booking, next);
  };

  const pendingCount = bookings.filter((b) => b.status === 'pending').length;
  const hasDateFilter = Boolean(from || to);

  return (
    <div className="space-y-5">
      {error && (
        <div
          role="alert"
          className="rounded-xl border border-[#FDEAEA] bg-[#FFF5F5] px-4 py-3 text-xs font-semibold text-[#D6372F]"
        >
          {error}
        </div>
      )}

      {notice && (
        <div
          role={notice.type === 'error' ? 'alert' : 'status'}
          data-testid="booking-notice"
          className={`flex items-start justify-between gap-3 rounded-xl border px-4 py-3 text-xs font-semibold ${
            notice.type === 'error'
              ? 'border-[#FDEAEA] bg-[#FFF5F5] text-[#D6372F]'
              : 'border-[#CFEBD7] bg-[#F1FAF4] text-[#2E9E52]'
          }`}
        >
          <span className="min-w-0 break-words">{notice.text}</span>
          <button
            type="button"
            onClick={() => setNotice(null)}
            aria-label="Đóng thông báo"
            className="shrink-0 text-base leading-none"
          >
            ×
          </button>
        </div>
      )}

      <div className="flex items-center gap-2 rounded-2xl border border-[#FFF3E0] bg-[#FFFBF2] px-4 py-3 text-xs font-semibold text-[#9a6b00]">
        <svg className="h-4 w-4 shrink-0 text-[#F6A609]" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 2 1 21h22L12 2Zm0 6a1.1 1.1 0 0 1 1.1 1.1v5a1.1 1.1 0 1 1-2.2 0v-5A1.1 1.1 0 0 1 12 8Zm0 8.6a1.2 1.2 0 1 1 0 2.4 1.2 1.2 0 0 1 0-2.4Z" />
        </svg>
        Có {pendingCount} đơn đang chờ duyệt{hasDateFilter ? ' trong khoảng ngày đã chọn' : ''} — kiểm tra ảnh
        biên lai trước khi xác nhận.
      </div>

      <AdminBookingsFilterBar
        search={search}
        status={status}
        from={from}
        to={to}
        onSearchChange={setSearch}
        onStatusChange={setStatusFilter}
        onFromChange={setFrom}
        onToChange={setTo}
      />
      {invalidRange && (
        <p role="alert" className="text-xs font-semibold text-[#D6372F]">
          Ngày bắt đầu phải trước hoặc bằng ngày kết thúc.
        </p>
      )}

      {isLoading ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-[#777777]">
          Đang tải danh sách đơn...
        </div>
      ) : (
        <AdminBookingsTable
          bookings={filtered}
          pendingId={pendingId}
          onViewDetail={(b) => setViewingId(b.id)}
          onAction={requestAction}
        />
      )}

      {viewing && (
        <BookingProofModal
          booking={viewing}
          pendingId={pendingId}
          onClose={() => setViewingId(null)}
          onAction={requestAction}
        />
      )}

      {confirming && (
        <ConfirmDialog
          title={confirming.title}
          message={confirming.message}
          confirmLabel={confirming.confirmLabel}
          tone={confirming.tone}
          isBusy={pendingId === confirming.booking.id}
          onCancel={() => setConfirming(null)}
          onConfirm={() => {
            const { booking, next } = confirming;
            setConfirming(null);
            void runAction(booking, next);
          }}
        />
      )}
    </div>
  );
}

