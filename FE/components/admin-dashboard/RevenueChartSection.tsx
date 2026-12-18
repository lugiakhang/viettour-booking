'use client';

import { useMemo, useState } from 'react';
import {
  eachDay,
  formatDay,
  formatShortDay,
  formatVnd,
  formatVndShort,
  niceScale,
} from './date-utils';

export interface RevenueByDayPoint {
  day: string; // 'YYYY-MM-DD' theo giờ Việt Nam
  revenue: number;
}

export interface RevenueRangeOption {
  days: number;
  label: string;
}

interface RevenueChartSectionProps {
  /** Doanh thu theo ngày do BE trả về (chỉ có những ngày có đơn). */
  data: RevenueByDayPoint[];
  /** Khoảng ngày đang xem (`YYYY-MM-DD`); những ngày không có đơn được vẽ là 0đ. */
  fromDay: string;
  toDay: string;
  title?: string;
  rangeOptions?: RevenueRangeOption[];
  activeRangeDays?: number;
  onRangeChange?: (days: number) => void;
  isLoading?: boolean;
}

const WIDTH = 640;
const HEIGHT = 240;
const PAD_LEFT = 58;
const PAD_RIGHT = 20;
const PAD_TOP = 14;
const PAD_BOTTOM = 30;
const MAX_X_LABELS = 8;

