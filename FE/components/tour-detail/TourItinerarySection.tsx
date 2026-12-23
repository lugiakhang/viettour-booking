'use client';

import { useState } from 'react';
import type { TourItineraryDay } from '@/types/tour';

interface TourItinerarySectionProps {
  itinerary: TourItineraryDay[];
}

export function TourItinerarySection({ itinerary }: TourItinerarySectionProps) {
  const [expanded, setExpanded] = useState(true);

  return (
    <section
      id="itinerary"
      className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
    >
      <div className="flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-lg font-bold text-[#15355E]">
          <span className="text-[#F97316]">📍</span>
          <span>Lịch trình chi tiết</span>
        </h2>
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          aria-label="Thu gọn hoặc mở rộng lịch trình"
          className="text-sm font-bold text-[#555555] hover:text-[#15355E]"
        >
          {expanded ? '⌃' : '⌄'}
        </button>
      </div>

      {expanded && (
        <div className="mt-4 space-y-4">
          {itinerary.length === 0 && (
            <p className="text-sm text-[#777777]">Lịch trình chi tiết đang được cập nhật.</p>
          )}
          {itinerary.map((item) => (
            <div
              key={item.day}
              className="flex flex-col gap-2 border-l-2 border-[#EAF4FF] pl-4 sm:flex-row sm:items-start sm:gap-5"
            >
              <span className="inline-flex w-fit shrink-0 items-center rounded-md bg-[#EAF4FF] px-3 py-1 text-xs font-bold text-[#1A73C7]">
                Ngày {item.day}
              </span>
              <div>
                <h3 className="text-sm font-bold text-[#15355E]">
                  {item.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#555555]">
                  {item.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
