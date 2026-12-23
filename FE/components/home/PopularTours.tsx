'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { apiFetch } from '@/lib/api';
import { TourImage } from '@/components/tour-detail/TourImage';
import { mapApiTourToTourDetail, type ApiTourDetail } from '@/lib/tour-adapter';
import type { TourDetail } from '@/types/tour';

const formatPrice = (price: number) => `${price.toLocaleString('vi-VN')}đ`;

export function PopularTours() {
  const [tours, setTours] = useState<TourDetail[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    apiFetch<{ items: ApiTourDetail[] }>('/tours?limit=20&status=active', { skipAuth: true })
      .then((res) => {
        if (cancelled) return;
        const sorted = [...res.items].sort((a, b) => (b.avgRating ?? 0) - (a.avgRating ?? 0));
        setTours(sorted.slice(0, 6).map(mapApiTourToTourDetail));
      })
      .catch(() => {
        if (!cancelled) setTours([]);
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (!isLoading && tours.length === 0) return null;

  return (
    <section className="mx-auto w-full max-w-[1440px] px-4 pt-12 sm:px-8 lg:px-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex items-start gap-3">
          <span className="mt-1 flex h-8 w-8 items-center justify-center rounded-full bg-[#FFF3E8] text-[#F97316]">
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
              <path d="M13.5 2s.5 3.5-2 5.5C9.5 9.1 8 11.2 8 14a4 4 0 0 0 8 0c0-1.9-.9-3.6-2-4.8 0 0 .5 2-1.5 3 0 0 2-3.2 1-10.2Z" />
            </svg>
          </span>
          <div>
            <h2 className="text-xl font-bold text-[#15355E] sm:text-2xl">
              Tour phổ biến
            </h2>
            <p className="text-sm text-[#777777]">
              Những tour du lịch được yêu thích nhất hiện nay
            </p>
          </div>
        </div>

        <Link
          href="/tours"
          className="text-sm font-semibold text-[#1A73C7] transition-colors hover:text-[#15355E]"
        >
          Xem tất cả →
        </Link>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6">
        {isLoading &&
          Array.from({ length: 6 }).map((_, idx) => (
            <div key={idx} className="h-64 animate-pulse rounded-xl bg-slate-100" />
          ))}

        {!isLoading &&
          tours.map((tour) => (
            <article
              key={tour.id}
              className="flex min-w-0 flex-col overflow-hidden rounded-xl border border-slate-100 bg-white shadow-sm transition-shadow hover:shadow-md"
            >
              <div className="relative h-36 overflow-hidden">
                <TourImage
                  src={tour.thumbnailUrl}
                  alt={tour.name}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 33vw, 17vw"
                  className="object-cover"
                />
                {tour.duration && (
                  <span className="absolute left-2.5 top-2.5 rounded-md bg-[#F97316] px-2 py-0.5 text-xs font-bold text-white shadow">
                    {tour.duration}
                  </span>
                )}
              </div>

              <div className="flex flex-1 flex-col p-3">
                <h3 className="line-clamp-3 text-sm font-bold text-[#15355E] [overflow-wrap:anywhere]">{tour.name}</h3>
                {tour.subtitle && (
                  <p className="text-xs font-medium text-[#555555]">{tour.subtitle}</p>
                )}

                <div className="mt-2 flex items-center gap-1 text-xs text-[#777777]">
                  <span className="text-[#F6A609]">★</span>
                  <span className="font-semibold text-[#333333]">
                    {tour.rating > 0 ? tour.rating.toFixed(1) : 'Mới'}
                  </span>
                  <span>({tour.reviewCount} đánh giá)</span>
                </div>

                <p className="mt-1.5 text-base font-bold text-[#F97316]">
                  {formatPrice(tour.price)}
                </p>

                <Link
                  href={`/tours/${tour.id}`}
                  className="mt-auto block rounded-lg bg-[#F97316] py-2 text-center text-xs font-semibold text-white transition-colors hover:bg-[#ea660c]"
                >
                  Xem chi tiết →
                </Link>
              </div>
            </article>
          ))}
      </div>
    </section>
  );
}
