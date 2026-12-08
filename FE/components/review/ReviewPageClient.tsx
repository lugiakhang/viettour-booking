'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { apiFetch, ApiError } from '@/lib/api';
import { FALLBACK_THUMBNAIL } from '@/lib/tour-adapter';
import { useAuth } from '@/lib/auth-context';
import type { BookingSummary } from '@/types/booking';
import { ReviewForm } from './ReviewForm';

interface ApiBookingDetail {
  id: string;
  bookingCode: string;
  totalPrice: string | number;
  status: string;
  tourSchedule: {
    departureDate: string;
    tour: { name: string; thumbnailUrl: string | null };
  };
  details: { id: string }[];
}

export function ReviewPageClient({ bookingId }: { bookingId: string }) {
  const router = useRouter();
  const { user, isLoading: isAuthLoading } = useAuth();
  const [booking, setBooking] = useState<BookingSummary | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isAuthLoading) return;
    if (!user) {
      router.push(`/dang-nhap?redirect=/danh-gia/${bookingId}`);
      return;
    }

    let cancelled = false;
    apiFetch<ApiBookingDetail>(`/bookings/${bookingId}`)
      .then((res) => {
        if (cancelled) return;
        setBooking({
          id: res.id,
          tourId: '',
          tourName: res.tourSchedule.tour.name,
          bookingCode: res.bookingCode,
          departureDate: new Date(res.tourSchedule.departureDate).toLocaleDateString('vi-VN'),
          guests: res.details.length,
          totalPrice: Number(res.totalPrice),
          status: res.status as BookingSummary['status'],
          thumbnailUrl: res.tourSchedule.tour.thumbnailUrl || FALLBACK_THUMBNAIL,
          bookerName: '',
          bookerPhone: '',
          bookerEmail: '',
          bankName: '',
          bankAccountNumber: '',
          bankAccountName: '',
          transferContent: '',
        });
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err instanceof ApiError ? err.message : 'Không tải được thông tin đơn đặt tour');
      });

    return () => {
      cancelled = true;
    };
  }, [bookingId, user, isAuthLoading, router]);

  if (error) {
    return <div className="py-16 text-center text-sm font-semibold text-[#D6372F]">{error}</div>;
  }

  if (!booking) {
    return <div className="py-16 text-center text-sm text-[#555555]">Đang tải thông tin đơn đặt tour...</div>;
  }

  return <ReviewForm booking={booking} bookingId={bookingId} />;
}
