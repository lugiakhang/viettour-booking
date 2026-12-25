'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { apiFetch, ApiError } from '@/lib/api';
import { resolveImageSrc } from '@/lib/tour-adapter';
import { useAuth } from '@/lib/auth-context';
import { formatDateVN } from '@/components/admin-bookings/format';
import type { BookingSummary } from '@/types/booking';
import { PaymentOrderSummary } from './PaymentOrderSummary';
import { PaymentQrSection, type PaymentQrBankInfo } from './PaymentQrSection';
import { PaymentUploadProof } from './PaymentUploadProof';


type ProofStatus = 'pending' | 'approved' | 'rejected';

interface ApiBookingDetail {
  id: string;
  bookingCode: string;
  totalPrice: string | number;
  status: string;
  user: { fullName: string; email: string; phone: string | null };
  contactName: string | null;
  contactPhone: string | null;
  contactEmail: string | null;
  paymentProof: { reviewStatus: ProofStatus } | null;
  tourSchedule: {
    departureDate: string;
    tour: { name: string; thumbnailUrl: string | null };
  };
  details: { id: string }[];
}

const NON_PENDING_NOTICE: Record<string, string> = {
  confirmed: 'Đơn này đã được xác nhận. Bạn không cần thanh toán hoặc tải thêm biên lai.',
  completed: 'Đơn này đã hoàn thành. Bạn không cần thanh toán hoặc tải thêm biên lai.',
  rejected: 'Đơn này đã bị từ chối nên không thể thanh toán hay tải biên lai.',
  cancelled: 'Đơn này đã được hủy nên không thể thanh toán hay tải biên lai.',
};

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
  const [orderStatus, setOrderStatus] = useState<string>('pending');
  const [proofStatus, setProofStatus] = useState<ProofStatus | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isAuthLoading) return;
    if (!user) {
      router.push(`/dang-nhap?redirect=${encodeURIComponent(`/thanh-toan/${bookingId}`)}`);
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
          departureDate: formatDateVN(bookingRes.tourSchedule.departureDate),
          guests: bookingRes.details.length,
          totalPrice: Number(bookingRes.totalPrice),
          status: bookingRes.status as BookingSummary['status'],
          thumbnailUrl: resolveImageSrc(bookingRes.tourSchedule.tour.thumbnailUrl),
          // Đơn cũ không lưu thông tin người đặt thì lấy theo tài khoản.
          bookerName: bookingRes.contactName ?? bookingRes.user.fullName,
          bookerPhone: bookingRes.contactPhone ?? bookingRes.user.phone ?? '',
          bookerEmail: bookingRes.contactEmail ?? bookingRes.user.email,
          bankName: qrRes.bankInfo.bankId,
          bankAccountNumber: qrRes.bankInfo.accountNo,
          bankAccountName: qrRes.bankInfo.accountName,
          transferContent: qrRes.bankInfo.content,
        });
        setQr(qrRes);
        setOrderStatus(bookingRes.status);
        setProofStatus(bookingRes.paymentProof?.reviewStatus ?? null);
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

  const isPendingOrder = orderStatus === 'pending';

  return (
    <section className="mx-auto w-full max-w-[1440px] px-4 py-8 sm:px-8 lg:px-12">
      <h1 className="text-xl font-bold text-[#15355E] sm:text-2xl">Thanh toán đơn đặt tour</h1>
      <p className="mt-1 text-sm text-[#777777]">
        Hoàn tất chuyển khoản và tải ảnh biên lai để nhân viên xác nhận đơn hàng.
      </p>

      {!isPendingOrder && (
        <div
          role="status"
          data-testid="payment-order-closed"
          className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#FFE2B3] bg-[#FFFBF2] px-4 py-3 text-sm font-semibold text-[#9a6b00]"
        >
          <span>{NON_PENDING_NOTICE[orderStatus] ?? 'Đơn này không còn ở trạng thái chờ thanh toán.'}</span>
          <Link href="/profile/bookings" className="text-[#1A73C7] hover:underline">
            Xem lịch sử đặt tour
          </Link>
        </div>
      )}

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[1fr_1fr] lg:items-start">
        <div className="space-y-6">
          <PaymentOrderSummary booking={booking} />
          {isPendingOrder && (
            <PaymentUploadProof
              bookingId={bookingId}
              proofStatus={proofStatus}
              onUploaded={() => setProofStatus('pending')}
            />
          )}
        </div>
        {isPendingOrder && (
          <PaymentQrSection bookingCode={qr.bookingCode} qrDataUrl={qr.qrDataUrl} bankInfo={qr.bankInfo} />
        )}
      </div>
    </section>
  );
}
