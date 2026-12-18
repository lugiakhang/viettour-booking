export interface RevenueByRegionPoint {
  region: 'mien_bac' | 'mien_trung' | 'mien_nam';
  revenue: number;
}

const REGION_LABEL: Record<RevenueByRegionPoint['region'], string> = {
  mien_bac: 'Miền Bắc',
  mien_trung: 'Miền Trung',
  mien_nam: 'Miền Nam',
};

const REGION_COLOR: Record<RevenueByRegionPoint['region'], string> = {
  mien_bac: '#1A73C7',
  mien_trung: '#F6A609',
  mien_nam: '#2E9E52',
};

interface RegionPieChartSectionProps {
  data: RevenueByRegionPoint[];
  /** Phạm vi số liệu hiển thị cạnh tiêu đề, ví dụ "toàn thời gian". */
  subtitle?: string;
}

export function RegionPieChartSection({ data, subtitle = 'trong khoảng đã chọn' }: RegionPieChartSectionProps) {
  const total = data.reduce((sum, d) => sum + d.revenue, 0);
  const radius = 58;
  const circumference = 2 * Math.PI * radius;

  const stats = data
    .filter((d) => d.revenue > 0)
    .map((d) => ({
      label: REGION_LABEL[d.region],
      color: REGION_COLOR[d.region],
      percent: total > 0 ? Math.round((d.revenue / total) * 1000) / 10 : 0,
    }));

  const segments = stats.reduce<Array<(typeof stats)[number] & { dash: number; offset: number }>>(
    (acc, item) => {
      const prevTotal = acc.reduce((sum, s) => sum + s.dash, 0);
      const dash = (item.percent / 100) * circumference;
      acc.push({ ...item, dash, offset: -prevTotal });
      return acc;
    },
    [],
  );

  return (
    <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
      <div className="flex items-center gap-2">
        <svg className="h-5 w-5 text-[#1A73C7]" viewBox="0 0 24 24" fill="currentColor">
          <path d="M11 2v9h9a9 9 0 1 1-9-9Zm2 0a9 9 0 0 1 9 9h-9V2Z" />
        </svg>
        <h2 className="text-base font-bold text-[#15355E]">
          Tỷ lệ doanh thu theo khu vực
        </h2>
        <span className="text-[11px] text-[#777777]">({subtitle})</span>
      </div>

      {total === 0 ? (
        <p className="mt-6 text-center text-xs text-[#777777]">
          Chưa có doanh thu theo khu vực trong khoảng thời gian này.
        </p>
      ) : (
        <div className="mt-6 flex flex-col items-center gap-6 sm:flex-row sm:justify-around">
          <div className="relative h-44 w-44 shrink-0">
            <svg viewBox="0 0 160 160" className="h-full w-full -rotate-90">
              {segments.map((item) => (
                <circle
                  key={item.label}
                  cx="80"
                  cy="80"
                  r={radius}
                  fill="transparent"
                  stroke={item.color}
                  strokeWidth="26"
                  strokeDasharray={`${item.dash} ${circumference - item.dash}`}
                  strokeDashoffset={item.offset}
                />
              ))}
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="text-xl font-extrabold text-[#15355E]">100%</span>
              <span className="text-[11px] text-[#777777]">Tổng doanh thu</span>
            </div>
          </div>

          <ul className="space-y-3 text-xs">
            {stats.map((item) => (
              <li key={item.label} className="flex items-center gap-3">
                <span className="h-3 w-3 rounded-full" style={{ backgroundColor: item.color }} />
                <div>
                  <p className="font-bold text-[#15355E]">{item.label}</p>
                  <p className="font-semibold text-[#555555]">{item.percent}%</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
