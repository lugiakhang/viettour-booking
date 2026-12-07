'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Suspense, useState } from 'react';
import { useAuth } from '@/lib/auth-context';

const NAV_LINK_ACTIVE = 'border-b-2 border-[#F97316] pb-1 font-semibold text-[#15355E]';
const NAV_LINK_IDLE = 'pb-1 transition-colors hover:text-[#F97316]';
const MOBILE_LINK_ACTIVE = 'rounded-lg bg-[#EAF4FF] px-3 py-2 font-semibold text-[#15355E]';
const MOBILE_LINK_IDLE = 'rounded-lg px-3 py-2 hover:bg-slate-50';

// usePathname() chặn prerender của Next.js 16 (Cache Components) nếu không nằm
// trong Suspense — tách riêng ra 1 leaf component chỉ để đọc pathname, fallback
// dùng pathname=null (mọi link ở trạng thái idle) để tránh layout shift đáng kể.
function NavbarWithPathname() {
  const pathname = usePathname();
  return <NavbarView pathname={pathname} />;
}

export function Navbar() {
  return (
    <Suspense fallback={<NavbarView pathname={null} />}>
      <NavbarWithPathname />
    </Suspense>
  );
}

function NavbarView({ pathname }: { pathname: string | null }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const router = useRouter();
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
    setAccountMenuOpen(false);
    setMobileOpen(false);
    router.push('/');
  };

  const isActive = (href: string) =>
    pathname !== null && (href === '/' ? pathname === '/' : pathname.startsWith(href));

  return (
    <header className="sticky top-0 z-40 border-b border-slate-100 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 w-full max-w-[1440px] items-center justify-between px-4 sm:px-8 lg:px-12">
        <Link href="/" className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#15355E] text-white">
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
          <span className="text-2xl font-bold tracking-tight">
            <span className="text-[#15355E]">Viet</span>
            <span className="text-[#F97316]">Tour</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-8 text-[15px] font-medium text-[#333333] md:flex">
          <Link href="/" className={isActive('/') ? NAV_LINK_ACTIVE : NAV_LINK_IDLE}>
            Trang chủ
          </Link>
          <div className="group relative">
            <Link
              href="/tours"
              className={`flex items-center gap-1 ${isActive('/tours') ? NAV_LINK_ACTIVE : NAV_LINK_IDLE}`}
            >
              <span>Tour du lịch</span>
              <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                <path
                  fillRule="evenodd"
                  d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
                  clipRule="evenodd"
                />
              </svg>
            </Link>
            <div className="invisible absolute left-0 top-full w-48 rounded-lg border border-slate-100 bg-white py-2 opacity-0 shadow-lg transition-all group-hover:visible group-hover:opacity-100">
              <Link
                href="/tours?region=mien_bac"
                className="block px-4 py-2 text-sm text-[#333333] hover:bg-[#EAF4FF] hover:text-[#15355E]"
              >
                Du lịch Miền Bắc
              </Link>
              <Link
                href="/tours?region=mien_trung"
                className="block px-4 py-2 text-sm text-[#333333] hover:bg-[#EAF4FF] hover:text-[#15355E]"
              >
                Du lịch Miền Trung
              </Link>
              <Link
                href="/tours?region=mien_nam"
                className="block px-4 py-2 text-sm text-[#333333] hover:bg-[#EAF4FF] hover:text-[#15355E]"
              >
                Du lịch Miền Nam
              </Link>
            </div>
          </div>
          <Link href="/gioi-thieu" className={isActive('/gioi-thieu') ? NAV_LINK_ACTIVE : NAV_LINK_IDLE}>
            Giới thiệu
          </Link>
          <Link href="/lien-he" className={isActive('/lien-he') ? NAV_LINK_ACTIVE : NAV_LINK_IDLE}>
            Liên hệ
          </Link>
        </nav>

        <div className="hidden items-center gap-4 md:flex">
          <Link
            href="/tours"
            aria-label="Tìm kiếm tour"
            className="rounded-full p-2 text-[#555555] transition-colors hover:bg-slate-100 hover:text-[#15355E]"
          >
            <svg
              className="h-5 w-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.3-4.3" />
            </svg>
          </Link>
          <span className="h-5 w-px bg-slate-200" />
          {user ? (
            <div className="relative">
              <button
                type="button"
                onClick={() => setAccountMenuOpen((v) => !v)}
                className="flex items-center gap-2 rounded-full border border-slate-200 py-1.5 pl-1.5 pr-3 text-sm font-semibold text-[#15355E] hover:bg-slate-50"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#EAF4FF] text-xs font-bold text-[#1A73C7]">
                  {user.fullName.charAt(0).toUpperCase()}
                </span>
                <span className="max-w-[120px] truncate">{user.fullName}</span>
              </button>
              {accountMenuOpen && (
                <div className="absolute right-0 top-full mt-2 w-48 rounded-lg border border-slate-100 bg-white py-2 shadow-lg">
                  <Link
                    href="/profile"
                    className="block px-4 py-2 text-sm text-[#333333] hover:bg-[#EAF4FF] hover:text-[#15355E]"
                    onClick={() => setAccountMenuOpen(false)}
                  >
                    Trang cá nhân
                  </Link>
                  {(user.role === 'admin' || user.role === 'staff') && (
                    <Link
                      href="/admin"
                      className="block px-4 py-2 text-sm text-[#333333] hover:bg-[#EAF4FF] hover:text-[#15355E]"
                      onClick={() => setAccountMenuOpen(false)}
                    >
                      Trang quản trị
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="block w-full px-4 py-2 text-left text-sm text-[#D6372F] hover:bg-[#FDEAEA]"
                  >
                    Đăng xuất
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link
              href="/dang-nhap"
              className="flex items-center gap-2 rounded-full bg-[#F97316] px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#ea660c]"
            >
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 12a5 5 0 1 0-5-5 5 5 0 0 0 5 5Zm0 2c-4.42 0-8 2.24-8 5v1h16v-1c0-2.76-3.58-5-8-5Z" />
              </svg>
              <span>Đăng nhập / Đăng ký</span>
            </Link>
          )}
        </div>

        <button
          type="button"
          aria-label="Mở menu"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="rounded-lg p-2 text-[#15355E] hover:bg-slate-100 md:hidden"
        >
          <svg
            className="h-6 w-6"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            {mobileOpen ? (
              <path d="M6 18 18 6M6 6l12 12" />
            ) : (
              <path d="M4 6h16M4 12h16M4 18h16" />
            )}
          </svg>
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-slate-100 bg-white px-4 pb-4 pt-2 md:hidden">
          <div className="flex flex-col gap-2 text-sm font-medium text-[#333333]">
            <Link
              href="/"
              className={isActive('/') ? MOBILE_LINK_ACTIVE : MOBILE_LINK_IDLE}
              onClick={() => setMobileOpen(false)}
            >
              Trang chủ
            </Link>
            <Link
              href="/tours"
              className={isActive('/tours') ? MOBILE_LINK_ACTIVE : MOBILE_LINK_IDLE}
              onClick={() => setMobileOpen(false)}
            >
              Tour du lịch
            </Link>
            <Link
              href="/gioi-thieu"
              className={isActive('/gioi-thieu') ? MOBILE_LINK_ACTIVE : MOBILE_LINK_IDLE}
              onClick={() => setMobileOpen(false)}
            >
              Giới thiệu
            </Link>
            <Link
              href="/lien-he"
              className={isActive('/lien-he') ? MOBILE_LINK_ACTIVE : MOBILE_LINK_IDLE}
              onClick={() => setMobileOpen(false)}
            >
              Liên hệ
            </Link>
            {user ? (
              <>
                <Link
                  href="/profile"
                  className={isActive('/profile') ? MOBILE_LINK_ACTIVE : MOBILE_LINK_IDLE}
                  onClick={() => setMobileOpen(false)}
                >
                  Trang cá nhân ({user.fullName})
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="mt-2 rounded-full border border-[#D6372F] px-4 py-2.5 text-center font-semibold text-[#D6372F]"
                >
                  Đăng xuất
                </button>
              </>
            ) : (
              <Link
                href="/dang-nhap"
                className="mt-2 rounded-full bg-[#F97316] px-4 py-2.5 text-center font-semibold text-white"
                onClick={() => setMobileOpen(false)}
              >
                Đăng nhập / Đăng ký
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
