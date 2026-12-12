'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useFavorites } from '@/lib/favorites-context';
import { mapApiTourToTour } from '@/lib/tour-adapter';

const formatPrice = (price: number) => `${price.toLocaleString('vi-VN')}đ`;

export function FavoritesList() {
  const { favorites, isLoading, toggleFavorite } = useFavorites();

  if (isLoading) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-[#777777]">
        Đang tải...
      </div>
    );
  }

  if (favorites.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
        <p className="text-base font-semibold text-[#15355E]">Bạn chưa có tour yêu thích nào.</p>
        <p className="mt-1 text-sm text-[#777777]">
          Bấm vào biểu tượng trái tim ♡ trên tour bất kỳ để lưu vào đây.
        </p>
        <Link
          href="/tours"
          className="mt-4 inline-block rounded-lg bg-[#F97316] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#ea660c]"
        >
          Khám phá tour ngay
        </Link>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
      {favorites.map(({ id, tour: apiTour }) => {
        const tour = mapApiTourToTour(apiTour);
        return (
          <article
            key={id}
            className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition-shadow hover:shadow-md"
          >
            <div className="relative h-44 overflow-hidden">
              <Image src={tour.thumbnailUrl} alt={tour.name} fill unoptimized sizes="400px" className="object-cover" />
              <button
                type="button"
                aria-label="Bỏ yêu thích"
                onClick={() => toggleFavorite(tour.id)}
                className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-black/35 text-[#F97316] backdrop-blur transition hover:bg-black/55"
              >
                ♥
              </button>
            </div>
            <div className="flex flex-1 flex-col p-4">
              <h3 className="line-clamp-2 text-base font-bold text-[#15355E]">{tour.name}</h3>
              <p className="mt-1.5 text-xs text-[#777777]">{tour.location}</p>
              <span className="mt-2.5 text-lg font-extrabold text-[#F97316]">{formatPrice(tour.price)}</span>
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
  );
}
