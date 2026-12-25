'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { TourImage } from '@/components/tour-detail/TourImage';
import { useFavorites } from '@/lib/favorites-context';
import type { TourDetail } from '@/types/tour';

export type SortOption = 'popular' | 'price_asc' | 'price_desc' | 'rating_desc';

interface TourListGridProps {
  tours: TourDetail[];
  sortBy: SortOption;
  onSortChange: (value: SortOption) => void;
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  emptyMessage?: string;
}

const formatPrice = (price: number) => `${price.toLocaleString('vi-VN')}đ`;

export function TourListGrid({
  tours,
  sortBy,
  onSortChange,
  currentPage,
  totalPages,
  onPageChange,
  emptyMessage,
}: TourListGridProps) {
  const { user } = useAuth();
  const router = useRouter();
  const { isFavorite, toggleFavorite } = useFavorites();

  const handleToggleFavorite = (id: string) => {
    if (!user) {
      router.push('/dang-nhap');
      return;
    }
    toggleFavorite(id);
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-lg font-bold text-[#15355E]">
          Tìm thấy <span className="text-[#F97316]">{tours.length}</span> tour
        </p>

        <div className="flex items-center gap-2 text-sm">
          <span className="text-[#555555]">Sắp xếp theo:</span>
          <select
            value={sortBy}
            onChange={(e) => onSortChange(e.target.value as SortOption)}
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-[#15355E] outline-none"
          >
            <option value="popular">Phổ biến nhất</option>
            <option value="price_asc">Giá tăng dần</option>
            <option value="price_desc">Giá giảm dần</option>
            <option value="rating_desc">Đánh giá cao nhất</option>
          </select>
        </div>
      </div>

      {tours.length === 0 ? (
        <div className="mt-6 rounded-xl border border-slate-200 bg-white p-10 text-center">
          <p className="text-base font-semibold text-[#15355E]">
            {emptyMessage ?? 'Không tìm thấy tour phù hợp với bộ lọc hiện tại.'}
          </p>
          <p className="mt-1 text-sm text-[#777777]">
            Hãy thử thay đổi từ khóa hoặc xóa bớt điều kiện lọc.
          </p>
        </div>
      ) : (
        <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {tours.map((tour) => {
            const isFav = isFavorite(tour.id);
            return (
              <article
                key={tour.id}
                className="flex min-w-0 flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition-shadow hover:shadow-md"
              >
                <div className="relative h-44 overflow-hidden">
                  <TourImage
                    src={tour.thumbnailUrl}
                    alt={tour.name}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw"
                    className="object-cover"
                  />
                  <span className="absolute left-3 top-3 rounded-md bg-[#F97316] px-2.5 py-0.5 text-xs font-bold text-white shadow">
                    {tour.duration}
                  </span>
                  <button
                    type="button"
                    aria-label="Yêu thích"
                    onClick={() => handleToggleFavorite(tour.id)}
                    className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-black/35 text-white backdrop-blur transition hover:bg-black/55"
                  >
                    <span className={isFav ? 'text-[#F97316]' : 'text-white'}>
                      {isFav ? '♥' : '♡'}
                    </span>
                  </button>
                </div>

                <div className="flex flex-1 flex-col p-4">
                  <h3 className="line-clamp-2 text-base font-bold text-[#15355E] [overflow-wrap:anywhere]">
                    {tour.name}
                    <span className="block text-sm font-semibold">
                      {tour.subtitle}
                    </span>
                  </h3>

                  <p className="mt-1.5 flex items-center gap-1 text-xs text-[#777777]">
                    <span>📍</span>
                    <span>{tour.location}</span>
                  </p>

                  <div className="mt-1.5 flex items-center gap-1 text-xs text-[#777777]">
                    <span className="text-[#F6A609]">★</span>
                    <span className="font-bold text-[#333333]">{Number(tour.rating.toFixed(1))}</span>
                    <span>({tour.reviewCountLabel})</span>
                  </div>

                  <div className="mt-2.5 flex flex-wrap items-baseline gap-2">
                    <span className="text-lg font-extrabold text-[#F97316]">
                      {formatPrice(tour.price)}
                    </span>
                    {tour.originalPrice && (
                      <span className="text-xs text-[#777777] line-through">
                        {formatPrice(tour.originalPrice)}
                      </span>
                    )}
                    {tour.discountPercent && (
                      <span className="rounded bg-[#D6372F] px-1.5 py-0.5 text-[11px] font-bold text-white">
                        -{tour.discountPercent}%
                      </span>
                    )}
                  </div>

                  <Link
                    href={`/tours/${tour.id}`}
                    className="mt-4 block rounded-lg bg-[#F97316] py-2.5 text-center text-xs font-bold text-white transition-colors hover:bg-[#ea660c]"
                  >
                    Xem chi tiết →
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {totalPages > 0 && (
        <div className="mt-8 flex items-center justify-center gap-2 text-xs">
          {Array.from({ length: totalPages }).map((_, idx) => {
            const pageNum = idx + 1;
            const active = pageNum === currentPage;
            return (
              <button
                key={pageNum}
                type="button"
                onClick={() => onPageChange(pageNum)}
                className={`h-8 w-8 rounded-md font-semibold transition ${
                  active
                    ? 'bg-[#1A73C7] text-white'
                    : 'border border-slate-200 bg-white text-[#555555] hover:bg-slate-50'
                }`}
              >
                {pageNum}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
            disabled={currentPage >= totalPages}
            className="h-8 rounded-md border border-slate-200 bg-white px-2.5 font-semibold text-[#555555] hover:bg-slate-50 disabled:opacity-50"
          >
            →
          </button>
          <span className="ml-2 text-[#555555]">
            Trang {currentPage} / {totalPages}
          </span>
        </div>
      )}
    </div>
  );
}
