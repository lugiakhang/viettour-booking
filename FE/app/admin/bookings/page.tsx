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
  type ProofReviewStatus,
} from '@/components/admin-bookings/booking-actions';
import { formatDateTimeVN, formatDateVN } from '@/components/admin-bookings/format';
import { todayVn } from '@/lib/tour-adapter';

/** Sự kiện cho AdminShell biết số đơn chờ duyệt (chuông) có thể đã đổi. */
const BOOKINGS_CHANGED_EVENT = 'viettour:bookings-changed';
const VALID_STATUSES = ['pending', 'confirmed', 'completed', 'rejected', 'cancelled'];
const PAGE_SIZE = 10;

interface BookingApiResponse {
  id: string;
  bookingCode: string;
  totalPrice: string | number;
  status: BookingStatus;
  note: string | null;
  createdAt: string;
  user: { fullName: string; phone: string | null; email: string } | null;
  contactName: string | null;
  contactPhone: string | null;
  contactEmail: string | null;
  tourSchedule: { departureDate: string; tour: { name: string } } | null;
  details: { id: string; passengerName: string; passengerType: AdminBookingPassenger['type'] }[];
  paymentProof: { id: string; imageUrl: string; reviewStatus: ProofReviewStatus } | null;
}

interface PageMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

interface BookingPage {
  items: BookingApiResponse[];
  meta: PageMeta;
}

interface Notice {
  type: 'success' | 'error';
  text: string;
}

interface PendingConfirm {
  booking: AdminBookingItem;
  title: string;
  message: string;
  confirmLabel: string;
  tone: 'primary' | 'danger';
  run: () => void;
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
  // Đơn cũ không lưu thông tin người đặt thì lấy theo tài khoản.
  bookerName: b.contactName ?? b.user?.fullName ?? '—',
  bookerPhone: b.contactPhone ?? b.user?.phone ?? '—',
  bookerEmail: b.contactEmail ?? b.user?.email ?? '—',
  accountEmail: b.user?.email ?? '—',
  note: b.note ?? '',
  createdAtLabel: formatDateTimeVN(b.createdAt),
  departureDate: b.tourSchedule ? formatDateVN(b.tourSchedule.departureDate) : '—',
  departureDay: b.tourSchedule?.departureDate.slice(0, 10) ?? '',
  guests: b.details.length,
  infants: b.details.filter((d) => d.passengerType === 'infant').length,
  passengers: b.details.map((d) => ({ name: d.passengerName, type: d.passengerType })),
  totalPrice: Number(b.totalPrice),
  status: b.status,
  paymentProofUrl: b.paymentProof?.imageUrl ?? null,
  paymentProofId: b.paymentProof?.id ?? null,
  paymentProofStatus: b.paymentProof?.reviewStatus ?? null,
});

