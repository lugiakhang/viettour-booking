'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { apiFetch } from '@/lib/api';
import { TourImage } from '@/components/tour-detail/TourImage';
import { FALLBACK_THUMBNAIL, formatVnDate } from '@/lib/tour-adapter';
import type { TourScheduleItem } from '@/types/tour';

const formatPrice = (price: number) => `${price.toLocaleString('vi-VN')}đ`;

interface ApiUpcomingSchedule {
  id: string;
  departureDate: string;
  maxSeats: number;
  bookedSeats: number;
  priceOverride: string | number | null;
  tour: {
    id: string;
    name: string;
    price: string | number;
    thumbnailUrl: string | null;
  };
}

export function UpcomingSchedules() {
  const [items, setItems] = useState<TourScheduleItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    apiFetch<ApiUpcomingSchedule[]>('/tours/schedules/upcoming?limit=6', { skipAuth: true })
      .then((res) => {
        if (cancelled) return;
        setItems(
          res.map((s) => ({
            id: s.id,
            tourId: s.tour.id,
            tourName: s.tour.name,
            thumbnailUrl: s.tour.thumbnailUrl || FALLBACK_THUMBNAIL,
            departureDate: formatVnDate(s.departureDate),
            availableSeats: Math.max(0, s.maxSeats - s.bookedSeats),
            price: Number(s.priceOverride ?? s.tour.price),
          })),
        );
      })
      .catch(() => {
        if (!cancelled) setItems([]);
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (!isLoading && items.length === 0) return null;

  return (
    <section className="mx-auto w-full max-w-[1440px] px-4 pt-12 sm:px-8 lg:px-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex items-start gap-3">
          <span className="mt-1 flex h-8 w-8 items-center justify-center rounded-full bg-[#FFF7E6] text-[#F6A609]">
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
              <path d="M7 2v2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-2V2h-2v2H9V2H7Zm12 8H5v10h14V10Z" />
            </svg>
          </span>
          <div>
            <h2 className="text-xl font-bold text-[#15355E] sm:text-2xl">
              Lịch khởi hành sắp tới
            </h2>
            <p className="text-sm text-[#777777]">
              Đặt tour ngay, giữ chỗ đẹp nhất!
            </p>
          </div>
        </div>

        <Link
          href="/tours"
          className="text-sm font-semibold text-[#1A73C7] transition-colors hover:text-[#15355E]"
        >
          Xem thêm lịch →
        </Link>
      </div>

      <div className="mt-5 overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full min-w-[680px] text-left text-sm">
          <thead className="border-b border-slate-200 bg-[#F8FAFC] text-xs font-bold uppercase text-[#555555]">
            <tr>
              <th className="px-5 py-3.5">Tour du lịch</th>
              <th className="px-4 py-3.5">Ngày khởi hành</th>
              <th className="px-4 py-3.5">Số chỗ còn lại</th>
              <th className="px-4 py-3.5">Giá tour</th>
              <th className="px-5 py-3.5 text-right" />
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {isLoading &&
              Array.from({ length: 4 }).map((_, idx) => (
                <tr key={idx}>
                  <td colSpan={5} className="px-5 py-3.5">
                    <div className="h-10 animate-pulse rounded-md bg-slate-100" />
                  </td>
                </tr>
              ))}

            {!isLoading &&
              items.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <TourImage
                        src={item.thumbnailUrl}
                        alt={item.tourName}
                        width={56}
                        height={40}
                        className="h-10 w-14 rounded-md object-cover"
                      />
                      <span className="line-clamp-2 min-w-0 font-semibold text-[#15355E] [overflow-wrap:anywhere]">
                        {item.tourName}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3.5 text-[#555555]">{item.departureDate}</td>
                  <td className="px-4 py-3.5">
                    <span className="inline-block rounded-full bg-[#E8F7EC] px-3 py-1 text-xs font-semibold text-[#2E9E52]">
                      Còn {item.availableSeats} chỗ
                    </span>
                  </td>
                  <td className="px-4 py-3.5 font-bold text-[#F97316]">
                    {formatPrice(item.price)}
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <Link
                      href={`/tours/${item.tourId}/book?scheduleId=${item.id}`}
                      className="inline-block rounded-lg bg-[#F97316] px-4 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#ea660c]"
                    >
                      Đặt ngay
                    </Link>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
