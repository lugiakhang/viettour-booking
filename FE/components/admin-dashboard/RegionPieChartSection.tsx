const REGION_STATS = [
  { label: 'Miền Bắc', percent: 34.5, color: '#1A73C7' },
  { label: 'Miền Trung', percent: 31.2, color: '#F6A609' },
  { label: 'Miền Nam', percent: 22.8, color: '#2E9E52' },
  { label: 'Tây Nguyên', percent: 11.5, color: '#7C3AED' },
];

export function RegionPieChartSection() {
  const radius = 58;
  const circumference = 2 * Math.PI * radius;
  const segments = REGION_STATS.reduce<
    Array<(typeof REGION_STATS)[number] & { dash: number; offset: number }>
  >((acc, item) => {
    const prevTotal = acc.reduce((sum, s) => sum + s.dash, 0);
    const dash = (item.percent / 100) * circumference;
    acc.push({ ...item, dash, offset: -prevTotal });
    return acc;
  }, []);

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
      <div className="flex items-center gap-2">
        <svg className="h-5 w-5 text-[#1A73C7]" viewBox="0 0 24 24" fill="currentColor">
          <path d="M11 2v9h9a9 9 0 1 1-9-9Zm2 0a9 9 0 0 1 9 9h-9V2Z" />
        </svg>
        <h2 className="text-base font-bold text-[#15355E]">
          Tỷ lệ tour bán chạy theo khu vực
        </h2>
      </div>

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
            <span className="text-[11px] text-[#777777]">Tổng lượt đặt</span>
          </div>
        </div>

        <ul className="space-y-3 text-xs">
          {REGION_STATS.map((item) => (
            <li key={item.label} className="flex items-center gap-3">
              <span
                className="h-3 w-3 rounded-full"
                style={{ backgroundColor: item.color }}
              />
              <div>
                <p className="font-bold text-[#15355E]">{item.label}</p>
                <p className="font-semibold text-[#555555]">{item.percent}%</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
