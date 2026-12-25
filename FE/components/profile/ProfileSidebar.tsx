'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useRef, useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { getAuthToken, resolveMediaUrl } from '@/lib/api';
import { checkImageFile, toUploadError, UploadError } from '@/lib/upload';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000';

interface ProfileSidebarProps {
  activeTab: 'account' | 'bookings' | 'favorites';
}

const DEFAULT_AVATAR =
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80';

export function ProfileSidebar({ activeTab }: ProfileSidebarProps) {
  const { user, refreshMe, logout } = useAuth();
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);

  const handleLogout = () => {
    logout();
    router.push('/');
  };

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const invalid = checkImageFile(file);
    if (invalid) {
      alert(invalid);
      return;
    }
    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const token = getAuthToken();
      const res = await fetch(`${API_BASE_URL}/users/me/avatar`, {
        method: 'POST',
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        body: formData,
      });
      if (!res.ok) {
        throw await toUploadError(res, 'Đổi ảnh đại diện thất bại, vui lòng thử lại.');
      }
      await refreshMe();
    } catch (err) {
      alert(err instanceof UploadError ? err.message : 'Đổi ảnh đại diện thất bại, vui lòng thử lại.');
    } finally {
      setIsUploading(false);
    }
  };

  const menuItems = [
    {
      key: 'account',
      label: 'Thông tin tài khoản',
      href: '/profile',
      icon: (
        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 12a5 5 0 1 0-5-5 5 5 0 0 0 5 5Zm0 2c-4.42 0-8 2.24-8 5v1h16v-1c0-2.76-3.58-5-8-5Z" />
        </svg>
      ),
    },
    {
      key: 'bookings',
      label: 'Lịch sử đặt tour',
      href: '/profile/bookings',
      icon: (
        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
          <path d="M7 2v2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-2V2h-2v2H9V2H7Zm12 8H5v10h14V10Z" />
        </svg>
      ),
    },
    {
      key: 'favorites',
      label: 'Tour yêu thích',
      href: '/profile/favorites',
      icon: (
        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 21.35 10.55 20.03C5.4 15.36 2 12.28 2 8.5A5.49 5.49 0 0 1 7.5 3c1.74 0 3.41.81 4.5 2.09A5.99 5.99 0 0 1 16.5 3 5.49 5.49 0 0 1 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35Z" />
        </svg>
      ),
    },
    {
      key: 'password',
      label: 'Đổi mật khẩu',
      href: '/quen-mat-khau',
      icon: (
        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
          <path d="M17 9h-1V7a4 4 0 0 0-8 0v2H7a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-9a2 2 0 0 0-2-2Zm-7-2a2 2 0 1 1 4 0v2h-4V7Z" />
        </svg>
      ),
    },
  ];

  return (
    <aside className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-col items-center px-5 pt-6 pb-5 text-center">
        <div className="relative">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={resolveMediaUrl(user?.avatarUrl) ?? DEFAULT_AVATAR}
            alt={user?.fullName ?? 'Ảnh đại diện'}
            width={88}
            height={88}
            className="h-22 w-22 rounded-full object-cover ring-4 ring-[#EAF4FF]"
          />
          <span className="absolute bottom-0 right-0 flex h-7 w-7 items-center justify-center rounded-full bg-[#1A73C7] text-white shadow">
            <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="currentColor">
              <path d="M9 3 7.17 5H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-3.17L15 3H9Zm3 15a5 5 0 1 1 0-10 5 5 0 0 1 0 10Z" />
            </svg>
          </span>
        </div>

        <h2 className="mt-3 text-base font-bold text-[#15355E]">
          {user?.fullName ?? 'Đang tải...'}
        </h2>
        <p className="text-xs text-[#777777]">{user?.email ?? ''}</p>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleAvatarChange}
        />
        <button
          type="button"
          disabled={isUploading}
          onClick={() => fileInputRef.current?.click()}
          className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[#EAF4FF] px-4 py-1.5 text-xs font-semibold text-[#1A73C7] transition hover:bg-[#dbeafe] disabled:opacity-50"
        >
          <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
            <path d="M3 3v5h5" />
          </svg>
          <span>{isUploading ? 'Đang tải lên...' : 'Đổi ảnh'}</span>
        </button>
      </div>

      <nav className="space-y-1 border-t border-slate-100 p-3 text-xs font-semibold">
        {menuItems.map((item) => {
          const isActive = item.key === activeTab;
          return (
            <Link
              key={item.key}
              href={item.href}
              className={`flex items-center justify-between rounded-xl px-3.5 py-2.5 transition ${
                isActive
                  ? 'bg-[#F97316] text-white shadow-xs'
                  : 'text-[#15355E] hover:bg-[#F8FAFC]'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <span className={isActive ? 'text-white' : 'text-[#1A73C7]'}>
                  {item.icon}
                </span>
                <span>{item.label}</span>
              </span>
              {isActive && <span>›</span>}
            </Link>
          );
        })}

        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-left text-[#15355E] transition hover:bg-[#FDEAEA] hover:text-[#D6372F]"
        >
          <svg className="h-4 w-4 text-[#1A73C7]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
            <polyline points="16 17 21 12 16 7" />
            <line x1="21" y1="12" x2="9" y2="12" />
          </svg>
          <span>Đăng xuất</span>
        </button>
      </nav>
    </aside>
  );
}
