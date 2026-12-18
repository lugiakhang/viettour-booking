'use client';

import { useEffect, useMemo, useState } from 'react';
import { apiFetch, ApiError, getAuthToken } from '@/lib/api';
import { ReportFiltersBar } from '@/components/admin-reports/ReportFiltersBar';
import { ReportSummaryCards } from '@/components/admin-reports/ReportSummaryCards';
import { RevenueChartSection, type RevenueByDayPoint } from '@/components/admin-dashboard/RevenueChartSection';
import { RegionPieChartSection, type RevenueByRegionPoint } from '@/components/admin-dashboard/RegionPieChartSection';
import { TopSellingToursCard, type TopTourRow } from '@/components/admin-dashboard/TopSellingToursCard';
import { addDays, formatDay, vnTodayKey } from '@/components/admin-dashboard/date-utils';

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

/** Kiểm tra khoảng ngày người dùng chọn; trả về lời nhắc tiếng Việt nếu chưa hợp lệ. */
function validateRange(from: string, to: string): string | null {
  if (!from || !to) return 'Vui lòng chọn đủ "Từ ngày" và "Đến ngày".';
  if (from > to) return '"Từ ngày" không được lớn hơn "Đến ngày".';
  return null;
}

export default function AdminReportsPage() {
  // Mặc định: 30 ngày gần nhất tính tới hôm nay (giờ Việt Nam).
  const [toDate, setToDate] = useState(() => vnTodayKey());
  const [fromDate, setFromDate] = useState(() => addDays(vnTodayKey(), -29));
  const [revenue, setRevenue] = useState<RevenueResponse>({ totalRevenue: 0, totalBookings: 0 });
  const [rangeBookingCount, setRangeBookingCount] = useState(0);
  const [cancelRate, setCancelRate] = useState(0);
  const [topTours, setTopTours] = useState<TopTourRow[]>([]);
  const [revenueByDay, setRevenueByDay] = useState<RevenueByDayPoint[]>([]);
  const [revenueByRegion, setRevenueByRegion] = useState<RevenueByRegionPoint[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const rangeError = useMemo(() => validateRange(fromDate, toDate), [fromDate, toDate]);

  useEffect(() => {
    if (rangeError) return; // khoảng ngày chưa hợp lệ thì không gọi API, cũng không để số cũ gây hiểu nhầm
    let cancelled = false;
    const query = `from=${fromDate}&to=${toDate}`;
    (async () => {
      setIsLoading(true);
      try {
        const [revenueRes, rangeStatusRes, allStatusRes, topToursRes, byDayRes, byRegionRes] =
          await Promise.all([
            apiFetch<RevenueResponse>(`/reports/revenue?${query}`),
            apiFetch<StatusCountResponse[]>(`/reports/bookings-by-status?${query}`),
            apiFetch<StatusCountResponse[]>('/reports/bookings-by-status'),
            apiFetch<TopTourResponse[]>(`/reports/top-tours?${query}`),
            apiFetch<RevenueByDayPoint[]>(`/reports/revenue-by-day?${query}`),
            apiFetch<RevenueByRegionPoint[]>(`/reports/revenue-by-region?${query}`),
          ]);
        if (cancelled) return;
        setRevenue(revenueRes);
        setRevenueByDay(byDayRes);
        setRevenueByRegion(byRegionRes);
        setRangeBookingCount(rangeStatusRes.reduce((sum, s) => sum + s.count, 0));
        const total = allStatusRes.reduce((sum, s) => sum + s.count, 0);
        const cancelled2 = allStatusRes
          .filter((s) => s.status === 'cancelled' || s.status === 'rejected')
          .reduce((sum, s) => sum + s.count, 0);
        setCancelRate(total > 0 ? (cancelled2 / total) * 100 : 0);
        setTopTours(
          topToursRes.map((t, idx) => ({
            rank: idx + 1,
            name: t.tourName,
            bookingCount: t.bookingCount,
            imageUrl: PLACEHOLDER_THUMB,
          })),
        );
        setError(null);
      } catch (err) {
        if (cancelled) return;
        setError(err instanceof ApiError ? err.message : 'Không tải được dữ liệu báo cáo');
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [fromDate, toDate, rangeError]);

  const handleExport = async () => {
    if (rangeError) return;
    setIsExporting(true);
    try {
      const token = getAuthToken();
      const res = await fetch(`${API_BASE_URL}/reports/export?from=${fromDate}&to=${toDate}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });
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
      setError(null);
    } catch {
      setError('Xuất báo cáo thất bại, vui lòng thử lại.');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="min-w-0 space-y-5">
      {error && !rangeError && (
        <div className="rounded-xl border border-[#FDEAEA] bg-[#FFF5F5] px-4 py-3 text-xs font-semibold text-[#D6372F]" role="alert">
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
        exportDisabled={Boolean(rangeError)}
      />

      {rangeError ? (
        <div
          className="rounded-xl border border-[#FDEAEA] bg-[#FFF5F5] px-4 py-3 text-xs font-semibold text-[#D6372F]"
          role="alert"
          data-testid="range-error"
        >
          {rangeError} Số liệu sẽ hiển thị khi bạn chọn khoảng ngày hợp lệ.
        </div>
      ) : (
        <>
          <ReportSummaryCards
            totalRevenue={revenue.totalRevenue}
            paidBookings={revenue.totalBookings}
            rangeBookings={rangeBookingCount}
            cancelRate={cancelRate}
          />

          <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
            <RevenueChartSection
              data={revenueByDay}
              fromDay={fromDate}
              toDay={toDate}
              isLoading={isLoading}
            />
            <RegionPieChartSection data={revenueByRegion} subtitle="trong khoảng đã chọn" />
          </div>

          <TopSellingToursCard
            tours={topTours}
            subtitle={`${formatDay(fromDate)} – ${formatDay(toDate)}`}
          />
        </>
      )}
    </div>
  );
}
