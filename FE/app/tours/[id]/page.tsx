import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { mapApiTourToTourDetail, type ApiTourDetail } from '@/lib/tour-adapter';
import { TourGallery } from '@/components/tour-detail/TourGallery';
import { TourHeaderInfo } from '@/components/tour-detail/TourHeaderInfo';
import { TourOverviewSection } from '@/components/tour-detail/TourOverviewSection';
import { TourItinerarySection } from '@/components/tour-detail/TourItinerarySection';
import { TourPricingSection } from '@/components/tour-detail/TourPricingSection';
import { TourMapSection } from '@/components/tour-detail/TourMapSection';
import { TourReviewsSection } from '@/components/tour-detail/TourReviewsSection';
import { TourBookingSidebar } from '@/components/tour-detail/TourBookingSidebar';

interface TourDetailPageProps {
  params: Promise<{ id: string }>;
}

async function TourDetailContent({ params }: TourDetailPageProps) {
  const { id } = await params;
  const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000';
  const res = await fetch(`${apiBaseUrl}/tours/${id}`, { cache: 'no-store' });
  // 400: mã tour sai dạng (vd /tours/abc) cũng là không tìm thấy.
  if (res.status === 404 || res.status === 400) {
    notFound();
  }
  if (!res.ok) {
    throw new Error('Không tải được chi tiết tour');
  }
  const apiTour = (await res.json()) as ApiTourDetail;
  const tour = mapApiTourToTourDetail(apiTour);

  return (
    <main className="mx-auto w-full min-w-0 max-w-[1440px] flex-1 px-4 py-6 sm:px-8 lg:px-12">
      {tour.status === 'inactive' && (
        <div
          role="status"
          className="mb-4 rounded-xl border border-[#F6A609]/40 bg-[#FFF7E6] px-4 py-3 text-sm font-semibold text-[#9A6700]"
        >
          Tour tạm ngừng bán — hiện chưa nhận đặt chỗ. Vui lòng liên hệ hotline 1900 1234 hoặc xem các tour khác.
        </div>
      )}
      <TourGallery
        tourName={tour.name}
        duration={tour.duration}
        images={tour.gallery}
      />

      <TourHeaderInfo tour={tour} />

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[1fr_340px] lg:items-start">
        <div className="space-y-5">
          <TourOverviewSection tour={tour} />
          <TourItinerarySection itinerary={tour.itinerary} />
          <TourPricingSection
            included={tour.included}
            excluded={tour.excluded}
          />
          <TourMapSection
            departureFrom={tour.departureFrom}
            destination={tour.location}
            travelTimeLabel={tour.travelTimeLabel}
          />
          <TourReviewsSection reviews={tour.reviews} />
        </div>

        <TourBookingSidebar tour={tour} />
      </div>
    </main>
  );
}

export default function TourDetailPage({ params }: TourDetailPageProps) {
  return (
    <div className="flex min-h-screen flex-col bg-[#F8FAFC] text-[#333333]">
      <Navbar />
      <Suspense
        fallback={
          <main className="w-full flex-1 px-4 py-12 text-center text-sm text-[#555555]">
            Đang tải chi tiết tour...
          </main>
        }
      >
        <TourDetailContent params={params} />
      </Suspense>
      <Footer />
    </div>
  );
}
