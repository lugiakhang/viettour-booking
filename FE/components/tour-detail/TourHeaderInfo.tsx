import type { TourDetail } from '@/types/tour';

interface TourHeaderInfoProps {
  tour: TourDetail;
}

const HIGHLIGHTS_BAR = [
  { icon: '🏔️', label: 'Thiên nhiên thơ mộng' },
  { icon: '📸', label: 'Check-in đa dạng' },
  { icon: '🚌', label: 'Xe đời mới an toàn' },
  { icon: '🎧', label: 'Hỗ trợ 24/7 tận tâm' },
];

const SECTION_TABS = [
  { id: 'overview', label: 'Tổng quan tour', icon: '📄' },
  { id: 'itinerary', label: 'Lịch trình chi tiết', icon: '🗺️' },
  { id: 'pricing', label: 'Bảng giá', icon: '💼' },
  { id: 'map', label: 'Bản đồ', icon: '📍' },
  { id: 'reviews', label: 'Đánh giá khách hàng', icon: '⭐' },
];

export function TourHeaderInfo({ tour }: TourHeaderInfoProps) {
  return (
    <div className="mt-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <h1 className="text-2xl font-bold text-[#15355E] [overflow-wrap:anywhere] sm:text-3xl">
            {tour.name}
          </h1>
          <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-[#555555]">
            <div className="flex items-center gap-1">
              <span className="text-[#F6A609]">★★★★★</span>
              <span className="font-bold text-[#333333]">{Number(tour.rating.toFixed(1))}</span>
              <span>({tour.reviewCountLabel})</span>
            </div>
            <span className="text-slate-300">|</span>
            <span className="flex items-center gap-1">
              <span>📍</span>
              <span>{tour.location}</span>
            </span>
          </div>
        </div>

        <span className="rounded-lg bg-[#F6A609] px-4 py-1.5 text-sm font-bold text-white shadow-sm">
          📅 {tour.duration}
        </span>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {HIGHLIGHTS_BAR.map((item) => (
          <div
            key={item.label}
            className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-[#15355E] shadow-xs"
          >
            <span className="text-lg">{item.icon}</span>
            <span>{item.label}</span>
          </div>
        ))}
      </div>

      <div className="mt-5 flex flex-wrap gap-2 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xs">
        {SECTION_TABS.map((tab, idx) => (
          <a
            key={tab.id}
            href={`#${tab.id}`}
            className={`flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold transition ${
              idx === 0
                ? 'bg-[#1A73C7] text-white'
                : 'text-[#333333] hover:bg-[#EAF4FF] hover:text-[#15355E]'
            }`}
          >
            <span>{tab.icon}</span>
            <span>{tab.label}</span>
          </a>
        ))}
      </div>
    </div>
  );
}
