'use client';

import Link from 'next/link';
import { useState } from 'react';
import { TourImage } from '@/components/tour-detail/TourImage';

interface TourGalleryProps {
  tourName: string;
  duration: string;
  images: string[];
}

export function TourGallery({ tourName, duration, images }: TourGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const safeImages = images.length > 0 ? images : [];

  const handlePrev = () => {
    setActiveIndex((prev) => (prev === 0 ? safeImages.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev === safeImages.length - 1 ? 0 : prev + 1));
  };

  return (
    <div>
      <nav className="mb-3 flex flex-wrap items-center gap-2 text-xs font-medium text-[#555555]">
        <Link href="/" className="flex items-center gap-1 hover:text-[#15355E]">
          <span>🏠</span>
          <span className="text-[#1A73C7]">Trang chủ</span>
        </Link>
        <span>/</span>
        <Link href="/tours" className="text-[#1A73C7] hover:underline">
          Danh sách tour
        </Link>
        <span>/</span>
        <span className="min-w-0 font-semibold text-[#333333] [overflow-wrap:anywhere]">{tourName}</span>
      </nav>

      <div className="grid grid-cols-1 gap-3 lg:grid-cols-[1.6fr_1fr]">
        <div className="relative h-72 overflow-hidden rounded-xl bg-slate-200 sm:h-96">
          {safeImages[activeIndex] && (
            <TourImage
              src={safeImages[activeIndex]}
              alt={tourName}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 60vw"
              className="object-cover"
            />
          )}

          <span className="absolute left-3 top-3 rounded-lg bg-white/95 px-3 py-1 text-xs font-bold text-[#F97316] shadow">
            📅 {duration}
          </span>

          <button
            type="button"
            onClick={handlePrev}
            aria-label="Ảnh trước"
            className="absolute left-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/85 text-[#15355E] shadow transition hover:bg-white"
          >
            ‹
          </button>
          <button
            type="button"
            onClick={handleNext}
            aria-label="Ảnh tiếp theo"
            className="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/85 text-[#15355E] shadow transition hover:bg-white"
          >
            ›
          </button>

          <span className="absolute bottom-3 left-3 rounded-md bg-black/60 px-2.5 py-1 text-xs font-semibold text-white">
            📷 {activeIndex + 1} / {safeImages.length}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {safeImages.slice(1, 5).map((img, idx) => {
            const realIndex = idx + 1;
            const isLast = idx === 3;
            return (
              <button
                key={img + idx}
                type="button"
                onClick={() => setActiveIndex(realIndex)}
                className={`relative h-32 overflow-hidden rounded-xl bg-slate-200 sm:h-[186px] ${
                  activeIndex === realIndex ? 'ring-2 ring-[#F97316]' : ''
                }`}
              >
                <TourImage
                  src={img}
                  alt={`${tourName} ${realIndex + 1}`}
                  fill
                  sizes="(max-width: 1024px) 50vw, 20vw"
                  className="object-cover transition-transform duration-300 hover:scale-105"
                />
                {isLast && (
                  <span className="absolute bottom-2.5 right-2.5 rounded-lg bg-[#15355E]/85 px-3 py-1.5 text-xs font-semibold text-white">
                    Xem tất cả ảnh →
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
