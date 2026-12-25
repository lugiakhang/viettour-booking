'use client';

import Link from 'next/link';
import { useState } from 'react';
import type { TourDetail } from '@/types/tour';

interface TourBookingSidebarProps {
  tour: TourDetail;
}

const formatPrice = (price: number) => `${price.toLocaleString('vi-VN')}đ`;

export function TourBookingSidebar({ tour }: TourBookingSidebarProps) {
  // Lịch đã qua không chọn được; tour "Ngừng bán" hoặc chưa có lịch sắp tới thì không có nút Đặt.
  const upcomingSchedules = tour.schedules.filter((s) => !s.isPast);
  const isInactive = tour.status === 'inactive';
  const canBook = !isInactive && upcomingSchedules.length > 0;
  const [selectedScheduleId, setSelectedScheduleId] = useState(
    upcomingSchedules[0]?.id ?? '',
  );
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(1);

  const activeSchedule =
    upcomingSchedules.find((s) => s.id === selectedScheduleId) ?? upcomingSchedules[0];

  const availableSeats = activeSchedule?.availableSeats ?? 0;
  const isFull = availableSeats === 0;
  const isOverSeats = !isFull && adults + children > availableSeats;

  const unitPrice = activeSchedule?.priceOverride ?? tour.price;
  const childPrice = Math.round(unitPrice * 0.7);
  const totalEstimate = adults * unitPrice + children * childPrice;

  const bookHref = `/tours/${tour.id}/book?scheduleId=${encodeURIComponent(
    activeSchedule?.id ?? '',
  )}&adults=${adults}&children=${children}`;

  return (
    <aside className="sticky top-20 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-md">
      <div className="bg-gradient-to-r from-[#F97316] to-[#FB923C] px-4 py-2 text-xs font-bold text-white">
        🎁 Ưu đãi đặc biệt
      </div>

      <div className="p-5">
        <h3 className="text-base font-bold text-[#15355E] [overflow-wrap:anywhere]">
          {tour.name.split('–')[0].trim()}
        </h3>

        <div className="mt-1.5 flex flex-wrap items-baseline gap-2">
          {tour.originalPrice && (
            <span className="text-sm text-[#777777] line-through">
              {formatPrice(tour.originalPrice)}
            </span>
          )}
          <span className="text-2xl font-extrabold text-[#F97316]">
            {formatPrice(unitPrice)}
          </span>
          {tour.discountPercent && (
            <span className="rounded bg-[#D6372F] px-2 py-0.5 text-xs font-bold text-white">
              -{tour.discountPercent}%
            </span>
          )}
        </div>

        <div className="mt-4">
          <label className="flex items-center gap-1.5 text-xs font-bold text-[#15355E]">
            <span>📅</span>
            <span>Lịch khởi hành</span>
          </label>
          {upcomingSchedules.length === 0 ? (
            <p className="mt-2 rounded-lg bg-[#F8FAFC] px-3 py-2 text-xs font-semibold text-[#777777]">
              Chưa có lịch khởi hành
            </p>
          ) : (
            <div className="mt-2 flex items-center gap-2">
              <select
                value={activeSchedule?.id ?? ''}
                onChange={(e) => setSelectedScheduleId(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-[#333333] outline-none"
              >
                {upcomingSchedules.map((sch) => (
                  <option key={sch.id} value={sch.id}>
                    {sch.label}
                  </option>
                ))}
              </select>
              <span className="shrink-0 rounded-md bg-[#E8F7EC] px-2.5 py-1.5 text-[11px] font-bold text-[#2E9E52]">
                Còn {activeSchedule?.availableSeats ?? 0} chỗ
              </span>
            </div>
          )}
        </div>

        <div className="mt-4">
          <p className="flex items-center gap-1.5 text-xs font-bold text-[#15355E]">
            <span>👥</span>
            <span>Số lượng khách</span>
          </p>

          <div className="mt-2.5 space-y-2.5">
            <div className="flex items-center justify-between rounded-lg border border-slate-100 bg-[#F8FAFC] px-3 py-2">
              <div>
                <p className="text-xs font-bold text-[#15355E]">Người lớn</p>
                <p className="text-[11px] text-[#777777]">(&gt; 11 tuổi)</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setAdults((v) => Math.max(1, v - 1))}
                  className="h-7 w-7 rounded-md border border-slate-200 bg-white text-sm font-bold text-[#15355E] hover:bg-slate-50"
                >
                  −
                </button>
                <span className="w-6 text-center text-sm font-bold text-[#15355E]">
                  {adults}
                </span>
                <button
                  type="button"
                  onClick={() => setAdults((v) => v + 1)}
                  className="h-7 w-7 rounded-md border border-slate-200 bg-white text-sm font-bold text-[#15355E] hover:bg-slate-50"
                >
                  +
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between rounded-lg border border-slate-100 bg-[#F8FAFC] px-3 py-2">
              <div>
                <p className="text-xs font-bold text-[#15355E]">Trẻ em</p>
                <p className="text-[11px] text-[#777777]">(2 – 11 tuổi)</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setChildren((v) => Math.max(0, v - 1))}
                  className="h-7 w-7 rounded-md border border-slate-200 bg-white text-sm font-bold text-[#15355E] hover:bg-slate-50"
                >
                  −
                </button>
                <span className="w-6 text-center text-sm font-bold text-[#15355E]">
                  {children}
                </span>
                <button
                  type="button"
                  onClick={() => setChildren((v) => v + 1)}
                  className="h-7 w-7 rounded-md border border-slate-200 bg-white text-sm font-bold text-[#15355E] hover:bg-slate-50"
                >
                  +
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-4 rounded-xl bg-[#EAF4FF] p-3.5 text-center">
          <p className="text-xs font-semibold text-[#15355E]">
            Tổng tiền tạm tính
          </p>
          <p className="mt-1 text-2xl font-extrabold text-[#F97316]">
            {formatPrice(totalEstimate)}
          </p>
        </div>

        {canBook && isOverSeats && (
          <p role="alert" className="mt-3 rounded-lg bg-[#FDEAEA] px-3 py-2 text-xs font-semibold text-[#D6372F]">
            Lịch này chỉ còn {availableSeats} chỗ, vui lòng giảm số khách.
          </p>
        )}

        {canBook && (isFull || isOverSeats) ? (
          <button
            type="button"
            disabled
            className="mt-4 w-full cursor-not-allowed rounded-xl bg-slate-200 py-3 text-sm font-bold text-[#777777]"
          >
            {isFull ? 'Hết chỗ' : 'Không đủ chỗ'}
          </button>
        ) : canBook ? (
          <Link
            href={bookHref}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-[#F97316] py-3 text-sm font-bold text-white shadow transition-colors hover:bg-[#ea660c]"
          >
            <span>🛒 Đặt tour ngay</span>
            <span>→</span>
          </Link>
        ) : (
          <p
            role="status"
            className="mt-4 rounded-xl bg-slate-100 py-3 text-center text-sm font-bold text-[#777777]"
          >
            {isInactive ? 'Tour tạm ngừng bán' : 'Chưa có lịch để đặt'}
          </p>
        )}

        <div className="mt-4 border-t border-slate-100 pt-3 text-center">
          <p className="text-xs text-[#555555]">📞 Hotline tư vấn</p>
          <p className="text-lg font-extrabold text-[#15355E]">1900 1234</p>
          <p className="text-[11px] text-[#777777]">(8h – 22h hàng ngày)</p>
        </div>
      </div>
    </aside>
  );
}
