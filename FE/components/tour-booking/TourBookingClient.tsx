'use client';

import { useEffect, useLayoutEffect, useRef, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import type { TourDetail } from '@/types/tour';
import { apiFetch, ApiError } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import { isValidVnPhone, passengerDobError } from '@/lib/booking-rules';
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

const TYPE_ORDER: Record<PassengerRow['type'], number> = { adult: 0, child: 1, infant: 2 };
const EMPTY_BOOKER: BookerInfo = { fullName: '', phone: '', email: '' };

const sortByType = (rows: PassengerRow[]) =>
  [...rows].sort((a, b) => TYPE_ORDER[a.type] - TYPE_ORDER[b.type]);

const newRow = (type: PassengerRow['type'], id: string): PassengerRow => ({
  id,
  fullName: '',
  dob: '',
  type,
});

function buildInitialPassengers(adults: number, childrenCount: number): PassengerRow[] {
  return [
    ...Array.from({ length: adults }, (_, i) => newRow('adult', `p-a-${i + 1}`)),
    ...Array.from({ length: childrenCount }, (_, i) => newRow('child', `p-c-${i + 1}`)),
  ];
}

interface CreateBookingResponse {
  id: string;
}

export function TourBookingClient({ tour }: TourBookingClientProps) {
  // Chọn lại lịch/số khách ở trang tour thì form dựng lại theo URL mới (Next giữ lại trang đã rời đi).
  const query = useSearchParams().toString();
  return <BookingForm key={`${tour.id}?${query}`} tour={tour} />;
}

function BookingForm({ tour }: TourBookingClientProps) {
  const router = useRouter();
  const { user, isLoading: isAuthLoading } = useAuth();
  const searchParams = useSearchParams();
  // Lịch đã qua không đặt được: chỉ cho chọn các lịch từ hôm nay trở đi.
  const bookableSchedules = tour.schedules.filter((s) => !s.isPast);
  const requestedScheduleId = searchParams.get('scheduleId');
  const initialScheduleId = bookableSchedules.some((s) => s.id === requestedScheduleId)
    ? (requestedScheduleId as string)
    : (bookableSchedules[0]?.id ?? '');
  const initialAdults = Math.max(1, Math.floor(Number(searchParams.get('adults') ?? 2)) || 1);
  const initialChildren = Math.max(0, Math.floor(Number(searchParams.get('children') ?? 0)) || 0);

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [selectedScheduleId, setSelectedScheduleId] = useState(initialScheduleId);
  const [booker, setBooker] = useState<BookerInfo>(EMPTY_BOOKER);
  // Danh sách hành khách là nguồn duy nhất: số người lớn/trẻ em/em bé đều đếm từ đây.
  const [passengers, setPassengers] = useState<PassengerRow[]>(() =>
    buildInitialPassengers(initialAdults, initialChildren),
  );
  const [note, setNote] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  // Khóa gửi bằng ref: bấm đúp nhanh hơn React vẽ lại nút vẫn chỉ tạo 1 đơn.
  const submittingRef = useRef(false);
  const createdRef = useRef(false);

  const countOf = (type: PassengerRow['type']) => passengers.filter((p) => p.type === type).length;
  const adults = countOf('adult');
  const childrenCount = countOf('child');
  const infants = countOf('infant');

  // Next giữ lại trang đã rời đi (Activity): tạo đơn xong thì xóa form để quay lại không gửi trùng được.
  useLayoutEffect(
    () => () => {
      if (!createdRef.current) return;
      createdRef.current = false;
      submittingRef.current = false;
      setStep(1);
      setBooker(EMPTY_BOOKER);
      setPassengers(buildInitialPassengers(1, 0));
      setNote('');
      setIsSubmitting(false);
    },
    [],
  );

  // Đổi bước thì cuộn lên đầu (điện thoại đang đứng ở cuối form dài sẽ không thấy khung xác nhận).
  const previousStep = useRef(step);
  useEffect(() => {
    if (previousStep.current === step) return;
    previousStep.current = step;
    window.scrollTo({ top: 0 });
  }, [step]);

  const query = searchParams.toString();
  useEffect(() => {
    if (!isAuthLoading && !user) {
      // Giữ cả lịch và số khách đã chọn để đăng nhập xong quay lại đúng chỗ.
      const target = `/tours/${tour.id}/book${query ? `?${query}` : ''}`;
      router.push(`/dang-nhap?redirect=${encodeURIComponent(target)}`);
    }
  }, [isAuthLoading, user, router, tour.id, query]);

  const activeSchedule =
    bookableSchedules.find((s) => s.id === selectedScheduleId) ?? bookableSchedules[0];
  const availableSeats = activeSchedule?.availableSeats ?? 0;
  const seatError =
    availableSeats === 0
      ? 'Lịch khởi hành này đã hết chỗ, vui lòng chọn lịch khác.'
      : adults + childrenCount > availableSeats
        ? `Lịch khởi hành chỉ còn ${availableSeats} chỗ, vui lòng giảm số khách (em bé không tính chỗ).`
        : null;

  const handleUpdateCount = (type: PassengerRow['type'], next: number) => {
    setSubmitError(null);
    setPassengers((prev) => {
      const current = prev.filter((p) => p.type === type).length;
      const target = Math.max(type === 'adult' ? 1 : 0, next);
      if (target > current) {
        const extra = Array.from({ length: target - current }, (_, i) =>
          newRow(type, `p-${Date.now()}-${i}`),
        );
        return sortByType([...prev, ...extra]);
      }
      // Giảm thì bỏ các dòng cuối CÙNG LOẠI.
      let toRemove = current - target;
      return prev
        .slice()
        .reverse()
        .filter((p) => !(p.type === type && toRemove-- > 0))
        .reverse();
    });
  };

  const handleUpdatePassenger = (
    id: string,
    field: 'fullName' | 'dob',
    value: string,
  ) => {
    setSubmitError(null);
    setPassengers((prev) =>
      prev.map((row) => (row.id === id ? { ...row, [field]: value } : row)),
    );
  };

  const handleAddPassenger = () => handleUpdateCount('adult', adults + 1);

  const handleRemovePassenger = (id: string) => {
    setSubmitError(null);
    setPassengers((prev) => {
      const target = prev.find((p) => p.id === id);
      const lastAdult = target?.type === 'adult' && prev.filter((p) => p.type === 'adult').length <= 1;
      return lastAdult ? prev : prev.filter((row) => row.id !== id);
    });
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!activeSchedule || seatError) return;
    const departure = activeSchedule.departureDate.slice(0, 10);
    const error = !isValidVnPhone(booker.phone)
      ? 'Số điện thoại người đặt không hợp lệ (ví dụ 0912 345 678).'
      : passengers
          .map((p) => passengerDobError(p.fullName.trim(), p.dob, p.type, departure))
          .find(Boolean);
    setSubmitError(error ?? null);
    if (!error) setStep(2);
  };

  const handleConfirmBooking = async () => {
    if (!activeSchedule || submittingRef.current) return;
    submittingRef.current = true;
    setIsSubmitting(true);
    setSubmitError(null);
    try {
      const res = await apiFetch<CreateBookingResponse>('/bookings', {
        method: 'POST',
        body: {
          tourScheduleId: activeSchedule.id,
          note: note || undefined,
          contactName: booker.fullName,
          contactPhone: booker.phone,
          contactEmail: booker.email,
          details: passengers.map((p) => ({
            passengerName: p.fullName || booker.fullName,
            passengerDob: p.dob || undefined,
            passengerType: p.type,
          })),
        },
      });
      createdRef.current = true;
      setStep(3);
      // replace: bấm Back không quay lại bước xác nhận của đơn vừa tạo.
      router.replace(`/thanh-toan/${res.id}`);
    } catch (err) {
      setSubmitError(err instanceof ApiError ? err.message : 'Không tạo được đơn đặt tour, vui lòng thử lại');
      submittingRef.current = false;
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
                onScheduleChange={(id) => {
                  setSubmitError(null);
                  setSelectedScheduleId(id);
                }}
              />

              <PassengerCountSection
                adults={adults}
                childrenCount={childrenCount}
                infants={infants}
                onUpdateCount={handleUpdateCount}
              />

              {seatError && (
                <p role="alert" className="rounded-lg bg-[#FDEAEA] px-3 py-2 text-xs font-semibold text-[#D6372F]">
                  {seatError}
                </p>
              )}

              <BookerInfoSection value={booker} onChange={setBooker} />

              <PassengersListSection
                passengers={passengers}
                note={note}
                onUpdatePassenger={handleUpdatePassenger}
                onAddPassenger={handleAddPassenger}
                onRemovePassenger={handleRemovePassenger}
                onNoteChange={setNote}
              />

              {submitError && (
                <p role="alert" className="rounded-lg bg-[#FDEAEA] px-3 py-2 text-xs font-semibold text-[#D6372F]">
                  {submitError}
                </p>
              )}

              <button
                type="submit"
                disabled={Boolean(seatError)}
                className="w-full rounded-xl bg-[#F97316] py-3.5 text-sm font-bold text-white shadow transition-colors hover:bg-[#ea660c] disabled:cursor-not-allowed disabled:opacity-60"
              >
                Tiếp tục →
              </button>
            </form>
          ) : step === 3 ? (
            <div role="status" className="rounded-2xl border border-slate-200 bg-white p-6 text-sm font-semibold text-[#2E9E52] shadow-sm">
              Đơn đặt tour đã được tạo. Đang chuyển sang trang thanh toán...
            </div>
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
                  onClick={() => {
                    setSubmitError(null);
                    setStep(1);
                  }}
                  disabled={isSubmitting}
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
