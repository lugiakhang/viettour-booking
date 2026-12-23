'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { apiFetch, resolveMediaUrl } from '@/lib/api';
import type { TestimonialItem } from '@/types/tour';

const FALLBACK_AVATAR = 'https://i.pravatar.cc/100?u=viettour-fallback';

interface ApiRecentReview {
  id: string;
  rating: number;
  comment: string | null;
  user: { id: string; fullName: string; avatarUrl: string | null } | null;
  tour: { id: string; name: string } | null;
}

// Ảnh đại diện do người dùng tải lên có thể đã bị xóa khỏi máy chủ: lỗi tải thì dùng ảnh dự phòng.
function TestimonialAvatar({ src, alt }: { src: string; alt: string }) {
  const [failed, setFailed] = useState(false);
  return (
    <Image
      src={failed ? FALLBACK_AVATAR : src}
      alt={alt}
      width={56}
      height={56}
      unoptimized
      onError={() => setFailed(true)}
      className="h-14 w-14 shrink-0 rounded-full object-cover ring-2 ring-[#EAF4FF]"
    />
  );
}

export function Testimonials() {
  const [items, setItems] = useState<TestimonialItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    apiFetch<ApiRecentReview[]>('/reviews/recent?limit=6', { skipAuth: true })
      .then((res) => {
        if (cancelled) return;
        setItems(
          res.map((r) => ({
            id: r.id,
            name: r.user?.fullName ?? 'Khách hàng VietTour',
            location: r.tour?.name ?? '',
            rating: r.rating,
            quote: r.comment ?? '',
            avatarUrl: resolveMediaUrl(r.user?.avatarUrl) ?? FALLBACK_AVATAR,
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
              <path d="m12 2 2.9 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l7.1-1.01L12 2Z" />
            </svg>
          </span>
          <div>
            <h2 className="text-xl font-bold text-[#15355E] sm:text-2xl">
              Đánh giá khách hàng
            </h2>
            <p className="text-sm text-[#777777]">
              Cảm nhận thực tế từ những khách hàng đã đồng hành cùng VietTour
            </p>
          </div>
        </div>

        <Link
          href="/tours"
          className="text-sm font-semibold text-[#1A73C7] transition-colors hover:text-[#15355E]"
        >
          Xem thêm đánh giá →
        </Link>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
        {isLoading &&
          Array.from({ length: 3 }).map((_, idx) => (
            <div key={idx} className="h-36 animate-pulse rounded-xl bg-slate-100" />
          ))}

        {!isLoading &&
          items.map((item) => (
            <article
              key={item.id}
              className="flex items-start gap-4 rounded-xl border border-slate-100 bg-white p-5 shadow-sm"
            >
              <TestimonialAvatar src={item.avatarUrl} alt={item.name} />
              <div>
                <div className="flex items-center gap-0.5 text-sm text-[#F6A609]">
                  {Array.from({ length: item.rating }).map((_, idx) => (
                    <span key={idx}>★</span>
                  ))}
                </div>
                <p className="mt-1.5 text-xs italic leading-relaxed text-[#555555]">
                  {item.quote}
                </p>
                <p className="mt-2.5 text-xs font-bold text-[#15355E]">
                  {item.name}
                </p>
                {item.location && (
                  <p className="text-[11px] text-[#777777]">Đã trải nghiệm: {item.location}</p>
                )}
              </div>
            </article>
          ))}
      </div>
    </section>
  );
}
