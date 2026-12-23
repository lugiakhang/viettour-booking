'use client';

interface ReportFiltersBarProps {
  fromDate: string;
  toDate: string;
  onFromDateChange: (value: string) => void;
  onToDateChange: (value: string) => void;
  onExport: () => void;
  isExporting?: boolean;
  exportDisabled?: boolean;
}

export function ReportFiltersBar({
  fromDate,
  toDate,
  onFromDateChange,
  onToDateChange,
  onExport,
  isExporting = false,
  exportDisabled = false,
}: ReportFiltersBarProps) {
  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-wrap items-center gap-3 text-xs">
        <label className="flex items-center gap-2 font-semibold text-[#555555]">
          Từ ngày
          <input
            type="date"
            value={fromDate}
            max={toDate || undefined}
            aria-label="Từ ngày"
            onChange={(e) => onFromDateChange(e.target.value)}
            className="rounded-lg border border-slate-200 px-3 py-2 text-xs outline-none focus:border-[#1A73C7]"
          />
        </label>
        <label className="flex items-center gap-2 font-semibold text-[#555555]">
          Đến ngày
          <input
            type="date"
            value={toDate}
            min={fromDate || undefined}
            aria-label="Đến ngày"
            onChange={(e) => onToDateChange(e.target.value)}
            className="rounded-lg border border-slate-200 px-3 py-2 text-xs outline-none focus:border-[#1A73C7]"
          />
        </label>
      </div>

      <button
        type="button"
        onClick={onExport}
        disabled={isExporting || exportDisabled}
        className="flex items-center gap-1.5 rounded-xl border border-[#1A73C7] px-4 py-2.5 text-xs font-bold text-[#1A73C7] hover:bg-[#EAF4FF] disabled:opacity-60"
      >
        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 16 6 10h4V3h4v7h4l-6 6Zm-7 2h14v2H5v-2Z" />
        </svg>
        {isExporting ? 'Đang xuất...' : 'Xuất báo cáo (CSV)'}
      </button>
    </div>
  );
}