export function RevenueChartSection({
  data,
  fromDay,
  toDay,
  title = 'Doanh thu theo ngày',
  rangeOptions,
  activeRangeDays,
  onRangeChange,
  isLoading = false,
}: RevenueChartSectionProps) {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const series = useMemo(() => {
    const byDay = new Map(data.map((p) => [p.day, p.revenue]));
    return eachDay(fromDay, toDay).map((day) => ({ day, revenue: byDay.get(day) ?? 0 }));
  }, [data, fromDay, toDay]);

  const hasRevenue = series.some((p) => p.revenue > 0);
  const maxRevenue = Math.max(0, ...series.map((p) => p.revenue));
  const { max: axisMax, ticks } = niceScale(maxRevenue);
  const plotW = WIDTH - PAD_LEFT - PAD_RIGHT;
  const plotH = HEIGHT - PAD_TOP - PAD_BOTTOM;
  const slot = series.length > 1 ? plotW / (series.length - 1) : plotW;

  const points = series.map((p, idx) => ({
    ...p,
    x: series.length > 1 ? PAD_LEFT + idx * slot : PAD_LEFT + plotW / 2,
    y: PAD_TOP + plotH - (p.revenue / axisMax) * plotH,
  }));
  const maxIdx = hasRevenue ? series.findIndex((p) => p.revenue === maxRevenue) : -1;
  const labelStep = Math.max(1, Math.ceil(points.length / MAX_X_LABELS));

  const polyline = points.map((p) => `${p.x},${p.y}`).join(' ');
  const baseY = PAD_TOP + plotH;
  const areaPath = points.length
    ? `M ${points[0].x},${baseY} L ${points.map((p) => `${p.x},${p.y}`).join(' L ')} L ${points[points.length - 1].x},${baseY} Z`
    : '';

  const hover = hoverIdx !== null ? points[hoverIdx] : undefined;
  const TIP_W = 150;
  const tipX = hover ? Math.min(Math.max(hover.x - TIP_W / 2, PAD_LEFT), WIDTH - PAD_RIGHT - TIP_W) : 0;
  const tipY = hover ? (hover.y < PAD_TOP + 44 ? hover.y + 12 : hover.y - 48) : 0;

  return (
    <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2">
          <svg className="h-5 w-5 shrink-0 text-[#1A73C7]" viewBox="0 0 24 24" fill="currentColor">
            <path d="M4 20h16v2H4v-2Zm2-4h3v3H6v-3Zm5-5h3v8h-3v-8Zm5-4h3v12h-3V7Z" />
          </svg>
          <div className="min-w-0">
            <h2 className="text-base font-bold text-[#15355E]">{title}</h2>
            <p className="text-[11px] text-[#777777]" data-testid="chart-range-caption">
              {formatDay(fromDay)} – {formatDay(toDay)} (theo ngày giờ Việt Nam)
            </p>
          </div>
        </div>

        {rangeOptions && onRangeChange && (
          <div className="inline-flex shrink-0 rounded-lg border border-slate-200 bg-[#F8FAFC] p-0.5 text-xs">
            {rangeOptions.map((item) => (
              <button
                key={item.days}
                type="button"
                data-range-days={item.days}
                aria-pressed={activeRangeDays === item.days}
                onClick={() => onRangeChange(item.days)}
                className={`whitespace-nowrap rounded-md px-3 py-1 font-semibold transition ${
                  activeRangeDays === item.days
                    ? 'bg-[#1A73C7] text-white'
                    : 'text-[#555555] hover:text-[#15355E]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {!hasRevenue ? (
        <p className="mt-6 text-center text-xs text-[#777777]">
          {isLoading
            ? 'Đang tải dữ liệu...'
            : 'Chưa có dữ liệu doanh thu trong khoảng thời gian này.'}
        </p>
      ) : (
        <div className={`mt-4 overflow-x-auto ${isLoading ? 'opacity-60' : ''}`}>
          <svg
            viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
            className="w-full min-w-[480px]"
            role="img"
            aria-label={`Biểu đồ doanh thu theo ngày từ ${formatDay(fromDay)} đến ${formatDay(toDay)}`}
            data-testid="revenue-chart"
            onMouseLeave={() => setHoverIdx(null)}
          >
            <defs>
              <linearGradient id="revGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#1A73C7" stopOpacity="0.25" />
                <stop offset="100%" stopColor="#1A73C7" stopOpacity="0" />
              </linearGradient>
            </defs>

            {ticks.map((tick) => {
              const y = PAD_TOP + plotH - (tick / axisMax) * plotH;
              return (
                <g key={tick}>
                  <line
                    x1={PAD_LEFT}
                    y1={y}
                    x2={WIDTH - PAD_RIGHT}
                    y2={y}
                    stroke="#E2E8F0"
                    strokeDasharray="3 3"
                  />
                  <text
                    x={PAD_LEFT - 8}
                    y={y + 4}
                    textAnchor="end"
                    className="fill-[#777777] text-[12px]"
                    data-axis-label="y"
                  >
                    {formatVndShort(tick)}
                  </text>
                </g>
              );
            })}

            <path d={areaPath} fill="url(#revGradient)" />
            <polyline fill="none" stroke="#1A73C7" strokeWidth="2.5" points={polyline} />

            {hover && (
              <line
                x1={hover.x}
                y1={PAD_TOP}
                x2={hover.x}
                y2={baseY}
                stroke="#1A73C7"
                strokeOpacity="0.35"
                strokeDasharray="4 3"
              />
            )}

            {points.map((pt, idx) => {
              const isHover = idx === hoverIdx;
              const isMax = idx === maxIdx;
              return (
                <g key={pt.day}>
                  {points.length <= 40 || isHover || isMax ? (
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r={isHover ? 6 : isMax ? 5 : 3.5}
                      fill={isMax ? '#F97316' : '#1A73C7'}
                      stroke="#ffffff"
                      strokeWidth="1.5"
                      data-day={pt.day}
                      data-revenue={pt.revenue}
                    />
                  ) : null}
                  {idx % labelStep === 0 && (
                    <text
                      x={pt.x}
                      y={HEIGHT - 10}
                      textAnchor="middle"
                      className="fill-[#777777] text-[12px]"
                      data-axis-label="x"
                    >
                      {formatShortDay(pt.day)}
                    </text>
                  )}
                  <rect
                    x={pt.x - Math.max(slot, 8) / 2}
                    y={PAD_TOP}
                    width={Math.max(slot, 8)}
                    height={plotH}
                    fill="transparent"
                    data-hit-day={pt.day}
                    data-revenue={pt.revenue}
                    onMouseEnter={() => setHoverIdx(idx)}
                    onMouseMove={() => setHoverIdx(idx)}
                    onClick={() => setHoverIdx(idx)}
                  />
                </g>
              );
            })}

            {hover && (
              <g transform={`translate(${tipX}, ${tipY})`} data-testid="chart-tooltip" pointerEvents="none">
                <rect width={TIP_W} height="42" rx="6" fill="#15355E" />
                <text x={TIP_W / 2} y="17" textAnchor="middle" className="fill-white text-[13px] font-bold">
                  {formatVnd(hover.revenue)}
                </text>
                <text x={TIP_W / 2} y="33" textAnchor="middle" className="fill-slate-300 text-[11px]">
                  Ngày {formatDay(hover.day)}
                </text>
              </g>
            )}
          </svg>
        </div>
      )}
    </div>
  );
}
