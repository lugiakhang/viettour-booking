import Image from 'next/image';
import Link from 'next/link';

export interface TopTourRow {
  rank: number;
  name: string;
  bookingCount: number;
  imageUrl: string;
}

interface TopSellingToursCardProps {
  tours: TopTourRow[];
  /** Phạm vi số liệu hiển thị cạnh tiêu đề, ví dụ "toàn thời gian" hoặc khoảng ngày. */
  subtitle?: string;
}

const BADGE_BG = ['bg-[#F6A609] text-white', 'bg-slate-400 text-white', 'bg-[#D97706] text-white'];

export function TopSellingToursCard({ tours, subtitle }: TopSellingToursCardProps) {
  return (
    <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs" data-testid="top-tours-card">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <svg className="h-5 w-5 text-[#F6A609]" viewBox="0 0 24 24" fill="currentColor">
            <path d="M18 2H6v4H2v3c0 2.76 2.24 5 5 5h.34A6.01 6.01 0 0 0 11 16.92V20H8v2h8v-2h-3v-3.08A6.01 6.01 0 0 0 16.66 14H17c2.76 0 5-2.24 5-5V6h-4V2Z" />
          </svg>
          <h2 className="text-base font-bold text-[#15355E]">
            Top tour bán chạy
          </h2>
          {subtitle && <span className="text-[11px] text-[#777777]">({subtitle})</span>}
        </div>

        <Link
          href="/admin/tours"
          className="text-xs font-semibold text-[#1A73C7] hover:underline"
        >
          Xem thêm →
        </Link>
      </div>

      <div className="mt-4 space-y-3">
        {tours.length === 0 && (
          <p className="py-4 text-center text-xs text-[#777777]">Chưa có đơn đã xác nhận trong khoảng thời gian này.</p>
        )}
        {tours.map((tour) => (
          <div
            key={tour.rank}
            className="flex items-center gap-3 rounded-xl border border-slate-100 bg-[#F8FAFC] p-2.5"
          >
            <div className="relative h-14 w-20 shrink-0 overflow-hidden rounded-lg">
              <Image
                src={tour.imageUrl}
                alt={tour.name}
                fill
                unoptimized
                sizes="80px"
                className="object-cover"
              />
            </div>

            <span
              className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${BADGE_BG[tour.rank - 1] ?? 'bg-slate-400 text-white'}`}
            >
              {tour.rank}
            </span>

            <div className="min-w-0">
              <p className="truncate text-xs font-bold text-[#15355E]">
                {tour.name}
              </p>
              <p className="mt-0.5 text-[11px] font-medium text-[#777777]">
                {tour.bookingCount.toLocaleString('vi-VN')} lượt đặt
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
