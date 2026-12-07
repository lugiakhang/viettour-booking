'use client';

import Link from 'next/link';
import { useState, type FormEvent } from 'react';

export function Footer() {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail('');
  };

  return (
    <footer className="mt-14 bg-[#0E2A4A] text-white">
      <div className="mx-auto w-full max-w-[1440px] px-4 py-12 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-5">
          <div>
            <Link href="/" className="inline-flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10">
                <svg
                  className="h-5 w-5 text-[#F97316]"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M22 2 11 13" />
                  <path d="M22 2 15 22l-4-9-9-4 20-7Z" />
                </svg>
              </span>
              <span className="text-2xl font-bold">
                Viet<span className="text-[#F97316]">Tour</span>
              </span>
            </Link>
            <p className="mt-3 text-sm italic text-slate-300">
              Đi để khám phá thế giới!
            </p>
          </div>

          <div>
            <h3 className="text-sm font-bold uppercase tracking-wide text-white">
              Liên kết nhanh
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-300">
              <li>
                <Link href="/" className="hover:text-[#F97316]">
                  Trang chủ
                </Link>
              </li>
              <li>
                <Link href="/tours" className="hover:text-[#F97316]">
                  Tour du lịch
                </Link>
              </li>
              <li>
                <Link href="/gioi-thieu" className="hover:text-[#F97316]">
                  Giới thiệu
                </Link>
              </li>
              <li>
                <Link href="/lien-he" className="hover:text-[#F97316]">
                  Liên hệ
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold uppercase tracking-wide text-white">
              Thông tin liên hệ
            </h3>
            <ul className="mt-3 space-y-2.5 text-sm text-slate-300">
              <li className="flex items-center gap-2">
                <span>📞</span>
                <span>1900 1234</span>
              </li>
              <li className="flex items-center gap-2">
                <span>✉️</span>
                <span>info@viettour.vn</span>
              </li>
              <li className="flex items-start gap-2">
                <span>📍</span>
                <span>Số 123 Nguyễn Văn Cừ, Quận 1, TP. Hồ Chí Minh</span>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold uppercase tracking-wide text-white">
              Kết nối với chúng tôi
            </h3>
            <div className="mt-3 flex items-center gap-3">
              <a
                href="#facebook"
                aria-label="Facebook"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-[#1877F2] text-sm font-bold text-white transition hover:opacity-90"
              >
                f
              </a>
              <a
                href="#youtube"
                aria-label="YouTube"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-[#FF0000] text-xs font-bold text-white transition hover:opacity-90"
              >
                ▶
              </a>
              <a
                href="#zalo"
                aria-label="Zalo"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-[#0068FF] text-xs font-bold text-white transition hover:opacity-90"
              >
                Zalo
              </a>
              <a
                href="#tiktok"
                aria-label="TikTok"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-black text-xs font-bold text-white transition hover:opacity-90"
              >
                ♪
              </a>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-bold uppercase tracking-wide text-white">
              Đăng ký nhận tin
            </h3>
            <p className="mt-2 text-xs text-slate-300">
              Nhận ưu đãi và thông tin tour mới nhất
            </p>
            <form onSubmit={handleSubscribe} className="mt-3 flex">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Nhập email của bạn"
                className="w-full rounded-l-lg bg-white px-3 py-2 text-xs text-[#333333] outline-none placeholder:text-[#777777]"
              />
              <button
                type="submit"
                aria-label="Gửi đăng ký"
                className="rounded-r-lg bg-[#F97316] px-3 py-2 text-sm font-bold text-white transition hover:bg-[#ea660c]"
              >
                →
              </button>
            </form>
            {subscribed && (
              <p className="mt-1.5 text-xs text-[#E8F7EC]">
                Đã đăng ký nhận thông báo ưu đãi!
              </p>
            )}
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-slate-300 sm:flex-row">
          <p>© 2026 VietTour. Bảo lưu mọi quyền.</p>
          <div className="flex items-center gap-4">
            <Link href="/chinh-sach-bao-mat" className="hover:text-white">
              Chính sách bảo mật
            </Link>
            <span>|</span>
            <Link href="/dieu-khoan-su-dung" className="hover:text-white">
              Điều khoản sử dụng
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
