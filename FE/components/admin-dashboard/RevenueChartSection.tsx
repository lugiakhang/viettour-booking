'use client';

import { useState } from 'react';

type RangeKey = '7d' | '30d' | '90d';

const SERIES_BY_RANGE: Record<
  RangeKey,
  { labels: string[]; values: number[]; highlightIdx: number }
> = {
  '7d': {
    labels: ['07/11', '08/11', '09/11', '10/11', '11/11', '12/11', '13/11'],
    values: [280, 310, 295, 340, 390, 365, 440],
    highlightIdx: 4,
  },
  '30d': {
    labels: ['14/10', '17/10', '20/10', '23/10', '26/10', '29/10', '01/11', '04/11', '07/11', '10/11', '13/11'],
    values: [130, 205, 325, 255, 325, 370, 265, 285, 420, 335, 445],
    highlightIdx: 8,
  },
  '90d': {
    labels: ['Th8', 'T8-C', 'Th9', 'T9-C', 'Th10', 'T10-C', 'Th11'],
    values: [210, 260, 315, 290, 385, 410, 485],
    highlightIdx: 5,
  },
};

export function RevenueChartSection() {
  const [range, setRange] = useState<RangeKey>('30d');
  const current = SERIES_BY_RANGE[range];

  const width = 640;
  const height = 220;
  const padX = 36;
  const padY = 20;
  const maxVal = 500;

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

  const highlight = points[current.highlightIdx];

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

          {[0, 100, 200, 300, 400, 500].map((tick) => {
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
                  {tick === 0 ? '0' : `${tick}M`}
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
            <g key={pt.label}>
              <circle
                cx={pt.x}
                cy={pt.y}
                r={idx === current.highlightIdx ? 5 : 3.5}
                fill={idx === current.highlightIdx ? '#F97316' : '#1A73C7'}
                stroke="#ffffff"
                strokeWidth="1.5"
              />
              <text
                x={pt.x}
                y={height + 10}
                textAnchor="middle"
                className="fill-[#777777] text-[10px]"
              >
                {pt.label}
              </text>
            </g>
          ))}

          {highlight && (
            <g transform={`translate(${Math.min(highlight.x - 55, width - 135)}, ${Math.max(4, highlight.y - 44)})`}>
              <rect
                width="112"
                height="34"
                rx="6"
                fill="#15355E"
              />
              <text x="56" y="14" textAnchor="middle" className="fill-white text-[10px] font-bold">
                {highlight.val},000,000đ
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
