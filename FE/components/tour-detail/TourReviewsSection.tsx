import Image from 'next/image';
import type { TourDetailReview } from '@/types/tour';

interface TourReviewsSectionProps {
  reviews: TourDetailReview[];
}

export function TourReviewsSection({ reviews }: TourReviewsSectionProps) {
  return (
    <section
      id="reviews"
      className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
    >
      <div className="flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-lg font-bold text-[#15355E]">
          <span className="text-[#F6A609]">★</span>
          <span>Đánh giá khách hàng</span>
        </h2>
        <span className="text-xs font-semibold text-[#1A73C7]">
          Xem thêm đánh giá →
        </span>
      </div>

      {reviews.length === 0 ? (
        <p className="mt-4 text-sm text-[#777777]">
          Chưa có đánh giá nào cho tour này. Hãy là người đầu tiên trải nghiệm!
        </p>
      ) : (
        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
          {reviews.map((review) => (
            <article
              key={review.id}
              className="flex flex-col justify-between rounded-xl border border-slate-100 bg-[#F8FAFC] p-4"
            >
              <div className="flex items-start gap-3">
                <Image
                  src={review.avatarUrl}
                  alt={review.name}
                  width={44}
                  height={44}
                  className="h-11 w-11 shrink-0 rounded-full object-cover"
                />
                <div>
                  <div className="text-xs text-[#F6A609]">
                    {'★'.repeat(review.rating)}
                  </div>
                  <p className="mt-1 text-xs italic leading-relaxed text-[#555555]">
                    {review.comment}
                  </p>
                </div>
              </div>

              <div className="mt-3 flex items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-bold text-[#15355E]">
                    {review.name}
                  </p>
                  <p className="text-[11px] text-[#777777]">
                    {review.location}
                  </p>
                </div>
                {review.photoUrl && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={review.photoUrl}
                    alt="Ảnh thực tế"
                    width={56}
                    height={36}
                    className="h-9 w-14 rounded-md object-cover"
                  />
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
