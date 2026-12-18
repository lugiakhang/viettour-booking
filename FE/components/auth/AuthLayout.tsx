import Link from 'next/link';
import type { ReactNode } from 'react';

interface AuthLayoutProps {
  title: string;
  subtitle: string;
  children: ReactNode;
}

export function AuthLayout({ title, subtitle, children }: AuthLayoutProps) {
  return (
    <div className="flex min-h-screen bg-[#F8FAFC] text-[#333333]">
      <div className="relative hidden w-[42%] flex-col justify-between overflow-hidden bg-[#0E2A4A] p-10 text-white lg:flex">
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#15355E] via-[#0E2A4A] to-[#1A3A66] opacity-95" />
        <div className="relative z-10">
          <Link href="/" className="inline-flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10">
              <svg className="h-5 w-5 text-[#F97316]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M22 2 11 13" />
                <path d="M22 2 15 22l-4-9-9-4 20-7Z" />
              </svg>
            </span>
            <span className="text-2xl font-bold">
              Viet<span className="text-[#F97316]">Tour</span>
            </span>
          </Link>
        </div>

        <div className="relative z-10">
          <blockquote className="text-xl font-semibold leading-relaxed">
            &ldquo;Mỗi hành trình là một câu chuyện mới. Hãy để VietTour đồng hành cùng bạn khám phá Việt Nam.&rdquo;
          </blockquote>
          <p className="mt-4 text-sm text-slate-300">
            Hơn 10.000+ khách hàng đã tin tưởng lựa chọn VietTour cho các chuyến đi của mình.
          </p>
        </div>

        <div className="relative z-10 flex items-center gap-6 text-sm text-slate-300">
          <span>1900 1234</span>
          <span className="h-4 w-px bg-white/20" />
          <span>info@viettour.vn</span>
        </div>
      </div>

      <div className="flex w-full flex-1 items-center justify-center px-4 py-10 sm:px-8 lg:w-[58%]">
        <div className="w-full max-w-md">
          <div className="mb-8 flex items-center justify-center lg:hidden">
            <Link href="/" className="inline-flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#15355E] text-white">
                <svg className="h-5 w-5 text-[#F97316]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M22 2 11 13" />
                  <path d="M22 2 15 22l-4-9-9-4 20-7Z" />
                </svg>
              </span>
              <span className="text-2xl font-bold tracking-tight">
                <span className="text-[#15355E]">Viet</span>
                <span className="text-[#F97316]">Tour</span>
              </span>
            </Link>
          </div>

          <h1 className="text-2xl font-bold text-[#15355E]">{title}</h1>
          <p className="mt-1.5 text-sm text-[#777777]">{subtitle}</p>

          <div className="mt-7">{children}</div>
        </div>
      </div>
    </div>
  );
}
