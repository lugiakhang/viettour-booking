'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { apiFetch, ApiError } from '@/lib/api';
import { resolveImageSrc } from '@/lib/tour-adapter';
import { formatDateVN } from '@/components/admin-bookings/format';

type OrderStatus = 'pending' | 'confirmed' | 'rejected' | 'cancelled' | 'completed';

interface BookingHistoryItem {
  id: string;
  tourId: string;
  tourName: string;
  bookingCode: string;
  departureDate: string;
  guests: number;
  totalPrice: number;
  status: OrderStatus;
  statusNote?: string;
  thumbnailUrl: string;
  hasReview: boolean;
}

interface ApiMyBooking {
  id: string;
  bookingCode: string;
  totalPrice: string | number;
  status: OrderStatus;
  tourSchedule: {
    departureDate: string;
    tour: { id: string; name: string; thumbnailUrl: string | null };
  };
  details: { id: string }[];
  hasReview: boolean;
  paymentProof: { reviewStatus: 'pending' | 'approved' | 'rejected' } | null;
}

/** Ghi chú dưới nhãn trạng thái cho đơn chờ duyệt, theo tình trạng biên lai (FR-23). */
const pendingNote = (proof: ApiMyBooking['paymentProof']): string => {
  if (!proof) return 'Chưa gửi biên lai — bấm "Thanh toán ngay" để chuyển khoản và tải biên lai.';
  if (proof.reviewStatus === 'rejected')
    return 'Biên lai không hợp lệ — vui lòng bấm "Thanh toán ngay" và tải lại ảnh biên lai khác.';
  return 'Đã gửi biên lai, đang chờ nhân viên kiểm tra.';
};

const STATUS_BADGE: Record<
  OrderStatus,
  { label: string; bg: string; text: string; dotBg: string }
> = {
  pending: {
    label: 'Chờ duyệt',
    bg: 'bg-[#FFF7E6]',
    text: 'text-[#B45309]',
    dotBg: 'bg-[#F6A609]',
  },
  confirmed: {
    label: 'Đã xác nhận',
    bg: 'bg-[#E8F7EC]',
    text: 'text-[#2E9E52]',
    dotBg: 'bg-[#2E9E52]',
  },
  rejected: {
    label: 'Từ chối',
    bg: 'bg-[#FDEAEA]',
    text: 'text-[#D6372F]',
    dotBg: 'bg-[#D6372F]',
  },
  cancelled: {
    label: 'Đã hủy',
    bg: 'bg-[#FDEAEA]',
    text: 'text-[#D6372F]',
    dotBg: 'bg-[#D6372F]',
  },
  completed: {
    label: 'Hoàn thành',
    bg: 'bg-[#EAF4FF]',
    text: 'text-[#1A73C7]',
    dotBg: 'bg-[#1A73C7]',
  },
};

const formatPrice = (price: number) => `${price.toLocaleString('vi-VN')}đ`;
const PAGE_SIZE = 5;

