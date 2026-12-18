'use client';

import { useState } from 'react';

interface TourPricingSectionProps {
  included: string[];
  excluded: string[];
}

export function TourPricingSection({
  included,
  excluded,
}: TourPricingSectionProps) {
  const [expanded, setExpanded] = useState(true);

  return (
    <section
      id="pricing"
      className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
    >
      <div className="flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-lg font-bold text-[#15355E]">
          <span className="text-[#F6A609]">💰</span>
          <span>Bảng giá tour</span>
        </h2>
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          aria-label="Thu gọn hoặc mở rộng bảng giá"
          className="text-sm font-bold text-[#555555] hover:text-[#15355E]"
        >
          {expanded ? '⌄' : '⌃'}
        </button>
      </div>

      {expanded && (
        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="overflow-hidden rounded-xl border border-[#2E9E52]/20 bg-[#F4FBF6]">
            <div className="bg-[#E8F7EC] px-4 py-2.5 text-center text-xs font-bold text-[#2E9E52]">
              ✓ Bao gồm
            </div>
            <ul className="space-y-2 p-4 text-xs text-[#333333]">
              {included.length === 0 && <li className="text-[#777777]">Đang cập nhật.</li>}
              {included.map((item) => (
                <li key={item} className="flex items-center gap-2">
                  <span className="font-bold text-[#2E9E52]">✓</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="overflow-hidden rounded-xl border border-[#D6372F]/20 bg-[#FFF9F9]">
            <div className="bg-[#FDEAEA] px-4 py-2.5 text-center text-xs font-bold text-[#D6372F]">
              ✕ Không bao gồm
            </div>
            <ul className="space-y-2 p-4 text-xs text-[#333333]">
              {excluded.length === 0 && <li className="text-[#777777]">Đang cập nhật.</li>}
              {excluded.map((item) => (
                <li key={item} className="flex items-center gap-2">
                  <span className="font-bold text-[#D6372F]">✕</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </section>
  );
}
