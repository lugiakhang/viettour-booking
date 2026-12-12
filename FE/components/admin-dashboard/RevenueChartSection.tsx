'use client';

import { useMemo, useState } from 'react';

type RangeKey = '7d' | '30d' | '90d';

export interface RevenueByDayPoint {
  day: string; // 'YYYY-MM-DD'
  revenue: number;
}

interface RevenueChartSectionProps {
  data: RevenueByDayPoint[];
}

const RANGE_DAYS: Record<RangeKey, number> = { '7d': 7, '30d': 30, '90d': 90 };

const formatShortDate = (iso: string) => {
  const d = new Date(iso);
  return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`;
};

const formatMoney = (val: number) => `${val.toLocaleString('vi-VN')}đ`;

export function RevenueChartSection({ data }: RevenueChartSectionProps) {
  const [range, setRange] = useState<RangeKey>('30d');

  const current = useMemo(() => {
    const days = RANGE_DAYS[range];
    const sliced = data.slice(-days);
    const labels = sliced.map((p) => formatShortDate(p.day));
    const values = sliced.map((p) => p.revenue);
    const highlightIdx = values.length
      ? values.indexOf(Math.max(...values))
      : -1;
    return { labels, values, highlightIdx };
  }, [data, range]);

  const width = 640;
  const height = 220;
  const padX = 36;
  const padY = 20;
  const maxVal = Math.max(1, ...current.values) * 1.15;

  if (current.values.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <h2 className="text-base font-bold text-[#15355E]">Doanh thu theo ngày</h2>
        <p className="mt-6 text-center text-xs text-[#777777]">
          Chưa có dữ liệu doanh thu trong khoảng thời gian này.
        </p>
      </div>
    );
  }

  const points = current.values.map((val, idx) => {
    const x =
      padX + (idx * (width - padX * 2)) / Math.max(1, current.values.length - 1);
    const y = height - padY - (val / maxVal) * (height - padY * 2);
    return { x, y, val, label: current.labels[idx] };
  });

  const polyline = points.map((p) => `${p.x},${p.y}`).join(' ');
  const areaPath = `M ${points[0].x},${height - padY} L ${points
    .map((p) => `${p.x},${p.y}`)
    .join(' L ')} L ${points[points.length - 1].x},${height - padY} Z`;

  const highlight = current.highlightIdx >= 0 ? points[current.highlightIdx] : undefined;
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((f) => Math.round((maxVal * f) / 1000) * 1000);

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <svg className="h-5 w-5 text-[#1A73C7]" viewBox="0 0 24 24" fill="currentColor">
            <path d="M4 20h16v2H4v-2Zm2-4h3v3H6v-3Zm5-5h3v8h-3v-8Zm5-4h3v12h-3V7Z" />
          </svg>
          <h2 className="text-base font-bold text-[#15355E]">
            Doanh thu theo {range === '7d' ? '7 ngày' : range === '30d' ? '30 ngày' : '90 ngày'} gần đây
          </h2>
        </div>

        <div className="inline-flex rounded-lg border border-slate-200 bg-[#F8FAFC] p-0.5 text-xs">
          {(
            [
              { key: '7d', label: '7 ngày' },
              { key: '30d', label: '30 ngày' },
              { key: '90d', label: '90 ngày' },
            ] as const
          ).map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setRange(item.key)}
              className={`rounded-md px-3 py-1 font-semibold transition ${
                range === item.key
                  ? 'bg-[#1A73C7] text-white'
                  : 'text-[#555555] hover:text-[#15355E]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 overflow-x-auto">
        <svg viewBox={`0 0 ${width} ${height + 24}`} className="w-full min-w-[480px]">
          <defs>
            <linearGradient id="revGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1A73C7" stopOpacity="0.25" />
              <stop offset="100%" stopColor="#1A73C7" stopOpacity="0" />
            </linearGradient>
          </defs>

          {ticks.map((tick) => {
            const y = height - padY - (tick / maxVal) * (height - padY * 2);
            return (
              <g key={tick}>
                <line
                  x1={padX}
                  y1={y}
                  x2={width - padX}
                  y2={y}
                  stroke="#E2E8F0"
                  strokeDasharray="3 3"
                />
                <text
                  x={padX - 8}
                  y={y + 4}
                  textAnchor="end"
                  className="fill-[#777777] text-[10px]"
                >
                  {tick === 0 ? '0' : `${Math.round(tick / 1000)}k`}
                </text>
              </g>
            );
          })}

          <path d={areaPath} fill="url(#revGradient)" />
          <polyline
            fill="none"
            stroke="#1A73C7"
            strokeWidth="2.5"
            points={polyline}
          />

          {points.map((pt, idx) => (
            <g key={`${pt.label}-${idx}`}>
              <circle
                cx={pt.x}
                cy={pt.y}
                r={idx === current.highlightIdx ? 5 : 3.5}
                fill={idx === current.highlightIdx ? '#F97316' : '#1A73C7'}
                stroke="#ffffff"
                strokeWidth="1.5"
              />
              {points.length <= 15 && (
                <text
                  x={pt.x}
                  y={height + 10}
                  textAnchor="middle"
                  className="fill-[#777777] text-[10px]"
                >
                  {pt.label}
                </text>
              )}
            </g>
          ))}

          {highlight && (
            <g transform={`translate(${Math.min(highlight.x - 55, width - 135)}, ${Math.max(4, highlight.y - 44)})`}>
              <rect width="112" height="34" rx="6" fill="#15355E" />
              <text x="56" y="14" textAnchor="middle" className="fill-white text-[10px] font-bold">
                {formatMoney(highlight.val)}
              </text>
              <text x="56" y="27" textAnchor="middle" className="fill-slate-300 text-[9px]">
                Ngày {highlight.label}
              </text>
            </g>
          )}
        </svg>
      </div>
    </div>
  );
}
