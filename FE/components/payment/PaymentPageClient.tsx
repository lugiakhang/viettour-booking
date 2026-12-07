'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { apiFetch, ApiError } from '@/lib/api';
import { FALLBACK_THUMBNAIL } from '@/lib/tour-adapter';
import { useAuth } from '@/lib/auth-context';
import type { BookingSummary } from '@/types/booking';
import { PaymentOrderSummary } from './PaymentOrderSummary';
import { PaymentQrSection, type PaymentQrBankInfo } from './PaymentQrSection';
import { PaymentUploadProof } from './PaymentUploadProof';


interface ApiBookingDetail {
  id: string;
  bookingCode: string;
  totalPrice: string | number;
  status: string;
  user: { fullName: string; email: string; phone: string | null };
  tourSchedule: {
    departureDate: string;
    tour: { name: string; thumbnailUrl: string | null };
  };
  details: { id: string }[];
}

interface ApiPaymentQr {
  bookingId: string;
  bookingCode: string;
  qrDataUrl: string;
  bankInfo: PaymentQrBankInfo;
}

export function PaymentPageClient({ bookingId }: { bookingId: string }) {
  const router = useRouter();
  const { user, isLoading: isAuthLoading } = useAuth();
  const [booking, setBooking] = useState<BookingSummary | null>(null);
  const [qr, setQr] = useState<ApiPaymentQr | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isAuthLoading) return;
    if (!user) {
      router.push(`/dang-nhap?redirect=/thanh-toan/${bookingId}`);
      return;
    }

    let cancelled = false;
    Promise.all([
      apiFetch<ApiBookingDetail>(`/bookings/${bookingId}`),
      apiFetch<ApiPaymentQr>(`/bookings/${bookingId}/payment-qr`),
    ])
      .then(([bookingRes, qrRes]) => {
        if (cancelled) return;
        setBooking({
          id: bookingRes.id,
          tourId: '',
          tourName: bookingRes.tourSchedule.tour.name,
          bookingCode: bookingRes.bookingCode,
          departureDate: new Date(bookingRes.tourSchedule.departureDate).toLocaleDateString('vi-VN'),
          guests: bookingRes.details.length,
          totalPrice: Number(bookingRes.totalPrice),
          status: bookingRes.status as BookingSummary['status'],
          thumbnailUrl: bookingRes.tourSchedule.tour.thumbnailUrl || FALLBACK_THUMBNAIL,
          bookerName: bookingRes.user.fullName,
          bookerPhone: bookingRes.user.phone ?? '',
          bookerEmail: bookingRes.user.email,
          bankName: qrRes.bankInfo.bankId,
          bankAccountNumber: qrRes.bankInfo.accountNo,
          bankAccountName: qrRes.bankInfo.accountName,
          transferContent: qrRes.bankInfo.content,
        });
        setQr(qrRes);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err instanceof ApiError ? err.message : 'Không tải được thông tin thanh toán');
      });

    return () => {
      cancelled = true;
    };
  }, [bookingId, user, isAuthLoading, router]);

  if (error) {
    return (
      <div className="mx-auto w-full max-w-[1440px] px-4 py-16 text-center text-sm font-semibold text-[#D6372F]">
        {error}
      </div>
    );
  }

  if (!booking || !qr) {
    return (
      <div className="mx-auto w-full max-w-[1440px] px-4 py-16 text-center text-sm text-[#555555]">
        Đang tải thông tin thanh toán...
      </div>
    );
  }

  return (
    <section className="mx-auto w-full max-w-[1440px] px-4 py-8 sm:px-8 lg:px-12">
      <h1 className="text-xl font-bold text-[#15355E] sm:text-2xl">Thanh toán đơn đặt tour</h1>
      <p className="mt-1 text-sm text-[#777777]">
        Hoàn tất chuyển khoản và tải ảnh biên lai để nhân viên xác nhận đơn hàng.
      </p>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[1fr_1fr] lg:items-start">
        <div className="space-y-6">
          <PaymentOrderSummary booking={booking} />
          <PaymentUploadProof bookingId={bookingId} />
        </div>
        <PaymentQrSection bookingCode={qr.bookingCode} qrDataUrl={qr.qrDataUrl} bankInfo={qr.bankInfo} />
      </div>
    </section>
  );
}
