import type { CoreValue, Partner, StatItem, TeamMember } from '@/types/about';

export const ABOUT_HERO_IMAGE =
  'https://images.unsplash.com/photo-1528127269322-539801943592?auto=format&fit=crop&w=1200&q=80';

export const BRAND_STORY_IMAGE =
  'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1200&q=80';

export const STATS: StatItem[] = [
  { id: 'stat-customers', icon: 'users', value: '10.000+', label: 'Khách hàng tin tưởng', color: 'blue' },
  { id: 'stat-tours', icon: 'mapPin', value: '50+', label: 'Tuyến tour hấp dẫn', color: 'green' },
  { id: 'stat-years', icon: 'trophy', value: '8 năm', label: 'Kinh nghiệm', color: 'gold' },
  { id: 'stat-rating', icon: 'star', value: '4.8/5', label: 'Đánh giá từ khách hàng', color: 'red' },
];

export const TEAM_MEMBERS: TeamMember[] = [
  {
    id: 'team-minh',
    name: 'Nguyễn Văn Minh',
    role: 'CEO & Nhà sáng lập',
    quote: 'Du lịch là cầu nối của những tâm hồn đẹp.',
    avatarUrl: 'https://i.pravatar.cc/300?img=12',
  },
  {
    id: 'team-mai',
    name: 'Trần Thị Mai',
    role: 'Giám đốc Điều hành',
    quote: 'Chất lượng là kim chỉ nam của chúng tôi.',
    avatarUrl: 'https://i.pravatar.cc/300?img=32',
  },
  {
    id: 'team-nam',
    name: 'Lê Hoàng Nam',
    role: 'Trưởng phòng Tour',
    quote: 'Luôn mang đến những trải nghiệm tốt nhất.',
    avatarUrl: 'https://i.pravatar.cc/300?img=5',
  },
  {
    id: 'team-linh',
    name: 'Phạm Thùy Linh',
    role: 'Trưởng phòng CSKH',
    quote: 'Khách hàng là trung tâm của chúng tôi.',
    avatarUrl: 'https://i.pravatar.cc/300?img=47',
  },
];

export const CORE_VALUES: CoreValue[] = [
  {
    id: 'value-uytin',
    icon: 'shield',
    title: 'Uy tín',
    description: 'Cam kết chất lượng dịch vụ, minh bạch và đáng tin cậy.',
    color: 'blue',
  },
  {
    id: 'value-tantam',
    icon: 'heart',
    title: 'Tận tâm',
    description: 'Luôn đặt khách hàng làm trung tâm.',
    color: 'red',
  },
  {
    id: 'value-sangtao',
    icon: 'bulb',
    title: 'Sáng tạo',
    description: 'Không ngừng đổi mới, mang đến trải nghiệm mới mẻ.',
    color: 'gold',
  },
  {
    id: 'value-antoan',
    icon: 'plane',
    title: 'An toàn',
    description: 'Đảm bảo an toàn tuyệt đối trong mọi hành trình.',
    color: 'green',
  },
];

export const PARTNERS: Partner[] = [
  { id: 'partner-1', name: 'Vietnam Airlines', icon: 'plane', textColor: 'text-[#F6A609]' },
  { id: 'partner-2', name: 'Tripadvisor', icon: 'owl', textColor: 'text-[#2E9E52]' },
  { id: 'partner-3', name: 'Vietravel', icon: 'suitcase', textColor: 'text-[#D6372F]' },
  { id: 'partner-4', name: 'VnExpress', icon: 'newspaper', textColor: 'text-[#1A73C7]' },
  { id: 'partner-5', name: 'Google Partner', icon: 'searchBadge', textColor: 'text-[#15355E]' },
];
