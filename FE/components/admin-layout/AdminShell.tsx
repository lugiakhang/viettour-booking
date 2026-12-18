'use client';

import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { useAuth, type AuthUser } from '@/lib/auth-context';
import { apiFetch } from '@/lib/api';

/** Sự kiện do trang quản lý đơn phát sau mỗi lần đổi trạng thái đơn thành công. */
const BOOKINGS_CHANGED_EVENT = 'viettour:bookings-changed';
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000';

function resolveAvatarUrl(avatarUrl: string | null | undefined): string | null {
  if (!avatarUrl) return null;
  return avatarUrl.startsWith('http') ? avatarUrl : `${API_BASE_URL}${avatarUrl}`;
}

function getInitials(fullName: string | undefined): string {
  const parts = (fullName ?? '').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'AD';
  const first = parts[0][0] ?? '';
  const last = parts.length > 1 ? (parts[parts.length - 1][0] ?? '') : '';
  return (first + last).toUpperCase();
}

function HeaderAvatar({ fullName, avatarUrl }: { fullName?: string; avatarUrl?: string | null }) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const src = resolveAvatarUrl(avatarUrl);
  if (src && src !== failedUrl) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- ảnh do BE phục vụ, có chữ cái đầu dự phòng khi lỗi
      <img
        src={src}
        alt={fullName ?? 'Ảnh đại diện'}
        width={34}
        height={34}
        data-testid="header-avatar"
        onError={() => setFailedUrl(src)}
        className="h-[34px] w-[34px] rounded-full object-cover"
      />
    );
  }
  return (
    <span
      aria-label={fullName ?? 'Ảnh đại diện'}
      data-testid="header-avatar-initials"
      className="flex h-[34px] w-[34px] items-center justify-center rounded-full bg-[#1A73C7] text-xs font-bold text-white"
    >
      {getInitials(fullName)}
    </span>
  );
}

const ROLE_LABELS: Record<AuthUser['role'], string> = {
  customer: 'Khách hàng',
  staff: 'Nhân viên',
  admin: 'Quản trị viên',
};

const ADMIN_NAV = [
  {
    label: 'Dashboard',
    href: '/admin',
    roles: ['staff', 'admin'] as AuthUser['role'][],
    icon: (
      <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 3 2 12h3v8h6v-6h2v6h6v-8h3L12 3Z" />
      </svg>
    ),
  },
  {
    label: 'Quản lý tour',
    href: '/admin/tours',
    roles: ['staff', 'admin'] as AuthUser['role'][],
    icon: (
      <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
        <path d="M9 3h6a2 2 0 0 1 2 2v1h3a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h3V5a2 2 0 0 1 2-2Zm0 3h6V5H9v1Z" />
      </svg>
    ),
  },
  {
    label: 'Quản lý đơn đặt tour',
    href: '/admin/bookings',
    roles: ['staff', 'admin'] as AuthUser['role'][],
    icon: (
      <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
        <path d="M7 2v2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-2V2h-2v2H9V2H7Zm12 8H5v10h14V10Z" />
      </svg>
    ),
  },
  {
    label: 'Quản lý tài khoản',
    href: '/admin/users',
    roles: ['admin'] as AuthUser['role'][],
    icon: (
      <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
        <path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5s-3 1.34-3 3 1.34 3 3 3Zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5 5 6.34 5 8s1.34 3 3 3Zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5Z" />
      </svg>
    ),
  },
  {
    label: 'Quản lý danh mục',
    href: '/admin/categories',
    roles: ['staff', 'admin'] as AuthUser['role'][],
    icon: (
      <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
        <path d="M4 4h7v7H4V4Zm9 0h7v7h-7V4ZM4 13h7v7H4v-7Zm9 0h7v7h-7v-7Z" />
      </svg>
    ),
  },
  {
    label: 'Báo cáo thống kê',
    href: '/admin/reports',
    roles: ['admin'] as AuthUser['role'][],
    icon: (
      <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
        <path d="M4 20h16v2H4v-2Zm2-4h3v3H6v-3Zm5-5h3v8h-3v-8Zm5-4h3v12h-3V7Z" />
      </svg>
    ),
  },
  {
    label: 'Cấu hình chatbot',
    href: '/admin/chatbot',
    roles: ['admin'] as AuthUser['role'][],
    icon: (
      <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
        <path d="M20 2H4a2 2 0 0 0-2 2v18l4-4h14a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2Z" />
      </svg>
    ),
  },
  {
    label: 'Cấu hình thanh toán',
    href: '/admin/payment-config',
    roles: ['admin'] as AuthUser['role'][],
    icon: (
      <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
        <path d="M4 6h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1Zm0 3v2h16V9H4Zm2 5h4v2H6v-2Z" />
      </svg>
    ),
  },
  {
    label: 'Tin nhắn liên hệ',
    href: '/admin/contacts',
    roles: ['admin'] as AuthUser['role'][],
    icon: (
      <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
        <path d="M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Zm0 2v.01L12 12l8-5.99V6H4Zm16 2.24-7.4 5.55a1 1 0 0 1-1.2 0L4 8.24V18h16V8.24Z" />
      </svg>
    ),
  },
];

