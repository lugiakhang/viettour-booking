import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { mapApiTourToTourDetail, type ApiTourDetail } from '@/lib/tour-adapter';
import { TourBookingClient } from '@/components/tour-booking/TourBookingClient';

interface TourBookingPageProps {
  params: Promise<{ id: string }>;
}

async function TourBookingContent({ params }: TourBookingPageProps) {
  const { id } = await params;
  const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000';
  const res = await fetch(`${apiBaseUrl}/tours/${id}`, { cache: 'no-store' });
  // 400: mã tour sai dạng (vd /tours/abc) cũng là không tìm thấy.
  if (res.status === 404 || res.status === 400) {
    notFound();
  }
  if (!res.ok) {
    throw new Error('Không tải được thông tin tour');
  }
  const apiTour = (await res.json()) as ApiTourDetail;
  const tour = mapApiTourToTourDetail(apiTour);

  return <TourBookingClient tour={tour} />;
}

export default function TourBookingPage({ params }: TourBookingPageProps) {
  return (
    <div className="flex min-h-screen flex-col bg-[#F8FAFC] text-[#333333]">
      <Navbar />
      <main className="flex-1">
        <Suspense
          fallback={
            <div className="w-full px-4 py-12 text-center text-sm text-[#555555]">
              Đang tải form đặt tour...
            </div>
          }
        >
          <TourBookingContent params={params} />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
