import type { Category, Region, Tour, TourDetail, TourDetailReview, TourScheduleOption } from '@/types/tour';

/**
 * Backend `Tour` entity chỉ lưu: name, description, price, category, thumbnailUrl, status,
 * images[], schedules[], reviews[]. KHÔNG có: subtitle, duration/durationDays, location, style,
 * discountPercent/originalPrice, highlights, itinerary (lịch trình từng ngày), included/excluded,
 * departureFrom/travelTimeLabel. Các field này được FE mock trước đây tự bịa ra để demo UI.
 * Adapter này map đúng field thật có, phần còn lại dùng fallback rỗng/hợp lý thay vì bịa dữ liệu giả.
 */

export interface ApiTourSummary {
  id: string;
  name: string;
  description: string;
  price: string | number;
  thumbnailUrl: string | null;
  status: string;
  category: { id: string; name: string; region: Region };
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
    createdAt: string;
    user?: { id: string; fullName: string } | null;
  }[];
}

export const FALLBACK_THUMBNAIL =
  'https://images.unsplash.com/photo-1528127269322-539801943592?auto=format&fit=crop&w=800&q=80';
const FALLBACK_AVATAR = 'https://i.pravatar.cc/100?u=viettour-fallback';

const toCategory = (c: { id: string; name: string; region: Region }): Category => ({
  id: c.id,
  name: c.name,
  region: c.region,
});

export function mapApiTourToTour(api: ApiTourSummary): Tour {
  return {
    id: api.id,
    name: api.name,
    subtitle: '',
    duration: '',
    durationDays: 0,
    location: api.category.name,
    price: Number(api.price),
    rating: 0,
    reviewCountLabel: 'Chưa có đánh giá',
    reviewCount: 0,
    thumbnailUrl: api.thumbnailUrl || FALLBACK_THUMBNAIL,
    style: 'van_hoa',
    category: toCategory(api.category),
  };
}

export function mapApiTourToTourDetail(api: ApiTourDetail): TourDetail {
  const reviews = api.reviews ?? [];
  const reviewCount = reviews.length;
  const rating = reviewCount > 0 ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviewCount : 0;

  const schedules: TourScheduleOption[] = (api.schedules ?? []).map((s) => ({
    id: s.id,
    departureDate: s.departureDate,
    label: new Date(s.departureDate).toLocaleDateString('vi-VN'),
    availableSeats: Math.max(0, s.maxSeats - s.bookedSeats),
    priceOverride: s.priceOverride !== null ? Number(s.priceOverride) : undefined,
  }));

  const detailReviews: TourDetailReview[] = reviews.map((r) => ({
    id: r.id,
    name: r.user?.fullName ?? 'Khách hàng',
    location: '',
    rating: r.rating,
    comment: r.comment ?? '',
    avatarUrl: FALLBACK_AVATAR,
    photoUrl: '',
  }));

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