export default function AdminBookingsPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  // Trạng thái lọc lấy thẳng từ URL: bấm chuông (?status=pending) luôn áp bộ lọc, kể cả khi đang ở sẵn trang này.
  const rawStatus = searchParams.get('status') ?? '';
  const status = VALID_STATUSES.includes(rawStatus) ? rawStatus : '';

  // Kết quả tải gắn với bộ lọc + trang đã dùng để tải; bộ lọc đổi mà chưa có kết quả mới = đang tải.
  const [data, setData] = useState<{
    key: string;
    items: AdminBookingItem[];
    meta: PageMeta | null;
    error: string | null;
  } | null>(null);
  const [pendingCount, setPendingCount] = useState(0);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [page, setPage] = useState(1);
  const [viewingId, setViewingId] = useState<string | null>(null);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [confirming, setConfirming] = useState<PendingConfirm | null>(null);
  const inFlightRef = useRef<Set<string>>(new Set());
  const [reloadToken, setReloadToken] = useState(0);

  // Mở đúng 1 đơn từ dashboard (?view=<id>&code=<mã đơn>).
  const viewParam = searchParams.get('view');
  const [prevViewParam, setPrevViewParam] = useState<string | null>(null);
  if (prevViewParam !== viewParam) {
    setPrevViewParam(viewParam);
    if (viewParam) {
      const code = searchParams.get('code') ?? '';
      setSearch(code);
      setDebouncedSearch(code);
      setFrom('');
      setTo('');
      setViewingId(viewParam);
    }
  }

  const invalidRange = Boolean(from && to && from > to);
  const filterKey = `${status}|${from}|${to}|${debouncedSearch}`;
  const queryKey = `${filterKey}|${page}`;

  // Gõ tìm kiếm thì đợi 300ms mới gọi API, tránh gọi theo từng phím.
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search.trim()), 300);
    return () => clearTimeout(timer);
  }, [search]);

  // Đổi bộ lọc thì quay về trang 1.
  const [prevFilterKey, setPrevFilterKey] = useState(filterKey);
  if (prevFilterKey !== filterKey) {
    setPrevFilterKey(filterKey);
    setPage(1);
  }

  useEffect(() => {
    // Khoảng ngày sai (từ > đến) thì không gọi API, chỉ báo lỗi ở dưới ô lọc.
    if (invalidRange) return;
    let cancelled = false;
    const qs = new URLSearchParams({ page: String(page), limit: String(PAGE_SIZE) });
    if (status) qs.set('status', status);
    if (from) qs.set('from', from);
    if (to) qs.set('to', to);
    if (debouncedSearch) qs.set('search', debouncedSearch);
    apiFetch<BookingPage>(`/bookings?${qs}`)
      .then((res) => {
        if (cancelled) return;
        // Trang hiện tại trống vì đơn vừa chuyển trạng thái/bị lọc mất: lùi về trang cuối còn dữ liệu.
        if (res.items.length === 0 && res.meta.totalPages > 0 && page > res.meta.totalPages) {
          setPage(res.meta.totalPages);
          return;
        }
        setData({ key: queryKey, items: res.items.map(toItem), meta: res.meta, error: null });
      })
      .catch((err) => {
        if (cancelled) return;
        const message = err instanceof ApiError ? err.message : 'Không tải được danh sách đơn đặt tour';
        setData((prev) => ({ key: queryKey, items: prev?.items ?? [], meta: prev?.meta ?? null, error: message }));
      });
    return () => {
      cancelled = true;
    };
  }, [queryKey, page, status, from, to, debouncedSearch, invalidRange, reloadToken]);

  // Số đơn chờ duyệt (trong khoảng ngày đang lọc) — đếm ở server qua meta.total, không phụ thuộc trang đang xem.
  useEffect(() => {
    if (invalidRange) return;
    let cancelled = false;
    const qs = new URLSearchParams({ status: 'pending', limit: '1' });
    if (from) qs.set('from', from);
    if (to) qs.set('to', to);
    apiFetch<BookingPage>(`/bookings?${qs}`)
      .then((res) => {
        if (!cancelled) setPendingCount(res.meta.total);
      })
      .catch(() => {
        /* giữ số đang hiển thị */
      });
    return () => {
      cancelled = true;
    };
  }, [from, to, invalidRange, reloadToken]);

  const bookings = useMemo(() => data?.items ?? [], [data]);
  const meta = data?.meta ?? null;
  const error = data?.error ?? null;
  const isLoading = !invalidRange && data?.key !== queryKey;

  const setStatusFilter = (value: string) => {
    router.replace(value ? `/admin/bookings?status=${value}` : '/admin/bookings');
  };

  const closeViewing = () => {
    setViewingId(null);
    // Bỏ ?view= để bấm "Xem" lại cùng đơn ở dashboard vẫn mở được.
    if (viewParam) router.replace(status ? `/admin/bookings?status=${status}` : '/admin/bookings');
  };

  const viewing = useMemo(
    () => (viewingId ? (bookings.find((b) => b.id === viewingId) ?? null) : null),
    [bookings, viewingId],
  );

  /** Chạy 1 thao tác trên đơn, chặn bấm đúp, báo kết quả và tải lại danh sách + chuông. */
  const runGuarded = async (
    booking: AdminBookingItem,
    call: () => Promise<unknown>,
    successText: string,
    fallbackError: string,
  ) => {
    // Chặn bấm đúp ngay cả khi React chưa kịp vẽ lại nút bị vô hiệu hóa.
    if (inFlightRef.current.has(booking.id)) return;
    inFlightRef.current.add(booking.id);
    setPendingId(booking.id);
    setNotice(null);
    try {
      await call();
      setNotice({ type: 'success', text: successText });
    } catch (err) {
      const message = err instanceof ApiError ? err.message : fallbackError;
      setNotice({
        type: 'error',
        text:
          err instanceof ApiError && err.statusCode === 400
            ? `${booking.bookingCode}: ${message}. Danh sách đã được tải lại theo trạng thái mới nhất.`
            : `${booking.bookingCode}: ${message}`,
      });
    } finally {
      // Trạng thái trên màn hình có thể đã cũ (tab khác/khách vừa hủy): luôn tải lại để khớp với hệ thống.
      closeViewing();
      setReloadToken((t) => t + 1);
      window.dispatchEvent(new CustomEvent(BOOKINGS_CHANGED_EVENT));
      inFlightRef.current.delete(booking.id);
      setPendingId(null);
    }
  };

  const runAction = (booking: AdminBookingItem, next: BookingNextStatus) =>
    runGuarded(
      booking,
      () => apiFetch(`/bookings/${booking.id}/status`, { method: 'PATCH', body: { status: next } }),
      `${ACTION_SUCCESS_TEXT[next]} ${booking.bookingCode}.`,
      'Cập nhật trạng thái đơn thất bại, vui lòng thử lại',
    );

  const rejectProof = (booking: AdminBookingItem) => {
    if (!booking.paymentProofId) return;
    const proofId = booking.paymentProofId;
    return runGuarded(
      booking,
      () =>
        apiFetch(`/payment-proofs/${proofId}/review`, {
          method: 'PATCH',
          body: { reviewStatus: 'rejected' },
        }),
      `Đã đánh dấu biên lai của ${booking.bookingCode} là không hợp lệ. Đơn vẫn chờ duyệt, khách sẽ thấy yêu cầu tải lại biên lai.`,
      'Cập nhật biên lai thất bại, vui lòng thử lại',
    );
  };

  const requestRejectProof = (booking: AdminBookingItem) => {
    if (inFlightRef.current.has(booking.id)) return;
    setConfirming({
      booking,
      title: 'Biên lai không hợp lệ?',
      message:
        'Đơn vẫn giữ trạng thái chờ duyệt (chưa từ chối đơn). Khách sẽ thấy biên lai bị từ chối và tải lại ảnh biên lai khác.',
      confirmLabel: 'Đánh dấu không hợp lệ',
      tone: 'danger',
      run: () => void rejectProof(booking),
    });
  };

  const requestAction = (booking: AdminBookingItem, next: BookingNextStatus) => {
    if (inFlightRef.current.has(booking.id)) return;
    const run = () => void runAction(booking, next);
    if (next === 'confirmed' && !booking.paymentProofUrl) {
      setConfirming({
        booking,
        title: 'Duyệt đơn chưa có biên lai?',
        message: 'Đơn này chưa có biên lai thanh toán. Vẫn duyệt?',
        confirmLabel: 'Vẫn duyệt',
        tone: 'primary',
        run,
      });
      return;
    }
    if (next === 'confirmed' && booking.paymentProofStatus === 'rejected') {
      setConfirming({
        booking,
        title: 'Duyệt đơn có biên lai không hợp lệ?',
        message: 'Biên lai hiện tại đã bị đánh dấu không hợp lệ và khách chưa tải lại. Vẫn duyệt đơn?',
        confirmLabel: 'Vẫn duyệt',
        tone: 'primary',
        run,
      });
      return;
    }
    if (next === 'rejected') {
      setConfirming({
        booking,
        title: `Từ chối đơn ${booking.bookingCode}?`,
        message: 'Đơn sẽ bị từ chối và số chỗ được trả lại cho lịch khởi hành. Không thể hoàn tác.',
        confirmLabel: 'Từ chối đơn',
        tone: 'danger',
        run,
      });
      return;
    }
    if (next === 'completed') {
      const notDeparted = booking.departureDay > todayVn();
      setConfirming({
        booking,
        title: `Hoàn thành đơn ${booking.bookingCode}?`,
        message: notDeparted
          ? `Cảnh báo: chưa tới ngày khởi hành (${booking.departureDate}). Vẫn chuyển đơn sang hoàn thành? Không thể hoàn tác.`
          : 'Đơn sẽ chuyển sang hoàn thành. Không thể hoàn tác.',
        confirmLabel: 'Hoàn thành',
        tone: notDeparted ? 'danger' : 'primary',
        run,
      });
      return;
    }
    if (next === 'cancelled') {
      setConfirming({
        booking,
        title: `Hủy đơn ${booking.bookingCode}?`,
        message: 'Đơn đã xác nhận sẽ bị hủy và số chỗ được hoàn lại cho lịch khởi hành. Không thể hoàn tác.',
        confirmLabel: 'Hủy đơn',
        tone: 'danger',
        run,
      });
      return;
    }
    run();
  };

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
          bookings={bookings}
          pendingId={pendingId}
          onViewDetail={(b) => setViewingId(b.id)}
          onAction={requestAction}
        />
      )}

      {meta && meta.total > 0 && (
        <nav
          aria-label="Phân trang đơn đặt tour"
          className="flex flex-wrap items-center justify-between gap-3 pb-2 text-xs"
        >
          <span className="text-[#777777]">
            Hiển thị {(meta.page - 1) * meta.limit + 1}–{Math.min(meta.page * meta.limit, meta.total)} /{' '}
            {meta.total} đơn
          </span>
          {meta.totalPages > 1 && (
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page <= 1 || isLoading}
                className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-bold text-[#15355E] hover:bg-slate-50 disabled:opacity-50"
              >
                Trang trước
              </button>
              <span className="font-semibold text-[#555555]">
                Trang {meta.page} / {meta.totalPages}
              </span>
              <button
                type="button"
                onClick={() => setPage((p) => p + 1)}
                disabled={page >= meta.totalPages || isLoading}
                className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-bold text-[#15355E] hover:bg-slate-50 disabled:opacity-50"
              >
                Trang sau
              </button>
            </div>
          )}
        </nav>
      )}

      {viewing && (
        <BookingProofModal
          booking={viewing}
          pendingId={pendingId}
          onClose={closeViewing}
          onAction={requestAction}
          onRejectProof={requestRejectProof}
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
            const { run } = confirming;
            setConfirming(null);
            run();
          }}
        />
      )}
    </div>
  );
}
