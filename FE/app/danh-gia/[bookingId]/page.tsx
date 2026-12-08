import { Suspense } from 'react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { ReviewPageClient } from '@/components/review/ReviewPageClient';

interface ReviewPageProps {
  params: Promise<{ bookingId: string }>;
}

async function ReviewContent({ params }: ReviewPageProps) {
  const { bookingId } = await params;
  return <ReviewPageClient bookingId={bookingId} />;
}

export default function ReviewPage({ params }: ReviewPageProps) {
  return (
    <div className="flex min-h-screen flex-col bg-[#F8FAFC] text-[#333333]">
      <Navbar />
      <main className="flex-1">
        <section className="mx-auto w-full max-w-[720px] px-4 py-8 sm:px-8">
          <h1 className="text-xl font-bold text-[#15355E] sm:text-2xl">Viết đánh giá</h1>
          <p className="mt-1 text-sm text-[#777777]">
            Cảm ơn bạn đã đồng hành cùng VietTour — hãy chia sẻ trải nghiệm để giúp những du khách khác!
          </p>

          <div className="mt-6">
            <Suspense
              fallback={
                <div className="py-12 text-center text-sm text-[#555555]">Đang tải form đánh giá...</div>
              }
            >
              <ReviewContent params={params} />
            </Suspense>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
