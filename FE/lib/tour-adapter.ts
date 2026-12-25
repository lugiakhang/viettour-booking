import { resolveMediaUrl, toRelativeUpload } from '@/lib/api';
import type { Category, Region, Tour, TourDetail, TourDetailReview, TourScheduleOption } from '@/types/tour';

/**
 * Backend `Tour` entity lưu: name, description, price, category, thumbnailUrl, subtitle,
 * durationLabel, status, itinerary (lịch trình từng ngày), images[], schedules[], reviews[]. `GET /tours` (danh sách) còn trả
 * thêm `avgRating`/`reviewCount` tính sẵn từ bảng reviews (không load relation reviews đầy đủ).
 * KHÔNG có: location/style riêng biệt, discountPercent/originalPrice, highlights,
 * included/excluded, departureFrom/travelTimeLabel — các field này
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
  /** Số lịch khởi hành (chỉ `GET /tours` danh sách trả về). */
  scheduleCount?: number;
}

export interface ApiTourDetail extends ApiTourSummary {
  /** Thứ tự trong mảng là ngày thứ mấy; tour cũ chưa nhập thì null. */
  itinerary?: { title: string; description: string }[] | null;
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
    user?: { id: string; fullName: string; avatarUrl?: string | null } | null;
  }[];
}

export const FALLBACK_THUMBNAIL =
  'https://images.unsplash.com/photo-1528127269322-539801943592?auto=format&fit=crop&w=800&q=80';
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000';

/** Hôm nay `YYYY-MM-DD` theo giờ Việt Nam, không phụ thuộc múi giờ máy (server lẫn trình duyệt). */
export function todayVn(): string {
  return new Date(Date.now() + 7 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

/** `2026-12-08` (hoặc ISO date-time) -> `08/12/2026`, luôn đủ số 0, không qua múi giờ trình duyệt. */
export function formatVnDate(value: string | null | undefined): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value ?? '');
  return match ? `${match[3]}/${match[2]}/${match[1]}` : '';
}

// Phải khớp `images.remotePatterns` trong next.config.ts: next/image NÉM LỖI khi gặp host chưa khai báo
// (làm sập cả trang chi tiết tour, vd dữ liệu cũ trỏ http://localhost:4005/...). Ảnh không hợp lệ
// được thay bằng ảnh dự phòng thay vì để vỡ trang.
const EXTERNAL_IMAGE_HOSTS = ['images.unsplash.com', 'images.pexels.com', 'i.pravatar.cc', 'img.vietqr.io'];

// Ảnh tour mẫu đi kèm mã nguồn, nằm trong FE/public.
const LOCAL_IMAGE_PREFIX = '/images/';

/** Địa chỉ ảnh an toàn để đưa vào next/image: đường dẫn /uploads/... được nối với API, host lạ -> ảnh dự phòng. */
export function resolveImageSrc(url: string | null | undefined): string {
  if (!url) return FALLBACK_THUMBNAIL;
  if (url.startsWith(LOCAL_IMAGE_PREFIX)) return url;
  try {
    const parsed = new URL(toRelativeUpload(url), API_BASE_URL);
    const api = new URL(API_BASE_URL);
    const isApiUpload =
      parsed.protocol === api.protocol &&
      parsed.hostname === api.hostname &&
      parsed.port === api.port &&
      parsed.pathname.startsWith('/uploads/');
    const isExternal = parsed.protocol === 'https:' && EXTERNAL_IMAGE_HOSTS.includes(parsed.hostname);
    return isApiUpload || isExternal ? parsed.toString() : FALLBACK_THUMBNAIL;
  } catch {
    return FALLBACK_THUMBNAIL;
  }
}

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
    thumbnailUrl: resolveImageSrc(api.thumbnailUrl),
    category: toCategory(api.category),
    status: api.status === 'inactive' ? 'inactive' : 'active',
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

  const today = todayVn();
  const schedules: TourScheduleOption[] = (api.schedules ?? []).map((s) => ({
    id: s.id,
    departureDate: s.departureDate,
    isPast: s.departureDate.slice(0, 10) < today,
    label: formatVnDate(s.departureDate),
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
      avatarUrl: resolveMediaUrl(r.user?.avatarUrl) ?? '',
      photoUrl: resolveMediaUrl(firstImage) ?? '',
    };
  });

  // Ảnh đại diện của tour luôn đứng đầu; bỏ ảnh trùng (so theo đường dẫn, không tính tham số kích thước).
  const gallery = [api.thumbnailUrl, ...(api.images ?? []).map((img) => img.imageUrl)]
    .filter((url, i, all) => url && all.findIndex((u) => u?.split('?')[0] === url.split('?')[0]) === i)
    .map((url) => resolveImageSrc(url));
  if (gallery.length === 0) gallery.push(resolveImageSrc(null));

  return {
    ...mapApiTourToTour(api),
    rating,
    reviewCount,
    reviewCountLabel: reviewCount > 0 ? `${reviewCount} đánh giá` : 'Chưa có đánh giá',
    gallery,
    overview: api.description,
    highlights: [],
    itinerary: (api.itinerary ?? []).map((item, index) => ({ day: index + 1, ...item })),
    included: [],
    excluded: [],
    departureFrom: 'Liên hệ để biết điểm khởi hành',
    travelTimeLabel: '',
    schedules,
    reviews: detailReviews,
  };
}
