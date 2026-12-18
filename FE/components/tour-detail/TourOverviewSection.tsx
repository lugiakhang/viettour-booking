import { TourImage } from '@/components/tour-detail/TourImage';
import type { TourDetail } from '@/types/tour';

interface TourOverviewSectionProps {
  tour: TourDetail;
}

export function TourOverviewSection({ tour }: TourOverviewSectionProps) {
  return (
    <section
      id="overview"
      className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
    >
      <h2 className="flex items-center gap-2 text-lg font-bold text-[#15355E]">
        <span className="text-[#F6A609]">★</span>
        <span>Tổng quan tour</span>
      </h2>

      <div className="mt-3 grid grid-cols-1 gap-5 md:grid-cols-[1.4fr_1fr] md:items-center">
        <div>
          <p className="text-sm leading-relaxed text-[#555555] [overflow-wrap:anywhere]">
            {tour.overview}
          </p>

          <div className="mt-4 rounded-xl bg-[#F4F8FD] p-4">
            <h3 className="flex items-center gap-1.5 text-sm font-bold text-[#15355E]">
              <span className="text-[#F6A609]">★</span>
              <span>Điểm nổi bật</span>
            </h3>
            {tour.highlights.length === 0 && (
              <p className="mt-2 text-xs text-[#777777]">Chưa có thông tin điểm nổi bật cho tour này.</p>
            )}
            <ul className="mt-2.5 space-y-2 text-xs font-medium text-[#333333]">
              {tour.highlights.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#2E9E52] text-[10px] text-white">
                    ✓
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="relative h-52 overflow-hidden rounded-xl bg-slate-100">
          <TourImage
            src={tour.gallery[1] ?? tour.thumbnailUrl}
            alt={tour.name}
            fill
            sizes="(max-width: 768px) 100vw, 35vw"
            className="object-cover"
          />
        </div>
      </div>
    </section>
  );
}
