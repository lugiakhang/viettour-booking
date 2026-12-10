interface DashboardStatsCardsProps {
  totalRevenue: number;
  totalBookings: number;
  pendingBookings: number;
}

const formatVnd = (value: number) => `${value.toLocaleString('vi-VN')}đ`;

export function DashboardStatsCards({
  totalRevenue,
  totalBookings,
  pendingBookings,
}: DashboardStatsCardsProps) {
  const cards = [
    {
      title: 'Tổng doanh thu (đơn đã xác nhận)',
      value: formatVnd(totalRevenue),
      bg: 'bg-[#F0F7FF]',
      iconBg: 'bg-[#1A73C7] text-white',
      valueColor: 'text-[#15355E]',
      icon: (
        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 2C6.48 2 2 4.69 2 8v8c0 3.31 4.48 6 10 6s10-2.69 10-6V8c0-3.31-4.48-6-10-6Zm0 2c4.42 0 8 1.79 8 4s-3.58 4-8 4-8-1.79-8-4 3.58-4 8-4Zm0 16c-4.42 0-8-1.79-8-4v-2.23C5.86 15.14 8.75 16 12 16s6.14-.86 8-2.23V16c0 2.21-3.58 4-8 4Z" />
        </svg>
      ),
    },
    {
      title: 'Tổng đơn đặt tour',
      value: totalBookings.toLocaleString('vi-VN'),
      bg: 'bg-[#F4F3FF]',
      iconBg: 'bg-[#6366F1] text-white',
      valueColor: 'text-[#15355E]',
      icon: (
        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
          <path d="M7 2v2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-2V2h-2v2H9V2H7Zm12 8H5v10h14V10Z" />
        </svg>
      ),
    },
    {
      title: 'Đơn chờ duyệt',
      value: pendingBookings.toLocaleString('vi-VN'),
      bg: 'bg-[#FFF5F5]',
      iconBg: 'bg-[#F97316] text-white',
      valueColor: 'text-[#D6372F]',
      icon: (
        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2Zm1 11h-5v-2h3V6h2v7Z" />
        </svg>
      ),
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {cards.map((card) => (
        <div
          key={card.title}
          className={`flex items-center gap-4 rounded-2xl border border-slate-200/80 p-4 shadow-xs ${card.bg}`}
        >
          <span
            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full shadow-xs ${card.iconBg}`}
          >
            {card.icon}
          </span>
          <div>
            <p className="text-xs font-medium text-[#555555]">{card.title}</p>
            <p className={`mt-0.5 text-xl font-extrabold ${card.valueColor}`}>
              {card.value}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}
