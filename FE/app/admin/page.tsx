'use client';

import { useEffect, useState } from 'react';
import { resolveImageSrc } from '@/lib/tour-adapter';
import { apiFetch, ApiError } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import { DashboardStatsCards } from '@/components/admin-dashboard/DashboardStatsCards';
import {
  RevenueChartSection,
  type RevenueByDayPoint,
  type RevenueRangeOption,
} from '@/components/admin-dashboard/RevenueChartSection';
import { RegionPieChartSection, type RevenueByRegionPoint } from '@/components/admin-dashboard/RegionPieChartSection';
import { RecentBookingsTable, type RecentBookingRow } from '@/components/admin-dashboard/RecentBookingsTable';
import { TopSellingToursCard, type TopTourRow } from '@/components/admin-dashboard/TopSellingToursCard';
import { addDays, formatDepartureDate, vnTodayKey } from '@/components/admin-dashboard/date-utils';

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
  thumbnailUrl: string | null;
  bookingCount: number;
}
interface BookingApiResponse {
  id: string;
  bookingCode: string;
  contactName: string | null;
  status: RecentBookingRow['status'];
  createdAt: string;
  user: { fullName: string } | null;
  tourSchedule: { departureDate: string; tour: { name: string } } | null;
}

const RANGE_OPTIONS: RevenueRangeOption[] = [
  { days: 7, label: '7 ngày' },
  { days: 30, label: '30 ngày' },
  { days: 90, label: '90 ngày' },
];

/** N ngày gần nhất tính tới hôm nay (giờ VN), gồm cả hôm nay. */
function lastDaysRange(days: number) {
  const to = vnTodayKey();
  return { from: addDays(to, -(days - 1)), to };
}

