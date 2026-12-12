'use client';

import { useEffect, useState } from 'react';
import { apiFetch, ApiError, getAuthToken } from '@/lib/api';
import { ReportFiltersBar } from '@/components/admin-reports/ReportFiltersBar';
import { ReportSummaryCards } from '@/components/admin-reports/ReportSummaryCards';
import { RevenueChartSection, type RevenueByDayPoint } from '@/components/admin-dashboard/RevenueChartSection';
import { RegionPieChartSection, type RevenueByRegionPoint } from '@/components/admin-dashboard/RegionPieChartSection';
import { TopSellingToursCard, type TopTourRow } from '@/components/admin-dashboard/TopSellingToursCard';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000';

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
  const [revenueByDay, setRevenueByDay] = useState<RevenueByDayPoint[]>([]);
  const [revenueByRegion, setRevenueByRegion] = useState<RevenueByRegionPoint[]>([]);
  const [isExporting, setIsExporting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const [revenueRes, statusRes, topToursRes, byDayRes, byRegionRes] = await Promise.all([
          apiFetch<RevenueResponse>(`/reports/revenue?from=${fromDate}&to=${toDate}`),
          apiFetch<StatusCountResponse[]>('/reports/bookings-by-status'),
          apiFetch<TopTourResponse[]>('/reports/top-tours'),
          apiFetch<RevenueByDayPoint[]>(`/reports/revenue-by-day?from=${fromDate}&to=${toDate}`),
          apiFetch<RevenueByRegionPoint[]>(`/reports/revenue-by-region?from=${fromDate}&to=${toDate}`),
        ]);
        setRevenue(revenueRes);
        setRevenueByDay(byDayRes);
        setRevenueByRegion(byRegionRes);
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

  const handleExport = async () => {
    setIsExporting(true);
    try {
      const token = getAuthToken();
      const res = await fetch(
        `${API_BASE_URL}/reports/export?from=${fromDate}&to=${toDate}`,
        { headers: token ? { Authorization: `Bearer ${token}` } : undefined },
      );
      if (!res.ok) throw new Error('Xuất báo cáo thất bại');
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `bao-cao-thong-ke-${fromDate}-den-${toDate}.csv`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch {
      alert('Xuất báo cáo thất bại, vui lòng thử lại.');
    } finally {
      setIsExporting(false);
    }
  };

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
        onExport={handleExport}
        isExporting={isExporting}
      />

      <ReportSummaryCards
        totalRevenue={revenue.totalRevenue}
        totalBookings={revenue.totalBookings}
        cancelRate={cancelRate}
      />

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1.5fr_1fr]">
        <RevenueChartSection data={revenueByDay} />
        <RegionPieChartSection data={revenueByRegion} />
      </div>

      <TopSellingToursCard tours={topTours} />
    </div>
  );
}
