'use client';

import Image from 'next/image';
import Link from 'next/link';
import { type FormEvent } from 'react';

interface ToursHeroBannerProps {
  search: string;
  departureDate: string;
  guests: string;
  onSearchChange: (value: string) => void;
  onDateChange: (value: string) => void;
  onGuestsChange: (value: string) => void;
  onSubmit: (e: FormEvent) => void;
}

export function ToursHeroBanner({
  search,
  departureDate,
  guests,
  onSearchChange,
  onDateChange,
  onGuestsChange,
  onSubmit,
}: ToursHeroBannerProps) {
  return (
    <section className="relative overflow-hidden bg-[#0E2A4A] py-8 sm:py-10">
      <Image
        src="https://images.unsplash.com/photo-1528127269322-539801943592?auto=format&fit=crop&w=1600&q=80"
        alt="Khám phá Việt Nam"
        fill
        priority
        sizes="100vw"
        className="object-cover object-center"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-[#0E2A4A]/80 via-[#15355E]/55 to-[#0E2A4A]/35" />

      <div className="relative z-10 mx-auto w-full max-w-[1440px] px-4 sm:px-8 lg:px-12">
        <nav className="flex items-center gap-2 text-xs font-medium text-white/90">
          <Link href="/" className="flex items-center gap-1 hover:text-[#F6A609]">
            <span>🏠</span>
            <span>Trang chủ</span>
          </Link>
          <span>/</span>
          <span className="text-white">Danh sách tour</span>
        </nav>

        <h1 className="mt-4 text-3xl font-bold leading-tight text-white drop-shadow sm:text-4xl">
          Khám phá <span className="text-[#F6A609]">Việt Nam</span>
          <br />
          cùng hàng ngàn tour hấp dẫn
        </h1>
        <p className="mt-2 text-sm font-medium text-white/90 sm:text-base">
          Trải nghiệm những hành trình tuyệt vời nhất!
        </p>

        <form
          onSubmit={onSubmit}
          className="mt-6 grid w-full max-w-6xl grid-cols-1 gap-3 rounded-2xl bg-white p-3 shadow-xl sm:grid-cols-2 lg:grid-cols-[1.2fr_1.1fr_1fr_auto] lg:items-center lg:gap-2"
        >
          <div className="flex items-center gap-2.5 rounded-xl border border-slate-200 px-3 py-2">
            <svg
              className="h-5 w-5 shrink-0 text-[#555555]"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M12 21s-6-5.686-6-10a6 6 0 1 1 12 0c0 4.314-6 10-6 10Z" />
              <circle cx="12" cy="11" r="2.5" />
            </svg>
            <div className="w-full">
              <span className="block text-[11px] font-semibold text-[#777777]">
                Điểm đến
              </span>
              <input
                type="text"
                value={search}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Nhập điểm đến..."
                className="w-full bg-transparent text-sm text-[#333333] outline-none placeholder:text-[#999999]"
              />
            </div>
          </div>

          <div className="flex items-center gap-2.5 rounded-xl border border-slate-200 px-3 py-2">
            <svg
              className="h-5 w-5 shrink-0 text-[#555555]"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <rect x="3" y="4" width="18" height="18" rx="2" />
              <path d="M16 2v4M8 2v4M3 10h18" />
            </svg>
            <div className="w-full">
              <span className="block text-[11px] font-semibold text-[#777777]">
                Khởi hành từ ngày
              </span>
              <input
                type="date"
                value={departureDate}
                onChange={(e) => onDateChange(e.target.value)}
                className="w-full bg-transparent text-sm text-[#333333] outline-none"
              />
            </div>
          </div>

          <div className="flex items-center gap-2.5 rounded-xl border border-slate-200 px-3 py-2">
            <svg
              className="h-5 w-5 shrink-0 text-[#555555]"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
            </svg>
            <div className="w-full">
              <span className="block text-[11px] font-semibold text-[#777777]">
                Số người
              </span>
              <select
                value={guests}
                onChange={(e) => onGuestsChange(e.target.value)}
                className="w-full bg-transparent text-sm font-medium text-[#333333] outline-none"
              >
                <option value="1">1 người</option>
                <option value="2">2 người</option>
                <option value="4">4 người</option>
                <option value="6">6+ người</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            className="flex h-full items-center justify-center gap-2 rounded-xl bg-[#F97316] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#ea660c]"
          >
            <svg
              className="h-4 w-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
            >
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.3-4.3" />
            </svg>
            <span>Tìm kiếm</span>
          </button>
        </form>
      </div>
    </section>
  );
}
