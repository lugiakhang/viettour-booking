'use client';

import { useEffect, useState } from 'react';
import { apiFetch, ApiError } from '@/lib/api';
import { ReportFiltersBar } from '@/components/admin-reports/ReportFiltersBar';
import { ReportSummaryCards } from '@/components/admin-reports/ReportSummaryCards';
import { RevenueChartSection } from '@/components/admin-dashboard/RevenueChartSection';
import { RegionPieChartSection } from '@/components/admin-dashboard/RegionPieChartSection';
import { TopSellingToursCard, type TopTourRow } from '@/components/admin-dashboard/TopSellingToursCard';

interface RevenueResponse {
  totalRevenue: number;
  totalBookings: number;
}
interface StatusCountResponse {
  status: string;
  count: number;
}
interface TopTourResponse {
  tourId: string;
  tourName: string;
  bookingCount: number;
}

const PLACEHOLDER_THUMB =
  'https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?auto=format&fit=crop&w=200&q=80';

export default function AdminReportsPage() {
  const [fromDate, setFromDate] = useState('2026-11-01');
  const [toDate, setToDate] = useState('2026-11-30');
  const [revenue, setRevenue] = useState<RevenueResponse>({ totalRevenue: 0, totalBookings: 0 });
  const [cancelRate, setCancelRate] = useState(0);
  const [topTours, setTopTours] = useState<TopTourRow[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const [revenueRes, statusRes, topToursRes] = await Promise.all([
          apiFetch<RevenueResponse>(`/reports/revenue?from=${fromDate}&to=${toDate}`),
          apiFetch<StatusCountResponse[]>('/reports/bookings-by-status'),
          apiFetch<TopTourResponse[]>('/reports/top-tours'),
        ]);
        setRevenue(revenueRes);
        const total = statusRes.reduce((sum, s) => sum + s.count, 0);
        const cancelled = statusRes
          .filter((s) => s.status === 'cancelled' || s.status === 'rejected')
          .reduce((sum, s) => sum + s.count, 0);
        setCancelRate(total > 0 ? (cancelled / total) * 100 : 0);
        setTopTours(
          topToursRes.map((t, idx) => ({
            rank: idx + 1,
            name: t.tourName,
            bookingCount: t.bookingCount,
            imageUrl: PLACEHOLDER_THUMB,
          })),
        );
      } catch (err) {
        setError(err instanceof ApiError ? err.message : 'Không tải được dữ liệu báo cáo');
      }
    })();
  }, [fromDate, toDate]);

  return (
    <div className="space-y-5">
      {error && (
        <div className="rounded-xl border border-[#FDEAEA] bg-[#FFF5F5] px-4 py-3 text-xs font-semibold text-[#D6372F]">
          {error}
        </div>
      )}

      <ReportFiltersBar
        fromDate={fromDate}
        toDate={toDate}
        onFromDateChange={setFromDate}
        onToDateChange={setToDate}
        onExport={() => window.print()}
      />

      <ReportSummaryCards
        totalRevenue={revenue.totalRevenue}
        totalBookings={revenue.totalBookings}
        cancelRate={cancelRate}
      />

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1.5fr_1fr]">
        {/* Backend chưa có API doanh thu/tỷ lệ theo khu vực theo thời gian, 2 chart này tạm giữ minh họa */}
        <RevenueChartSection />
        <RegionPieChartSection />
      </div>

      <TopSellingToursCard tours={topTours} />
    </div>
  );
}