export default function AdminDashboardPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const [revenue, setRevenue] = useState<RevenueResponse>({ totalRevenue: 0, totalBookings: 0 });
  const [pendingCount, setPendingCount] = useState(0);
  const [allBookingsCount, setAllBookingsCount] = useState(0);
  const [recentBookings, setRecentBookings] = useState<RecentBookingRow[]>([]);
  const [topTours, setTopTours] = useState<TopTourRow[]>([]);
  const [revenueByDay, setRevenueByDay] = useState<RevenueByDayPoint[]>([]);
  const [revenueByRegion, setRevenueByRegion] = useState<RevenueByRegionPoint[]>([]);
  const [rangeDays, setRangeDays] = useState(30);
  const [range, setRange] = useState(() => lastDaysRange(30));
  const [isChartLoading, setIsChartLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Tăng số này để tải lại toàn bộ số liệu (khi đơn đổi trạng thái ở trang khác).
  const [refreshTick, setRefreshTick] = useState(0);

  // Đơn đổi trạng thái ở trang khác (sự kiện do trang quản lý đơn phát) thì số liệu tự làm mới.
  useEffect(() => {
    const onChanged = () => setRefreshTick((tick) => tick + 1);
    window.addEventListener('viettour:bookings-changed', onChanged);
    return () => window.removeEventListener('viettour:bookings-changed', onChanged);
  }, []);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    (async () => {
      try {
        // API trả đơn mới nhất trước, có phân trang: chỉ lấy 5 đơn gần nhất, tổng số đọc ở meta.total.
        const bookingsRes = await apiFetch<{ items: BookingApiResponse[]; meta: { total: number } }>(
          '/bookings?limit=5',
        );
        const recent = bookingsRes.items.map((b) => ({
          id: b.id,
          code: b.bookingCode,
          customer: b.contactName ?? b.user?.fullName ?? '—',
          tourName: b.tourSchedule?.tour.name ?? '—',
          departureDate: formatDepartureDate(b.tourSchedule?.departureDate),
          status: b.status,
        }));
        if (!isAdmin) {
          const pendingRes = await apiFetch<{ meta: { total: number } }>('/bookings?status=pending&limit=1');
          if (cancelled) return;
          setRecentBookings(recent);
          setPendingCount(pendingRes.meta.total);
          setAllBookingsCount(bookingsRes.meta.total);
          setError(null);
          return;
        }
        const [revenueRes, statusRes, topToursRes, byRegionRes] = await Promise.all([
          apiFetch<RevenueResponse>('/reports/revenue'),
          apiFetch<StatusCountResponse[]>('/reports/bookings-by-status'),
          apiFetch<TopTourResponse[]>('/reports/top-tours'),
          apiFetch<RevenueByRegionPoint[]>('/reports/revenue-by-region'),
        ]);
        if (cancelled) return;
        setRecentBookings(recent);
        setRevenue(revenueRes);
        setRevenueByRegion(byRegionRes);
        setPendingCount(statusRes.find((s) => s.status === 'pending')?.count ?? 0);
        setAllBookingsCount(statusRes.reduce((sum, s) => sum + s.count, 0));
        setTopTours(
          topToursRes.slice(0, 3).map((t, idx) => ({
            rank: idx + 1,
            name: t.tourName,
            bookingCount: t.bookingCount,
            imageUrl: resolveImageSrc(t.thumbnailUrl),
          })),
        );
        setError(null);
      } catch (err) {
        if (cancelled) return;
        setError(err instanceof ApiError ? err.message : 'Không tải được dữ liệu dashboard');
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [user, isAdmin, refreshTick]);

  // Biểu đồ doanh thu: mỗi lần đổi 7/30/90 ngày là gọi lại API với đúng khoảng ngày đó.
  useEffect(() => {
    if (!isAdmin) return;
    let cancelled = false;
    const nextRange = lastDaysRange(rangeDays);
    (async () => {
      try {
        const byDayRes = await apiFetch<RevenueByDayPoint[]>(
          `/reports/revenue-by-day?from=${nextRange.from}&to=${nextRange.to}`,
        );
        if (cancelled) return; // đã có lần bấm mới hơn
        setRevenueByDay(byDayRes);
        setRange(nextRange);
        setError(null);
      } catch (err) {
        if (cancelled) return;
        setError(err instanceof ApiError ? err.message : 'Không tải được biểu đồ doanh thu');
      } finally {
        if (!cancelled) setIsChartLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [isAdmin, rangeDays, refreshTick]);

  const handleRangeChange = (days: number) => {
    if (days === rangeDays) return;
    setIsChartLoading(true);
    setRangeDays(days);
  };

  return (
    <div className="min-w-0 space-y-5">
      {error && (
        <div className="rounded-xl border border-[#FDEAEA] bg-[#FFF5F5] px-4 py-3 text-xs font-semibold text-[#D6372F]">
          {error}
        </div>
      )}

      {isAdmin ? (
        <>
          <DashboardStatsCards
            totalRevenue={revenue.totalRevenue}
            paidBookings={revenue.totalBookings}
            allBookings={allBookingsCount}
            pendingBookings={pendingCount}
          />

          <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
            <RevenueChartSection
              data={revenueByDay}
              fromDay={range.from}
              toDay={range.to}
              title={`Doanh thu theo ngày (${rangeDays} ngày gần đây)`}
              rangeOptions={RANGE_OPTIONS}
              activeRangeDays={rangeDays}
              onRangeChange={handleRangeChange}
              isLoading={isChartLoading}
            />
            <RegionPieChartSection data={revenueByRegion} subtitle="toàn thời gian" />
          </div>

          <div className="grid grid-cols-1 gap-5 2xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
            <RecentBookingsTable bookings={recentBookings} />
            <TopSellingToursCard tours={topTours} subtitle="toàn thời gian" />
          </div>
        </>
      ) : (
        <>
          <div className="rounded-xl border border-[#EAF4FF] bg-[#F5FAFF] px-4 py-3 text-xs font-semibold text-[#1A73C7]">
            Số liệu doanh thu và top tour chỉ Quản trị viên xem được. Bạn đang xem danh sách đơn đặt tour gần đây.
          </div>
          <RecentBookingsTable bookings={recentBookings} />
        </>
      )}
    </div>
  );
}
