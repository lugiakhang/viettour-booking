'use client';

import type { Region, TourStyle } from '@/types/tour';

export interface TourFilterState {
  maxPrice: number;
  durations: string[];
  regions: (Region | 'tay_nguyen')[];
  styles: TourStyle[];
  minRating: number | null;
}

interface TourFilterSidebarProps {
  filters: TourFilterState;
  onChange: (next: TourFilterState) => void;
  onApply: () => void;
  onReset: () => void;
}

const DURATION_OPTIONS = [
  { value: '1N', label: '1 ngày' },
  { value: '2N1Đ', label: '2N1Đ' },
  { value: '3N2Đ', label: '3N2Đ' },
  { value: '4N3Đ', label: '4N3Đ' },
  { value: '5N+', label: 'Trên 5 ngày' },
];

const REGION_OPTIONS: { value: Region | 'tay_nguyen'; label: string }[] = [
  { value: 'mien_bac', label: 'Miền Bắc' },
  { value: 'mien_trung', label: 'Miền Trung' },
  { value: 'mien_nam', label: 'Miền Nam' },
  { value: 'tay_nguyen', label: 'Tây Nguyên' },
];

const STYLE_OPTIONS: { value: TourStyle; label: string }[] = [
  { value: 'bien', label: 'Biển' },
  { value: 'nui', label: 'Núi' },
  { value: 'van_hoa', label: 'Văn hóa - Lịch sử' },
  { value: 'nghi_duong', label: 'Nghỉ dưỡng' },
];

function toggleArrayItem<T>(list: T[], item: T): T[] {
  return list.includes(item) ? list.filter((i) => i !== item) : [...list, item];
}

export function TourFilterSidebar({
  filters,
  onChange,
  onApply,
  onReset,
}: TourFilterSidebarProps) {
  return (
    <aside className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center gap-2 bg-[#15355E] px-4 py-3 text-white">
        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
          <path d="M3 4h18l-7 8v6l-4 2v-8L3 4Z" />
        </svg>
        <h2 className="text-sm font-bold">Bộ lọc tìm kiếm</h2>
      </div>

      <div className="divide-y divide-slate-100 p-4 text-sm">
        <div className="pb-4">
          <div className="flex items-center gap-2 font-bold text-[#15355E]">
            <span className="text-[#F6A609]">🪙</span>
            <span>Khoảng giá (VNĐ)</span>
          </div>
          <div className="mt-2 flex items-center justify-between text-xs font-semibold text-[#555555]">
            <span>0đ</span>
            <span>
              {filters.maxPrice >= 50000000
                ? '50.000.000đ+'
                : `${filters.maxPrice.toLocaleString('vi-VN')}đ`}
            </span>
          </div>
          <input
            type="range"
            min={1000000}
            max={50000000}
            step={500000}
            value={filters.maxPrice}
            onChange={(e) =>
              onChange({ ...filters, maxPrice: Number(e.target.value) })
            }
            className="mt-2 w-full accent-[#F97316]"
          />
        </div>

        <div className="py-4">
          <div className="flex items-center gap-2 font-bold text-[#15355E]">
            <span>🕒</span>
            <span>Thời lượng tour</span>
          </div>
          <div className="mt-2.5 space-y-2">
            {DURATION_OPTIONS.map((opt) => (
              <label
                key={opt.value}
                className="flex cursor-pointer items-center gap-2.5 text-xs text-[#333333]"
              >
                <input
                  type="checkbox"
                  checked={filters.durations.includes(opt.value)}
                  onChange={() =>
                    onChange({
                      ...filters,
                      durations: toggleArrayItem(filters.durations, opt.value),
                    })
                  }
                  className="h-4 w-4 rounded border-slate-300 accent-[#F97316]"
                />
                <span>{opt.label}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="py-4">
          <div className="flex items-center gap-2 font-bold text-[#15355E]">
            <span>📍</span>
            <span>Điểm đến / Khu vực</span>
          </div>
          <div className="mt-2.5 space-y-2">
            {REGION_OPTIONS.map((opt) => (
              <label
                key={opt.value}
                className="flex cursor-pointer items-center gap-2.5 text-xs text-[#333333]"
              >
                <input
                  type="checkbox"
                  checked={filters.regions.includes(opt.value)}
                  onChange={() =>
                    onChange({
                      ...filters,
                      regions: toggleArrayItem(filters.regions, opt.value),
                    })
                  }
                  className="h-4 w-4 rounded border-slate-300 accent-[#F97316]"
                />
                <span>{opt.label}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="py-4">
          <div className="flex items-center gap-2 font-bold text-[#15355E]">
            <span className="text-[#F6A609]">★</span>
            <span>Loại hình</span>
          </div>
          <div className="mt-2.5 space-y-2">
            {STYLE_OPTIONS.map((opt) => (
              <label
                key={opt.value}
                className="flex cursor-pointer items-center gap-2.5 text-xs text-[#333333]"
              >
                <input
                  type="checkbox"
                  checked={filters.styles.includes(opt.value)}
                  onChange={() =>
                    onChange({
                      ...filters,
                      styles: toggleArrayItem(filters.styles, opt.value),
                    })
                  }
                  className="h-4 w-4 rounded border-slate-300 accent-[#F97316]"
                />
                <span>{opt.label}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="py-4">
          <div className="flex items-center gap-2 font-bold text-[#15355E]">
            <span className="text-[#F6A609]">⭐</span>
            <span>Đánh giá sao</span>
          </div>
          <div className="mt-2.5 space-y-2">
            {[
              { value: 5, label: '5 sao', stars: 5 },
              { value: 4, label: '4 sao trở lên', stars: 4 },
              { value: 3, label: '3 sao trở lên', stars: 3 },
            ].map((opt) => (
              <label
                key={opt.value}
                className="flex cursor-pointer items-center gap-2 text-xs text-[#333333]"
              >
                <input
                  type="radio"
                  name="minRating"
                  checked={filters.minRating === opt.value}
                  onChange={() => onChange({ ...filters, minRating: opt.value })}
                  className="h-4 w-4 accent-[#F97316]"
                />
                <span className="text-[#F6A609]">
                  {'★'.repeat(opt.stars)}
                  <span className="text-slate-300">{'★'.repeat(5 - opt.stars)}</span>
                </span>
                <span>{opt.label}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="space-y-2.5 pt-4">
          <button
            type="button"
            onClick={onApply}
            className="w-full rounded-lg bg-[#F97316] py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#ea660c]"
          >
            ✓ Áp dụng bộ lọc
          </button>
          <button
            type="button"
            onClick={onReset}
            className="w-full rounded-lg border border-[#1A73C7] bg-white py-2 text-xs font-semibold text-[#15355E] transition-colors hover:bg-[#EAF4FF]"
          >
            ↻ Xóa bộ lọc
          </button>
        </div>
      </div>
    </aside>
  );
}
