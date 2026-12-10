'use client';

import { useEffect, useState } from 'react';
import { apiFetch, ApiError } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import { DashboardStatsCards } from '@/components/admin-dashboard/DashboardStatsCards';
import { RevenueChartSection } from '@/components/admin-dashboard/RevenueChartSection';
import { RegionPieChartSection } from '@/components/admin-dashboard/RegionPieChartSection';
import { RecentBookingsTable, type RecentBookingRow } from '@/components/admin-dashboard/RecentBookingsTable';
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
interface BookingApiResponse {
  bookingCode: string;
  status: RecentBookingRow['status'];
  createdAt: string;
  user: { fullName: string } | null;
  tourSchedule: { tour: { name: string } } | null;
}

const PLACEHOLDER_THUMB =
  'https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?auto=format&fit=crop&w=200&q=80';
const formatDate = (iso: string) => new Date(iso).toLocaleDateString('vi-VN');

export default function AdminDashboardPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const [revenue, setRevenue] = useState<RevenueResponse>({ totalRevenue: 0, totalBookings: 0 });
  const [pendingCount, setPendingCount] = useState(0);
  const [recentBookings, setRecentBookings] = useState<RecentBookingRow[]>([]);
  const [topTours, setTopTours] = useState<TopTourRow[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;

    (async () => {
      try {
        const bookingsRes = await apiFetch<BookingApiResponse[]>('/bookings');
        setRecentBookings(
          bookingsRes.slice(0, 5).map((b) => ({
            code: b.bookingCode,
            customer: b.user?.fullName ?? '—',
            tourName: b.tourSchedule?.tour.name ?? '—',
            date: formatDate(b.createdAt),
            status: b.status,
          })),
        );
        setPendingCount(bookingsRes.filter((b) => b.status === 'pending').length);

        if (isAdmin) {
          const [revenueRes, statusRes, topToursRes] = await Promise.all([
            apiFetch<RevenueResponse>('/reports/revenue'),
            apiFetch<StatusCountResponse[]>('/reports/bookings-by-status'),
            apiFetch<TopTourResponse[]>('/reports/top-tours'),
          ]);
          setRevenue(revenueRes);
          setPendingCount(statusRes.find((s) => s.status === 'pending')?.count ?? 0);
          setTopTours(
            topToursRes.slice(0, 3).map((t, idx) => ({
              rank: idx + 1,
              name: t.tourName,
              bookingCount: t.bookingCount,
              imageUrl: PLACEHOLDER_THUMB,
            })),
          );
        }
      } catch (err) {
        setError(err instanceof ApiError ? err.message : 'Không tải được dữ liệu dashboard');
      }
    })();
  }, [user, isAdmin]);

  return (
    <div className="space-y-5">
      {error && (
        <div className="rounded-xl border border-[#FDEAEA] bg-[#FFF5F5] px-4 py-3 text-xs font-semibold text-[#D6372F]">
          {error}
        </div>
      )}

      {isAdmin ? (
        <>
          <DashboardStatsCards
            totalRevenue={revenue.totalRevenue}
            totalBookings={revenue.totalBookings}
            pendingBookings={pendingCount}
          />

          <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1.5fr_1fr]">
            {/* Backend chưa có API trả doanh thu theo từng ngày / theo khu vực (chỉ có tổng theo khoảng ngày),
                nên 2 biểu đồ dưới đây tạm giữ dữ liệu minh họa cho tới khi có endpoint time-series thật. */}
            <RevenueChartSection />
            <RegionPieChartSection />
          </div>

          <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1.6fr_1fr]">
            <RecentBookingsTable bookings={recentBookings} />
            <TopSellingToursCard tours={topTours} />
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
