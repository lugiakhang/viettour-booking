import type {
  DestinationItem,
  TestimonialItem,
  Tour,
  TourScheduleItem,
} from '@/types/tour';

export const HERO_SLIDES = [
  {
    id: 'slide-1',
    imageUrl:
      'https://images.unsplash.com/photo-1528127269322-539801943592?auto=format&fit=crop&w=1600&q=80',
    alt: 'Vịnh Hạ Long - Kỳ quan thiên nhiên thế giới',
  },
  {
    id: 'slide-2',
    imageUrl:
      'https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?auto=format&fit=crop&w=1600&q=80',
    alt: 'Cầu Vàng Bà Nà Hills - Đà Nẵng',
  },
  {
    id: 'slide-3',
    imageUrl:
      'https://images.unsplash.com/photo-1583417319070-4a69db38a482?auto=format&fit=crop&w=1600&q=80',
    alt: 'Phố cổ Hội An rực rỡ sắc màu',
  },
];

export const FEATURED_DESTINATIONS: DestinationItem[] = [
  {
    id: 'dest-dalat',
    name: 'Đà Lạt',
    region: 'mien_nam',
    imageUrl:
      'https://images.unsplash.com/photo-1589308078059-be1415eab4c3?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'dest-phuquoc',
    name: 'Phú Quốc',
    region: 'mien_nam',
    imageUrl:
      'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'dest-sapa',
    name: 'Sapa',
    region: 'mien_bac',
    imageUrl:
      'https://images.unsplash.com/photo-1570366583862-f91883984fde?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'dest-nhatrang',
    name: 'Nha Trang',
    region: 'mien_trung',
    imageUrl:
      'https://images.unsplash.com/photo-1506929562872-bb421503ef21?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'dest-halong',
    name: 'Hạ Long',
    region: 'mien_bac',
    imageUrl:
      'https://images.unsplash.com/photo-1528127269322-539801943592?auto=format&fit=crop&w=800&q=80',
  },
];

export const POPULAR_TOURS: Tour[] = [
  {
    id: 'tour-dalat',
    name: 'Tour Đà Lạt',
    subtitle: 'Thiên Đường Ngàn Hoa',
    duration: '3N2Đ',
    durationDays: 3,
    location: 'Lâm Đồng',
    price: 2990000,
    rating: 4.9,
    reviewCountLabel: '1.2k đánh giá',
    reviewCount: 1200,
    thumbnailUrl:
      'https://images.unsplash.com/photo-1589308078059-be1415eab4c3?auto=format&fit=crop&w=600&q=80',
    style: 'nghi_duong',
    category: { id: 'cat-1', name: 'Tây Nguyên', region: 'mien_nam' },
  },
  {
    id: 'tour-phuquoc',
    name: 'Tour Phú Quốc',
    subtitle: 'Trọn Gói Nghỉ Dưỡng',
    duration: '4N3Đ',
    durationDays: 4,
    location: 'Kiên Giang',
    price: 4990000,
    rating: 4.8,
    reviewCountLabel: '856 đánh giá',
    reviewCount: 856,
    thumbnailUrl:
      'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=600&q=80',
    style: 'bien',
    category: { id: 'cat-2', name: 'Biển Đảo', region: 'mien_nam' },
  },
  {
    id: 'tour-sapa',
    name: 'Tour Sapa',
    subtitle: 'Mùa Lúa Chín',
    duration: '3N2Đ',
    durationDays: 3,
    location: 'Lào Cai',
    price: 3490000,
    rating: 4.9,
    reviewCountLabel: '732 đánh giá',
    reviewCount: 732,
    thumbnailUrl:
      'https://images.unsplash.com/photo-1570366583862-f91883984fde?auto=format&fit=crop&w=600&q=80',
    style: 'nui',
    category: { id: 'cat-3', name: 'Tây Bắc', region: 'mien_bac' },
  },
  {
    id: 'tour-nhatrang',
    name: 'Tour Nha Trang',
    subtitle: 'Biển Xanh Nắng Vàng',
    duration: '4N3Đ',
    durationDays: 4,
    location: 'Khánh Hòa',
    price: 4290000,
    rating: 4.8,
    reviewCountLabel: '965 đánh giá',
    reviewCount: 965,
    thumbnailUrl:
      'https://images.unsplash.com/photo-1506929562872-bb421503ef21?auto=format&fit=crop&w=600&q=80',
    style: 'bien',
    category: { id: 'cat-4', name: 'Duyên Hải', region: 'mien_trung' },
  },
  {
    id: 'tour-halong',
    name: 'Tour Hạ Long',
    subtitle: 'Khám Phá Kỳ Quan',
    duration: '2N1Đ',
    durationDays: 2,
    location: 'Quảng Ninh',
    price: 2590000,
    rating: 4.9,
    reviewCountLabel: '1.1k đánh giá',
    reviewCount: 1100,
    thumbnailUrl:
      'https://images.unsplash.com/photo-1528127269322-539801943592?auto=format&fit=crop&w=600&q=80',
    style: 'bien',
    category: { id: 'cat-5', name: 'Đông Bắc', region: 'mien_bac' },
  },
  {
    id: 'tour-hoian',
    name: 'Tour Hội An',
    subtitle: 'Dấu Ấn Thời Gian',
    duration: '4N3Đ',
    durationDays: 4,
    location: 'Quảng Nam',
    price: 3790000,
    rating: 4.8,
    reviewCountLabel: '679 đánh giá',
    reviewCount: 679,
    thumbnailUrl:
      'https://images.unsplash.com/photo-1583417319070-4a69db38a482?auto=format&fit=crop&w=600&q=80',
    style: 'van_hoa',
    category: { id: 'cat-6', name: 'Di Sản Miền Trung', region: 'mien_trung' },
  },
];

