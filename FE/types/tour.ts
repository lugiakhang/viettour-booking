export type Region = 'mien_bac' | 'mien_trung' | 'mien_nam';

export interface Category {
  id: string;
  name: string;
  region: Region;
}

export interface Tour {
  id: string;
  name: string;
  subtitle: string;
  duration: string;
  durationCode: string;
  durationDays: number;
  location: string;
  price: number;
  originalPrice?: number;
  discountPercent?: number;
  rating: number;
  reviewCountLabel: string;
  reviewCount: number;
  thumbnailUrl: string;
  category: Category;
  /** Chỉ có khi lấy từ API; tour `inactive` (Ngừng bán) không cho đặt. */
  status?: 'active' | 'inactive';
}

export interface TourItineraryDay {
  day: number;
  title: string;
  description: string;
}

export interface TourScheduleOption {
  id: string;
  departureDate: string;
  label: string;
  availableSeats: number;
  priceOverride?: number;
  /** Ngày khởi hành đã qua (theo giờ VN) — không chọn/đặt được. */
  isPast?: boolean;
}

export interface TourDetailReview {
  id: string;
  name: string;
  location: string;
  rating: number;
  comment: string;
  avatarUrl: string;
  photoUrl: string;
}

export interface TourDetail extends Tour {
  gallery: string[];
  overview: string;
  highlights: string[];
  itinerary: TourItineraryDay[];
  included: string[];
  excluded: string[];
  departureFrom: string;
  travelTimeLabel: string;
  schedules: TourScheduleOption[];
  reviews: TourDetailReview[];
}

export interface DestinationItem {
  id: string;
  name: string;
  imageUrl: string;
  region: Region;
}

export interface TourScheduleItem {
  id: string;
  tourId: string;
  tourName: string;
  thumbnailUrl: string;
  departureDate: string;
  availableSeats: number;
  price: number;
}

export interface TestimonialItem {
  id: string;
  name: string;
  location: string;
  rating: number;
  quote: string;
  avatarUrl: string;
}