function getPageTitle(pathname: string) {
  if (pathname.startsWith('/admin/tours')) return 'Quản lý tour';
  if (pathname.startsWith('/admin/bookings')) return 'Quản lý đơn đặt tour';
  if (pathname.startsWith('/admin/users')) return 'Quản lý tài khoản';
  if (pathname.startsWith('/admin/categories')) return 'Quản lý danh mục';
  if (pathname.startsWith('/admin/reports')) return 'Báo cáo thống kê';
  if (pathname.startsWith('/admin/chatbot')) return 'Cấu hình chatbot';
  if (pathname.startsWith('/admin/payment-config')) return 'Cấu hình thanh toán';
  if (pathname.startsWith('/admin/contacts')) return 'Tin nhắn liên hệ';
  return 'Tổng quan';
}

export function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [pendingCount, setPendingCount] = useState(0);
  const [bellNonce, setBellNonce] = useState(0);
  const pendingRequestId = useRef(0);
  const { user } = useAuth();
  const visibleNav = ADMIN_NAV.filter((item) => !user || item.roles.includes(user.role));
  const roleLabel = user ? ROLE_LABELS[user.role] : '';

  // Tải lại số đơn chờ duyệt. Bỏ qua kết quả của các lần gọi cũ hơn (tránh số cũ ghi đè số mới).
  const refreshPendingCount = useCallback(() => {
    if (!user) return;
    const requestId = ++pendingRequestId.current;
    apiFetch<unknown[]>('/bookings?status=pending')
      .then((res) => {
        if (requestId === pendingRequestId.current) setPendingCount(res.length);
      })
      .catch(() => {
        // Lỗi mạng thoáng qua: giữ nguyên số đang hiển thị thay vì nhảy về 0.
      });
  }, [user]);

  useEffect(() => {
    refreshPendingCount();
  }, [refreshPendingCount, pathname]);

  // Trang quản lý đơn phát sự kiện sau khi duyệt/từ chối/hủy...: chuông giảm ngay, không cần F5.
  useEffect(() => {
    window.addEventListener(BOOKINGS_CHANGED_EVENT, refreshPendingCount);
    return () => window.removeEventListener(BOOKINGS_CHANGED_EVENT, refreshPendingCount);
  }, [refreshPendingCount]);

  const onBookingsPage = pathname.startsWith('/admin/bookings');

  const handleBellClick = () => {
    const alreadyFiltered = onBookingsPage && searchParams.toString() === 'status=pending';
    if (alreadyFiltered) {
      // URL không đổi nên Next không tự dựng lại trang; ép trang đọc lại bộ lọc từ URL.
      setBellNonce((n) => n + 1);
    } else {
      router.push('/admin/bookings?status=pending');
    }
    refreshPendingCount();
  };

  // Trang đơn đặt tour đọc bộ lọc `status` từ URL khi dựng lần đầu; dựng lại khi URL đổi (bấm chuông lúc đang ở trang đó).
  const mainKey = onBookingsPage ? `${searchParams.toString()}#${bellNonce}` : undefined;

  return (
    <div className="flex min-h-screen bg-[#F1F5F9] text-[#333333]">
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-30 bg-black/40 lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-[#0E2A4A] text-white transition-transform duration-200 lg:sticky lg:top-0 lg:h-screen lg:self-start lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="border-b border-white/10 px-5 py-5">
          <Link href="/admin" className="flex items-center gap-2.5">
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
            <div>
              <span className="block text-xl font-bold leading-none">
                Viet<span className="text-[#F97316]">Tour</span>
              </span>
              <span className="text-[11px] text-slate-300">Admin Panel</span>
            </div>
          </Link>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4 text-xs font-medium">
          {visibleNav.map((item) => {
            const isActive =
              item.href === '/admin'
                ? pathname === '/admin'
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 transition ${
                  isActive
                    ? 'bg-[#1A73C7] font-bold text-white shadow-sm'
                    : 'text-slate-200 hover:bg-white/10 hover:text-white'
                }`}
              >
                <span className={isActive ? 'text-white' : 'text-slate-300'}>
                  {item.icon}
                </span>
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-white/10 p-3">
          <Link
            href="/"
            className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-xs font-medium text-slate-200 transition hover:bg-white/10 hover:text-white"
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
              <polyline points="16 17 21 12 16 7" />
              <line x1="21" y1="12" x2="9" y2="12" />
            </svg>
            <span>Về trang chủ</span>
          </Link>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-8 lg:px-12">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Mở menu quản trị"
              className="rounded-lg p-2 text-[#15355E] hover:bg-slate-100 lg:hidden"
            >
              <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
            <h1 className="text-lg font-bold text-[#15355E] sm:text-xl">
              {getPageTitle(pathname)}
            </h1>
          </div>

          <div className="flex items-center gap-4">
            <button
              type="button"
              aria-label="Thông báo"
              data-testid="bell-button"
              onClick={handleBellClick}
              className="relative rounded-full p-2 text-[#555555] hover:bg-slate-100"
              title={`${pendingCount} đơn đang chờ duyệt`}
            >
              <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
                <path d="M13.73 21a2 2 0 0 1-3.46 0" />
              </svg>
              {pendingCount > 0 && (
                <span data-testid="bell-badge" className="absolute right-1 top-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#D6372F] text-[10px] font-bold text-white">
                  {pendingCount > 9 ? '9+' : pendingCount}
                </span>
              )}
            </button>

            <div className="flex items-center gap-2.5 border-l border-slate-200 pl-4">
              <HeaderAvatar fullName={user?.fullName} avatarUrl={user?.avatarUrl} />
              <div className="hidden text-xs sm:block">
                <p className="font-bold text-[#15355E]">{user?.fullName ?? 'Admin'}</p>
                <p className="text-[11px] text-[#777777]">{roleLabel}</p>
              </div>
            </div>
          </div>
        </header>

        <main key={mainKey} className="min-w-0 flex-1 p-4 sm:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
