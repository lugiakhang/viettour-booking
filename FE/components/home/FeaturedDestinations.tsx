'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { apiFetch } from '@/lib/api';
import { FALLBACK_THUMBNAIL } from '@/lib/tour-adapter';
import type { DestinationItem, Region } from '@/types/tour';

interface ApiCategory {
  id: string;
  name: string;
  region: Region;
}

interface ApiTourForDestination {
  id: string;
  thumbnailUrl: string | null;
  category: { id: string };
}

export function FeaturedDestinations() {
  const [destinations, setDestinations] = useState<DestinationItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    Promise.all([
      apiFetch<ApiCategory[]>('/categories', { skipAuth: true }),
      apiFetch<{ items: ApiTourForDestination[] }>('/tours?limit=100', { skipAuth: true }),
    ])
      .then(([categories, toursRes]) => {
        if (cancelled) return;
        const items: DestinationItem[] = categories.map((cat) => {
          const firstTour = toursRes.items.find((t) => t.category.id === cat.id);
          return {
            id: cat.id,
            name: cat.name,
            imageUrl: firstTour?.thumbnailUrl || FALLBACK_THUMBNAIL,
            region: cat.region,
          };
        });
        setDestinations(items);
      })
      .catch(() => {
        if (!cancelled) setDestinations([]);
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  if (!isLoading && destinations.length === 0) return null;

  return (
    <section className="mx-auto w-full max-w-[1440px] px-4 pt-12 sm:px-8 lg:px-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex items-start gap-3">
          <span className="mt-1 flex h-8 w-8 items-center justify-center rounded-full bg-[#EAF4FF] text-[#F97316]">
            <svg
              className="h-5 w-5"
              viewBox="0 0 24 24"
              fill="currentColor"
            >
              <path d="M12 2a7 7 0 0 0-7 7c0 5.25 7 13 7 13s7-7.75 7-13a7 7 0 0 0-7-7Zm0 9.5A2.5 2.5 0 1 1 12 6a2.5 2.5 0 0 1 0 5.5Z" />
            </svg>
          </span>
          <div>
            <h2 className="text-xl font-bold text-[#15355E] sm:text-2xl">
              Điểm đến nổi bật
            </h2>
            <p className="text-sm text-[#777777]">
              Những địa danh tuyệt đẹp không thể bỏ lỡ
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

      <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {isLoading &&
          Array.from({ length: 5 }).map((_, idx) => (
            <div key={idx} className="h-40 animate-pulse rounded-xl bg-slate-100 sm:h-44" />
          ))}

        {!isLoading &&
          destinations.map((dest) => (
            <Link
              key={dest.id}
              href={`/tours?region=${dest.region}`}
              className="group relative h-40 overflow-hidden rounded-xl shadow-sm sm:h-44"
            >
              <Image
                src={dest.imageUrl}
                alt={dest.name}
                fill
                unoptimized
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
                className="object-cover transition-transform duration-300 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
              <div className="absolute bottom-3 left-3 flex items-center gap-1.5 text-white">
                <svg
                  className="h-4 w-4 text-[#F97316]"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                >
                  <path d="M12 2a7 7 0 0 0-7 7c0 5.25 7 13 7 13s7-7.75 7-13a7 7 0 0 0-7-7Z" />
                </svg>
                <span className="text-base font-bold">{dest.name}</span>
              </div>
            </Link>
          ))}
      </div>
    </section>
  );
}
