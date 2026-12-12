'use client';

import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { apiFetch, ApiError } from '@/lib/api';
import { AdminBookingsFilterBar } from '@/components/admin-bookings/AdminBookingsFilterBar';
import {
  AdminBookingsTable,
  type AdminBookingItem,
} from '@/components/admin-bookings/AdminBookingsTable';
import { BookingProofModal } from '@/components/admin-bookings/BookingProofModal';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000';

interface BookingApiResponse {
  id: string;
  bookingCode: string;
  totalPrice: string | number;
  status: AdminBookingItem['status'];
  user: { fullName: string; phone: string | null } | null;
  tourSchedule: { departureDate: string; tour: { name: string } } | null;
  details: { id: string }[];
  paymentProof: { imageUrl: string } | null;
}

const formatDate = (iso: string) => new Date(iso).toLocaleDateString('vi-VN');

export default function AdminBookingsPage() {
  const searchParams = useSearchParams();
  const [bookings, setBookings] = useState<AdminBookingItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState(searchParams.get('status') ?? '');
  const [viewing, setViewing] = useState<AdminBookingItem | null>(null);

  const loadBookings = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await apiFetch<BookingApiResponse[]>('/bookings');
      setBookings(
        res.map((b) => ({
          id: b.id,
          bookingCode: b.bookingCode,
          tourName: b.tourSchedule?.tour.name ?? '—',
          bookerName: b.user?.fullName ?? '—',
          bookerPhone: b.user?.phone ?? '—',
          departureDate: b.tourSchedule ? formatDate(b.tourSchedule.departureDate) : '—',
          guests: b.details.length,
          totalPrice: Number(b.totalPrice),
          status: b.status,
          paymentProofUrl: b.paymentProof ? `${API_BASE_URL}${b.paymentProof.imageUrl}` : null,
        })),
      );
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Không tải được danh sách đơn đặt tour');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadBookings();
  }, []);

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

  const updateStatus = async (id: string, nextStatus: 'confirmed' | 'rejected') => {
    try {
      await apiFetch(`/bookings/${id}/status`, { method: 'PATCH', body: { status: nextStatus } });
      setBookings((prev) => prev.map((b) => (b.id === id ? { ...b, status: nextStatus } : b)));
      setViewing(null);
    } catch (err) {
      alert(err instanceof ApiError ? err.message : 'Cập nhật trạng thái đơn thất bại');
    }
  };

  const handleApprove = (id: string) => updateStatus(id, 'confirmed');
  const handleReject = (id: string) => updateStatus(id, 'rejected');

  const pendingCount = bookings.filter((b) => b.status === 'pending').length;

  return (
    <div className="space-y-5">
      {error && (
        <div className="rounded-xl border border-[#FDEAEA] bg-[#FFF5F5] px-4 py-3 text-xs font-semibold text-[#D6372F]">
          {error}
        </div>
      )}

      <div className="flex items-center gap-2 rounded-2xl border border-[#FFF3E0] bg-[#FFFBF2] px-4 py-3 text-xs font-semibold text-[#9a6b00]">
        <svg className="h-4 w-4 shrink-0 text-[#F6A609]" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 2 1 21h22L12 2Zm0 6a1.1 1.1 0 0 1 1.1 1.1v5a1.1 1.1 0 1 1-2.2 0v-5A1.1 1.1 0 0 1 12 8Zm0 8.6a1.2 1.2 0 1 1 0 2.4 1.2 1.2 0 0 1 0-2.4Z" />
        </svg>
        Có {pendingCount} đơn đang chờ duyệt — kiểm tra ảnh biên lai trước khi xác nhận.
      </div>

      <AdminBookingsFilterBar
        search={search}
        status={status}
        onSearchChange={setSearch}
        onStatusChange={setStatus}
      />

      {isLoading ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-[#777777]">
          Đang tải danh sách đơn...
        </div>
      ) : (
        <AdminBookingsTable
          bookings={filtered}
          onViewProof={setViewing}
          onApprove={handleApprove}
          onReject={handleReject}
        />
      )}

      {viewing && (
        <BookingProofModal
          booking={viewing}
          onClose={() => setViewing(null)}
          onApprove={handleApprove}
          onReject={handleReject}
        />
      )}
    </div>
  );
}
