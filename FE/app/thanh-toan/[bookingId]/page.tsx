import { Suspense } from 'react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { PaymentPageClient } from '@/components/payment/PaymentPageClient';

interface PaymentPageProps {
  params: Promise<{ bookingId: string }>;
}

async function PaymentContent({ params }: PaymentPageProps) {
  const { bookingId } = await params;
  return <PaymentPageClient bookingId={bookingId} />;
}

export default function PaymentPage({ params }: PaymentPageProps) {
  return (
    <div className="flex min-h-screen flex-col bg-[#F8FAFC] text-[#333333]">
      <Navbar />
      <main className="flex-1">
        <Suspense
          fallback={
            <div className="w-full px-4 py-12 text-center text-sm text-[#555555]">
              Đang tải thông tin thanh toán...
            </div>
          }
        >
          <PaymentContent params={params} />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
