import Link from 'next/link';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col bg-[#F8FAFC] text-[#333333]">
      <Navbar />
      <main className="flex flex-1 items-center justify-center px-4 py-16">
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <p className="text-4xl font-extrabold text-[#F97316]">404</p>
          <h1 className="mt-2 text-lg font-bold text-[#15355E]">Không tìm thấy trang</h1>
          <p className="mt-2 text-sm text-[#555555]">
            Trang hoặc tour bạn tìm không tồn tại, hoặc đường dẫn bị sai.
          </p>
          <Link
            href="/"
            className="mt-5 inline-block rounded-xl bg-[#F97316] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#ea660c]"
          >
            Về trang chủ
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  );
}
