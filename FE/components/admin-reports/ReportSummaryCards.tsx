import { formatVnd } from '@/components/admin-dashboard/date-utils';

interface ReportSummaryCardsProps {
  totalRevenue: number;
  /** Số đơn đã xác nhận + hoàn thành trong khoảng lọc. */
  paidBookings: number;
  /** Tổng số đơn ở mọi trạng thái trong khoảng lọc. */
  rangeBookings: number;
  cancelRate: number;
}

export function ReportSummaryCards({ totalRevenue, paidBookings, rangeBookings, cancelRate }: ReportSummaryCardsProps) {
  const summary = [
    {
      label: 'Doanh thu (đơn đã xác nhận và hoàn thành, trong khoảng lọc)',
      testId: 'report-revenue',
      value: formatVnd(totalRevenue),
      icon: (
        <path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2Zm1 15h-2v-1.2a3.5 3.5 0 0 1-2.4-2.5l1.9-.5a1.5 1.5 0 0 0 1.5 1.2h1a1.1 1.1 0 0 0 0-2.2h-1A3.1 3.1 0 0 1 9 8.7a3.5 3.5 0 0 1 2-3V4.2h2v1.5a3.5 3.5 0 0 1 2.4 2.4l-1.9.6A1.5 1.5 0 0 0 12 7.5h-1a1.1 1.1 0 1 0 0 2.2h1a3.1 3.1 0 0 1 1 6Z" />
      ),
      color: 'text-[#2E9E52]',
      bg: 'bg-[#E8F7EC]',
    },
    {
      label: 'Số đơn đã xác nhận và hoàn thành (trong khoảng lọc)',
      testId: 'report-paid-bookings',
      value: paidBookings.toLocaleString('vi-VN'),
      icon: <path d="M7 2v2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-2V2h-2v2H9V2H7Zm12 8H5v10h14V10Z" />,
      color: 'text-[#1A73C7]',
      bg: 'bg-[#EAF4FF]',
    },
    {
      label: 'Tổng số đơn mọi trạng thái (trong khoảng lọc)',
      testId: 'report-range-bookings',
      value: rangeBookings.toLocaleString('vi-VN'),
      icon: <path d="M4 5h16v2H4V5Zm0 6h16v2H4v-2Zm0 6h16v2H4v-2Z" />,
      color: 'text-[#2E9E52]',
      bg: 'bg-[#E8F7EC]',
    },
    {
      label: 'Tỷ lệ hủy/từ chối đơn (toàn thời gian)',
      testId: 'report-cancel-rate',
      value: `${cancelRate.toFixed(1)}%`,
      icon: <path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2Zm3.5 13.1-1.4 1.4L12 14.4l-2.1 2.1-1.4-1.4L10.6 13 8.5 10.9l1.4-1.4L12 11.6l2.1-2.1 1.4 1.4L13.4 13l2.1 2.1Z" />,
      color: 'text-[#D6372F]',
      bg: 'bg-[#FDEAEA]',
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {summary.map((item) => (
        <div key={item.label} data-testid={item.testId} className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${item.bg} ${item.color}`}>
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
              {item.icon}
            </svg>
          </span>
          <p className="mt-3 whitespace-nowrap text-lg font-extrabold text-[#15355E]" data-testid="report-value">{item.value}</p>
          <p className="text-xs text-[#777777]">{item.label}</p>
        </div>
      ))}
    </div>
  );
}
