import type { Category, Region, Tour, TourDetail, TourDetailReview, TourScheduleOption } from '@/types/tour';

/**
 * Backend `Tour` entity lưu: name, description, price, category, thumbnailUrl, subtitle,
 * durationLabel, status, images[], schedules[], reviews[]. `GET /tours` (danh sách) còn trả
 * thêm `avgRating`/`reviewCount` tính sẵn từ bảng reviews (không load relation reviews đầy đủ).
 * KHÔNG có: location/style riêng biệt, discountPercent/originalPrice, highlights, itinerary
 * (lịch trình từng ngày), included/excluded, departureFrom/travelTimeLabel — các field này
 * dùng fallback rỗng/hợp lý thay vì bịa dữ liệu giả.
 */

export interface ApiTourSummary {
  id: string;
  name: string;
  description: string;
  price: string | number;
  thumbnailUrl: string | null;
  subtitle?: string | null;
  durationLabel?: string | null;
  status: string;
  category: { id: string; name: string; region: Region };
  avgRating?: number;
  reviewCount?: number;
}

export interface ApiTourDetail extends ApiTourSummary {
  images?: { id: string; imageUrl: string }[];
  schedules?: {
    id: string;
    departureDate: string;
    maxSeats: number;
    bookedSeats: number;
    priceOverride: string | number | null;
  }[];
  reviews?: {
    id: string;
    rating: number;
    comment: string | null;
    images?: string[] | null;
    createdAt: string;
    user?: { id: string; fullName: string } | null;
  }[];
}

export const FALLBACK_THUMBNAIL =
  'https://images.unsplash.com/photo-1528127269322-539801943592?auto=format&fit=crop&w=800&q=80';
const FALLBACK_AVATAR = 'https://i.pravatar.cc/100?u=viettour-fallback';
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000';

const toCategory = (c: { id: string; name: string; region: Region }): Category => ({
  id: c.id,
  name: c.name,
  region: c.region,
});

/**
 * `durationLabel` lưu tự do (vd "2 ngày 1 đêm") do admin nhập tay, không theo đúng mã cố định
 * ('1N'/'2N1Đ'/'3N2Đ'/'4N3Đ'/'5N+') mà bộ lọc Tour Listing dùng — parse ra số ngày/đêm thật để
 * suy ra đúng mã, tránh so sánh chuỗi sai lệch khiến filter "Thời lượng" không bao giờ khớp.
 */
function parseDurationDays(durationLabel: string | null | undefined): number {
  if (!durationLabel) return 0;
  const dayMatch = durationLabel.match(/(\d+)\s*ngày/);
  return dayMatch ? Number(dayMatch[1]) : 0;
}

function parseDurationCode(durationLabel: string | null | undefined, durationDays: number): string {
  if (!durationLabel) return '';
  if (durationDays >= 5) return '5N+';
  if (durationDays === 1) return '1N';
  const nightMatch = durationLabel.match(/(\d+)\s*đêm/);
  if (durationDays > 0 && nightMatch) return `${durationDays}N${nightMatch[1]}Đ`;
  return '';
}

export function mapApiTourToTour(api: ApiTourSummary): Tour {
  const reviewCount = api.reviewCount ?? 0;
  const rating = api.avgRating ?? 0;
  const durationDays = parseDurationDays(api.durationLabel);
  return {
    id: api.id,
    name: api.name,
    subtitle: api.subtitle ?? '',
    duration: api.durationLabel ?? '',
    durationCode: parseDurationCode(api.durationLabel, durationDays),
    durationDays,
    location: api.category.name,
    price: Number(api.price),
    rating,
    reviewCountLabel: reviewCount > 0 ? `${reviewCount} đánh giá` : 'Chưa có đánh giá',
    reviewCount,
    thumbnailUrl: api.thumbnailUrl || FALLBACK_THUMBNAIL,
    category: toCategory(api.category),
  };
}

export function mapApiTourToTourDetail(api: ApiTourDetail): TourDetail {
  const reviews = api.reviews ?? [];
  // `GET /tours/:id` trả reviews đầy đủ (tính rating chính xác từ đó); `GET /tours` (danh sách)
  // không load relation reviews, nhưng có sẵn avgRating/reviewCount tính trước — dùng cái đó.
  const hasDetailedReviews = api.reviews !== undefined;
  let reviewCount = api.reviewCount ?? 0;
  let rating = api.avgRating ?? 0;
  if (hasDetailedReviews) {
    reviewCount = reviews.length;
    rating = reviewCount > 0 ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviewCount : 0;
  }

  const schedules: TourScheduleOption[] = (api.schedules ?? []).map((s) => ({
    id: s.id,
    departureDate: s.departureDate,
    label: new Date(s.departureDate).toLocaleDateString('vi-VN'),
    availableSeats: Math.max(0, s.maxSeats - s.bookedSeats),
    priceOverride: s.priceOverride !== null ? Number(s.priceOverride) : undefined,
  }));

  const detailReviews: TourDetailReview[] = reviews.map((r) => {
    const firstImage = (r.images ?? [])[0];
    return {
      id: r.id,
      name: r.user?.fullName ?? 'Khách hàng',
      location: '',
      rating: r.rating,
      comment: r.comment ?? '',
      avatarUrl: FALLBACK_AVATAR,
      photoUrl: firstImage ? `${API_BASE_URL}${firstImage}` : '',
    };
  });

  const gallery = (api.images ?? []).map((img) => img.imageUrl);
  if (gallery.length === 0) gallery.push(api.thumbnailUrl || FALLBACK_THUMBNAIL);

  return {
    ...mapApiTourToTour(api),
    rating,
    reviewCount,
    reviewCountLabel: reviewCount > 0 ? `${reviewCount} đánh giá` : 'Chưa có đánh giá',
    gallery,
    overview: api.description,
    highlights: [],
    itinerary: [],
    included: [],
    excluded: [],
    departureFrom: 'Liên hệ để biết điểm khởi hành',
    travelTimeLabel: '',
    schedules,
    reviews: detailReviews,
  };
}
