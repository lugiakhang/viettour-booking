'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { apiFetch, ApiError } from '@/lib/api';
import { resolveImageSrc } from '@/lib/tour-adapter';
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
  hasReview: boolean;
}

export function ReviewPageClient({ bookingId }: { bookingId: string }) {
  const router = useRouter();
  const { user, isLoading: isAuthLoading } = useAuth();
  const [booking, setBooking] = useState<BookingSummary | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [hasReview, setHasReview] = useState(false);

  useEffect(() => {
    if (isAuthLoading) return;
    if (!user) {
      router.push(`/dang-nhap?redirect=${encodeURIComponent(`/danh-gia/${bookingId}`)}`);
      return;
    }

    let cancelled = false;
    apiFetch<ApiBookingDetail>(`/bookings/${bookingId}`)
      .then((res) => {
        if (cancelled) return;
        setHasReview(res.hasReview);
        setBooking({
          id: res.id,
          tourId: '',
          tourName: res.tourSchedule.tour.name,
          bookingCode: res.bookingCode,
          departureDate: new Date(res.tourSchedule.departureDate).toLocaleDateString('vi-VN'),
          guests: res.details.length,
          totalPrice: Number(res.totalPrice),
          status: res.status as BookingSummary['status'],
          thumbnailUrl: resolveImageSrc(res.tourSchedule.tour.thumbnailUrl),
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

  if (hasReview) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-[#555555] shadow-sm">
        <p className="font-semibold text-[#15355E]">Bạn đã đánh giá đơn đặt tour này rồi.</p>
        <Link href="/profile/bookings" className="mt-3 inline-block font-semibold text-[#1A73C7] hover:underline">
          Về lịch sử đặt tour
        </Link>
      </div>
    );
  }

  return <ReviewForm booking={booking} bookingId={bookingId} />;
}
