import { Suspense } from 'react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { ToursListClient } from '@/components/tours-list/ToursListClient';

export default function ToursPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#F8FAFC] text-[#333333]">
      <Navbar />
      <main className="flex-1">
        <Suspense
          fallback={
            <div className="w-full px-4 py-12 text-center text-sm text-[#555555]">
              Đang tải danh sách tour...
            </div>
          }
        >
          <ToursListClient />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