export function BookingHistoryList() {
  const [filter, setFilter] = useState<'all' | OrderStatus>('all');
  const [page, setPage] = useState(1);
  const [bookings, setBookings] = useState<BookingHistoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  const mapBookings = (res: ApiMyBooking[]): BookingHistoryItem[] =>
    res.map((b) => ({
      id: b.id,
      tourId: b.tourSchedule.tour.id,
      tourName: b.tourSchedule.tour.name,
      bookingCode: b.bookingCode,
      departureDate: formatDateVN(b.tourSchedule.departureDate),
      guests: b.details.length,
      totalPrice: Number(b.totalPrice),
      status: b.status,
      statusNote: b.status === 'pending' ? pendingNote(b.paymentProof) : undefined,
      thumbnailUrl: resolveImageSrc(b.tourSchedule.tour.thumbnailUrl),
      hasReview: b.hasReview,
    }));

  useEffect(() => {
    let cancelled = false;
    apiFetch<ApiMyBooking[]>('/bookings/me')
      .then((res) => {
        if (cancelled) return;
        setBookings(mapBookings(res));
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err instanceof ApiError ? err.message : 'Không tải được lịch sử đặt tour');
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const counts = useMemo(
    () => ({
      all: bookings.length,
      pending: bookings.filter((b) => b.status === 'pending').length,
      confirmed: bookings.filter((b) => b.status === 'confirmed').length,
      rejected: bookings.filter((b) => b.status === 'rejected').length,
      cancelled: bookings.filter((b) => b.status === 'cancelled').length,
      completed: bookings.filter((b) => b.status === 'completed').length,
    }),
    [bookings],
  );

  const filteredBookings = useMemo(() => {
    if (filter === 'all') return bookings;
    return bookings.filter((b) => b.status === filter);
  }, [bookings, filter]);

  const totalPages = Math.max(1, Math.ceil(filteredBookings.length / PAGE_SIZE));
  const pagedBookings = useMemo(
    () => filteredBookings.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
    [filteredBookings, page],
  );

  const handleCancel = async (bookingId: string) => {
    if (!confirm('Bạn chắc chắn muốn hủy đơn đặt tour này?')) return;
    setCancellingId(bookingId);
    try {
      await apiFetch(`/bookings/${bookingId}/cancel`, { method: 'PATCH' });
      setBookings((prev) =>
        prev.map((b) => (b.id === bookingId ? { ...b, status: 'cancelled', statusNote: undefined } : b)),
      );
    } catch (err) {
      alert(err instanceof ApiError ? err.message : 'Hủy đơn thất bại, vui lòng thử lại.');
      // Đơn có thể đã được nhân viên xử lý trước đó: tải lại để hiển thị đúng trạng thái hiện tại.
      try {
        setBookings(mapBookings(await apiFetch<ApiMyBooking[]>('/bookings/me')));
      } catch {
        /* giữ nguyên danh sách hiện tại */
      }
    } finally {
      setCancellingId(null);
    }
  };

  const tabs: { key: 'all' | OrderStatus; label: string; count: number }[] = [
    { key: 'all', label: 'Tất cả', count: counts.all },
    { key: 'pending', label: 'Chờ duyệt', count: counts.pending },
    { key: 'confirmed', label: 'Đã xác nhận', count: counts.confirmed },
    { key: 'rejected', label: 'Từ chối', count: counts.rejected },
    { key: 'cancelled', label: 'Đã hủy', count: counts.cancelled },
    { key: 'completed', label: 'Hoàn thành', count: counts.completed },
  ];

  return (
    <div className="space-y-5">
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EAF4FF] text-[#1A73C7]">
          <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
            <path d="M7 2v2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-2V2h-2v2H9V2H7Zm12 8H5v10h14V10Z" />
          </svg>
        </span>
        <div>
          <h2 className="text-xl font-bold text-[#15355E]">Lịch sử đặt tour</h2>
          <p className="text-xs text-[#777777]">
            Theo dõi và quản lý các đơn đặt tour của bạn
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {tabs.map((tab) => {
          const active = filter === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => {
                setFilter(tab.key);
                setPage(1);
              }}
              className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                active
                  ? 'bg-[#F97316] text-white shadow-xs'
                  : 'border border-slate-200 bg-white text-[#15355E] hover:bg-slate-50'
              }`}
            >
              {tab.label} ({tab.count})
            </button>
          );
        })}
      </div>

      {isLoading && (
        <div className="rounded-xl border border-slate-100 bg-white py-10 text-center text-sm text-[#555555]">
          Đang tải lịch sử đặt tour...
        </div>
      )}
      {error && (
        <div className="rounded-xl border border-[#FDEAEA] bg-[#FDEAEA] py-10 text-center text-sm text-[#D6372F]">
          {error}
        </div>
      )}
      {!isLoading && !error && filteredBookings.length === 0 && (
        <div className="rounded-xl border border-slate-100 bg-white py-10 text-center text-sm text-[#777777]">
          Bạn chưa có đơn đặt tour nào.
        </div>
      )}

      <div className="space-y-3">
        {pagedBookings.map((booking) => {
          const badge = STATUS_BADGE[booking.status];
          return (
            <article
              key={booking.id}
              className="grid grid-cols-1 items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs md:grid-cols-[120px_1.5fr_auto_1fr_auto]"
            >
              <div className="relative h-20 overflow-hidden rounded-xl bg-slate-100">
                <Image
                  src={booking.thumbnailUrl}
                  alt={booking.tourName}
                  fill
                  unoptimized
                  sizes="120px"
                  className="object-cover"
                />
              </div>

              <div>
                <h3 className="text-sm font-bold text-[#15355E]">
                  {booking.tourName}
                </h3>
                <p className="mt-1 text-xs text-[#777777]">
                  Mã đơn:{' '}
                  <span className="font-semibold text-[#15355E]">
                    {booking.bookingCode}
                  </span>
                </p>
                <div className="mt-1.5 flex flex-wrap items-center gap-4 text-xs text-[#555555]">
                  <span className="flex items-center gap-1">
                    <svg className="h-3.5 w-3.5 text-[#1A73C7]" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M7 2v2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-2V2h-2v2H9V2H7Zm12 8H5v10h14V10Z" />
                    </svg>
                    <span>Khởi hành: {booking.departureDate}</span>
                  </span>
                  <span className="flex items-center gap-1">
                    <svg className="h-3.5 w-3.5 text-[#15355E]" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5s-3 1.34-3 3 1.34 3 3 3Zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5 5 6.34 5 8s1.34 3 3 3Zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5Z" />
                    </svg>
                    <span>{booking.guests} khách</span>
                  </span>
                </div>
              </div>

              <div className="md:border-x md:border-slate-100 md:px-5">
                <p className="text-lg font-extrabold text-[#F97316]">
                  {formatPrice(booking.totalPrice)}
                </p>
              </div>

              <div>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${badge.bg} ${badge.text}`}
                >
                  <span className={`h-2 w-2 rounded-full ${badge.dotBg}`} />
                  <span>{badge.label}</span>
                </span>
                {booking.statusNote && (
                  <p data-testid="booking-status-note" className="mt-1 max-w-[220px] text-[11px] text-[#777777]">
                    {booking.statusNote}
                  </p>
                )}
              </div>

              <div className="flex flex-col items-end gap-1.5 text-right">
                {booking.status === 'pending' && (
                  <Link
                    href={`/thanh-toan/${booking.id}`}
                    className="inline-flex items-center gap-1 rounded-lg bg-[#F97316] px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-[#ea660c]"
                  >
                    <span>Thanh toán ngay</span>
                    <span>→</span>
                  </Link>
                )}
                {booking.status === 'pending' && (
                  <button
                    type="button"
                    disabled={cancellingId === booking.id}
                    onClick={() => handleCancel(booking.id)}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#D6372F] px-4 py-2 text-xs font-bold text-[#D6372F] transition-colors hover:bg-[#FDEAEA] disabled:opacity-50"
                  >
                    <span>{cancellingId === booking.id ? 'Đang hủy...' : 'Hủy đơn'}</span>
                  </button>
                )}
                {booking.status === 'completed' && booking.hasReview && (
                  <span className="px-1 text-xs font-semibold text-[#777777]">Đã đánh giá</span>
                )}
                {booking.status === 'completed' && !booking.hasReview && (
                  <Link
                    href={`/danh-gia/${booking.id}`}
                    className="inline-flex items-center gap-1 rounded-lg bg-[#F6A609] px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-[#dc940a]"
                  >
                    <span>Viết đánh giá</span>
                    <span>→</span>
                  </Link>
                )}
                <Link
                  href={`/tours/${booking.tourId}`}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-4 py-2 text-xs font-bold text-[#15355E] transition-colors hover:bg-slate-50"
                >
                  <span>Xem chi tiết</span>
                  <span>→</span>
                </Link>
              </div>
            </article>
          );
        })}
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-2 text-xs">
          <button
            type="button"
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="flex h-8 w-8 items-center justify-center rounded-md border border-slate-200 bg-white text-[#555555] hover:bg-slate-50"
          >
            ‹
          </button>
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((num) => (
            <button
              key={num}
              type="button"
              onClick={() => setPage(num)}
              className={`h-8 w-8 rounded-md font-semibold ${
                page === num
                  ? 'bg-[#1A73C7] text-white'
                  : 'border border-slate-200 bg-white text-[#555555] hover:bg-slate-50'
              }`}
            >
              {num}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="flex h-8 w-8 items-center justify-center rounded-md border border-slate-200 bg-white text-[#555555] hover:bg-slate-50"
          >
            ›
          </button>
        </div>
      )}
    </div>
  );
}
