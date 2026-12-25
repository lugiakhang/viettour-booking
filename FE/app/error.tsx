'use client';

import Link from 'next/link';
import { useEffect } from 'react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';

export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-screen flex-col bg-[#F8FAFC] text-[#333333]">
      <Navbar />
      <main className="flex flex-1 items-center justify-center px-4 py-16">
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <h1 className="text-lg font-bold text-[#15355E]">Đã có lỗi xảy ra</h1>
          <p className="mt-2 text-sm text-[#555555]">
            Trang chưa tải được. Vui lòng thử lại sau ít phút.
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => retry()}
              className="rounded-xl bg-[#F97316] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#ea660c]"
            >
              Thử lại
            </button>
            <Link
              href="/"
              className="rounded-xl border border-[#15355E] px-5 py-2.5 text-sm font-bold text-[#15355E] hover:bg-slate-50"
            >
              Về trang chủ
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
