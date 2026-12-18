'use client';

import { useEffect, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import type { TourDetail } from '@/types/tour';
import { apiFetch, ApiError } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import { BookingStepper } from './BookingStepper';
import { ScheduleSummaryCard } from './ScheduleSummaryCard';
import { PassengerCountSection } from './PassengerCountSection';
import { BookerInfoSection, type BookerInfo } from './BookerInfoSection';
import {
  PassengersListSection,
  type PassengerRow,
} from './PassengersListSection';
import { OrderSummarySidebar } from './OrderSummarySidebar';

interface TourBookingClientProps {
  tour: TourDetail;
}

function buildInitialPassengers(adults: number, childrenCount: number): PassengerRow[] {
  const rows: PassengerRow[] = [];
  for (let i = 0; i < adults; i += 1) {
    rows.push({ id: `p-a-${i + 1}`, fullName: '', dob: '', type: 'adult' });
  }
  for (let i = 0; i < childrenCount; i += 1) {
    rows.push({ id: `p-c-${i + 1}`, fullName: '', dob: '', type: 'child' });
  }
  return rows;
}

interface CreateBookingResponse {
  id: string;
}

export function TourBookingClient({ tour }: TourBookingClientProps) {
  const router = useRouter();
  const { user, isLoading: isAuthLoading } = useAuth();
  const searchParams = useSearchParams();
  // Lịch đã qua không đặt được: chỉ cho chọn các lịch từ hôm nay trở đi.
  const bookableSchedules = tour.schedules.filter((s) => !s.isPast);
  const requestedScheduleId = searchParams.get('scheduleId');
  const initialScheduleId = bookableSchedules.some((s) => s.id === requestedScheduleId)
    ? (requestedScheduleId as string)
    : (bookableSchedules[0]?.id ?? '');
  const initialAdults = Math.max(1, Number(searchParams.get('adults') ?? 2));
  const initialChildren = Math.max(0, Number(searchParams.get('children') ?? 0));

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [selectedScheduleId, setSelectedScheduleId] = useState(initialScheduleId);
  const [adults, setAdults] = useState(initialAdults);
  const [childrenCount, setChildrenCount] = useState(initialChildren);
  const [infants, setInfants] = useState(0);
  const [booker, setBooker] = useState<BookerInfo>({
    fullName: '',
    phone: '',
    email: '',
  });
  const [passengers, setPassengers] = useState<PassengerRow[]>(() =>
    buildInitialPassengers(initialAdults, initialChildren),
  );
  const [note, setNote] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [createdBookingId, setCreatedBookingId] = useState<string | null>(null);

  useEffect(() => {
    if (!isAuthLoading && !user) {
      router.push(`/dang-nhap?redirect=/tours/${tour.id}/book`);
    }
  }, [isAuthLoading, user, router, tour.id]);

  const activeSchedule =
    bookableSchedules.find((s) => s.id === selectedScheduleId) ?? bookableSchedules[0];

  const handleUpdateCount = (type: 'adult' | 'child' | 'infant', next: number) => {
    const nextAdults = type === 'adult' ? next : adults;
    const nextChildren = type === 'child' ? next : childrenCount;
    const nextInfants = type === 'infant' ? next : infants;

    if (type === 'adult') setAdults(next);
    if (type === 'child') setChildrenCount(next);
    if (type === 'infant') setInfants(next);

    const targetCount = Math.max(1, nextAdults + nextChildren + nextInfants);
    setPassengers((prev) => {
      if (prev.length === targetCount) return prev;
      if (prev.length < targetCount) {
        const extra: PassengerRow[] = Array.from(
          { length: targetCount - prev.length },
          (_, i) => ({
            id: `p-${Date.now()}-${i}`,
            fullName: '',
            dob: '',
            type,
          }),
        );
        return [...prev, ...extra];
      }
      return prev.slice(0, targetCount);
    });
  };

  const handleUpdatePassenger = (
    id: string,
    field: 'fullName' | 'dob',
    value: string,
  ) => {
    setPassengers((prev) =>
      prev.map((row) => (row.id === id ? { ...row, [field]: value } : row)),
    );
  };

  const handleAddPassenger = () => {
    setAdults((v) => v + 1);
    setPassengers((prev) => [
      ...prev,
      { id: `p-${Date.now()}`, fullName: '', dob: '', type: 'adult' },
    ]);
  };

  const handleRemovePassenger = (id: string) => {
    if (passengers.length <= 1) return;
    const target = passengers.find((p) => p.id === id);
    if (target?.type === 'child' && childrenCount > 0) setChildrenCount((v) => v - 1);
    else if (target?.type === 'infant' && infants > 0) setInfants((v) => v - 1);
    else if (adults > 1) setAdults((v) => v - 1);
    setPassengers((prev) => prev.filter((row) => row.id !== id));
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setStep(2);
  };

  const handleConfirmBooking = async () => {
    if (!activeSchedule) return;
    setIsSubmitting(true);
    setSubmitError(null);
    try {
      const res = await apiFetch<CreateBookingResponse>('/bookings', {
        method: 'POST',
        body: {
          tourScheduleId: activeSchedule.id,
          note: note || undefined,
          details: passengers.map((p) => ({
            passengerName: p.fullName || booker.fullName,
            passengerDob: p.dob || undefined,
            passengerType: p.type,
          })),
        },
      });
      setCreatedBookingId(res.id);
      setStep(3);
    } catch (err) {
      setSubmitError(err instanceof ApiError ? err.message : 'Không tạo được đơn đặt tour, vui lòng thử lại');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (tour.status === 'inactive' || bookableSchedules.length === 0) {
    return (
      <div className="mx-auto w-full max-w-[720px] px-4 py-16 text-center">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <h2 className="text-lg font-bold text-[#15355E]">
            {tour.status === 'inactive' ? 'Tour tạm ngừng bán' : 'Chưa có lịch khởi hành'}
          </h2>
          <p className="mt-2 text-sm text-[#555555]">
            {tour.status === 'inactive'
              ? 'Tour này hiện chưa nhận đặt chỗ. Vui lòng chọn tour khác hoặc liên hệ hotline 1900 1234.'
              : 'Tour này chưa có lịch khởi hành sắp tới để đặt. Vui lòng quay lại sau hoặc liên hệ hotline 1900 1234.'}
          </p>
          <Link
            href="/tours"
            className="mt-5 inline-block rounded-xl bg-[#F97316] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#ea660c]"
          >
            Xem các tour khác
          </Link>
        </div>
      </div>
    );
  }

  return (
    <>
      <BookingStepper currentStep={step} />

      <div className="mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_340px] lg:items-start">
          {step === 1 ? (
            <form
              onSubmit={handleSubmit}
              className="space-y-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
            >
              <ScheduleSummaryCard
                tourName={tour.name}
                thumbnailUrl={tour.thumbnailUrl}
                schedules={bookableSchedules}
                selectedScheduleId={selectedScheduleId}
                onScheduleChange={setSelectedScheduleId}
              />

              <PassengerCountSection
                adults={adults}
                childrenCount={childrenCount}
                infants={infants}
                onUpdateCount={handleUpdateCount}
              />

              <BookerInfoSection value={booker} onChange={setBooker} />

              <PassengersListSection
                passengers={passengers}
                note={note}
                onUpdatePassenger={handleUpdatePassenger}
                onAddPassenger={handleAddPassenger}
                onRemovePassenger={handleRemovePassenger}
                onNoteChange={setNote}
              />

              <button
                type="submit"
                className="w-full rounded-xl bg-[#F97316] py-3.5 text-sm font-bold text-white shadow transition-colors hover:bg-[#ea660c]"
              >
                Tiếp tục →
              </button>
            </form>
          ) : (
            <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-bold text-[#15355E]">
                Xác nhận thông tin đặt tour
              </h2>
              <div className="rounded-xl bg-[#F8FAFC] p-4 text-sm space-y-1.5">
                <p>
                  <span className="font-semibold text-[#555555]">Người đặt:</span>{' '}
                  <span className="font-bold text-[#15355E]">{booker.fullName}</span>
                </p>
                <p>
                  <span className="font-semibold text-[#555555]">Số điện thoại:</span>{' '}
                  {booker.phone}
                </p>
                <p>
                  <span className="font-semibold text-[#555555]">Email:</span>{' '}
                  {booker.email}
                </p>
                <p>
                  <span className="font-semibold text-[#555555]">Số hành khách:</span>{' '}
                  {passengers.length} khách
                </p>
              </div>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-[#15355E] hover:bg-slate-50"
                >
                  ← Quay lại chỉnh sửa
                </button>
                <button
                  type="button"
                  onClick={handleConfirmBooking}
                  disabled={isSubmitting}
                  className="flex-1 rounded-xl bg-[#F97316] py-2.5 text-sm font-bold text-white hover:bg-[#ea660c] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isSubmitting ? 'Đang tạo đơn...' : 'Xác nhận & Chuyển sang thanh toán →'}
                </button>
              </div>
              {submitError && (
                <p className="rounded-lg bg-[#FDEAEA] px-3 py-2 text-xs font-semibold text-[#D6372F]">
                  {submitError}
                </p>
              )}
              {step === 3 && createdBookingId && (
                <div className="space-y-3 rounded-xl bg-[#E8F7EC] p-4 text-xs font-semibold text-[#2E9E52]">
                  <p>Đơn đặt tour đã được tạo thành công — tiếp tục để lấy mã QR chuyển khoản.</p>
                  <Link
                    href={`/thanh-toan/${createdBookingId}`}
                    className="inline-flex items-center gap-1 rounded-lg bg-[#2E9E52] px-4 py-2 text-white transition-colors hover:bg-[#268145]"
                  >
                    <span>Đến trang thanh toán</span>
                    <span>→</span>
                  </Link>
                </div>
              )}
            </div>
          )}

          <OrderSummarySidebar
            tour={tour}
            schedule={activeSchedule}
            adults={adults}
            childrenCount={childrenCount}
            infants={infants}
          />
        </div>
      </div>
    </>
  );
}