export const UPCOMING_SCHEDULES: TourScheduleItem[] = [
  {
    id: 'sch-1',
    tourId: 'tour-dalat',
    tourName: 'Tour Đà Lạt – Thành phố ngàn hoa',
    thumbnailUrl:
      'https://images.unsplash.com/photo-1589308078059-be1415eab4c3?auto=format&fit=crop&w=200&q=80',
    departureDate: '29/11/2026',
    availableSeats: 12,
    price: 2990000,
  },
  {
    id: 'sch-2',
    tourId: 'tour-phuquoc',
    tourName: 'Tour Phú Quốc – Thiên đường biển đảo',
    thumbnailUrl:
      'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=200&q=80',
    departureDate: '05/12/2026',
    availableSeats: 8,
    price: 4990000,
  },
  {
    id: 'sch-3',
    tourId: 'tour-sapa',
    tourName: 'Tour Sapa – Fansipan hùng vĩ',
    thumbnailUrl:
      'https://images.unsplash.com/photo-1570366583862-f91883984fde?auto=format&fit=crop&w=200&q=80',
    departureDate: '12/12/2026',
    availableSeats: 15,
    price: 3490000,
  },
];

export const TESTIMONIALS: TestimonialItem[] = [
  {
    id: 'rev-1',
    name: 'Nguyễn Thị Mai',
    location: 'Khách hàng từ Hà Nội',
    rating: 5,
    quote:
      '"Tour rất chất lượng, hướng dẫn viên nhiệt tình, chuyến đi thật tuyệt vời!"',
    avatarUrl:
      'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=200&q=80',
  },
  {
    id: 'rev-2',
    name: 'Trần Văn Nam',
    location: 'Khách hàng từ TP.HCM',
    rating: 5,
    quote:
      '"Dịch vụ chuyên nghiệp, giá cả hợp lý. Chắc chắn sẽ quay lại!"',
    avatarUrl:
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
  },
  {
    id: 'rev-3',
    name: 'Lê Thu Trang',
    location: 'Khách hàng từ Đà Nẵng',
    rating: 5,
    quote:
      '"VietTour là lựa chọn tuyệt vời cho mọi chuyến đi! Rất hài lòng."',
    avatarUrl:
      'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=200&q=80',
  },
];
