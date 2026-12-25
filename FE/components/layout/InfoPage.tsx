import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';

interface InfoPageProps {
  title: string;
  sections: { heading: string; body: string }[];
}

/** Khung chung cho trang điều khoản và chính sách. */
export function InfoPage({ title, sections }: InfoPageProps) {
  return (
    <div className="flex min-h-screen flex-col bg-[#F8FAFC] text-[#333333]">
      <Navbar />
      <main className="mx-auto w-full max-w-[760px] flex-1 px-4 py-10 sm:px-8">
        <h1 className="text-2xl font-bold text-[#15355E]">{title}</h1>
        <p className="mt-2 rounded-lg bg-[#FFF7E6] px-4 py-2.5 text-xs font-semibold text-[#9A6700]">
          VietTour là đồ án học phần Quản lý dự án CNTT, không phải dịch vụ thương mại. Nội dung dưới đây chỉ mô tả
          cách trang web hoạt động, không phải cam kết pháp lý.
        </p>
        {sections.map((section) => (
          <section key={section.heading} className="mt-6">
            <h2 className="text-base font-bold text-[#15355E]">{section.heading}</h2>
            <p className="mt-1.5 text-sm leading-relaxed text-[#555555]">{section.body}</p>
          </section>
        ))}
      </main>
      <Footer />
    </div>
  );
}
