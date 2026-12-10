'use client';

import { useEffect, useState } from 'react';
import { apiFetch } from '@/lib/api';

interface BookingSummary {
  id: string;
  status: string;
}

function membershipTier(completedCount: number) {
  if (completedCount > 5) return 'Vàng';
  if (completedCount >= 3) return 'Bạc';
  return 'Đồng';
}

export function ProfileQuickStats() {
  const [total, setTotal] = useState(0);
  const [completed, setCompleted] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    apiFetch<BookingSummary[]>('/bookings/me')
      .then((bookings) => {
        if (cancelled) return;
        setTotal(bookings.length);
        setCompleted(bookings.filter((b) => b.status === 'completed').length);
      })
      .catch(() => {
        if (cancelled) return;
        setTotal(0);
        setCompleted(0);
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const stats = [
    {
      value: isLoading ? '...' : String(total),
      label: 'Tổng số tour đã đặt',
      bg: 'bg-[#F4F8FD]',
      iconBg: 'bg-[#1A73C7] text-white',
      valueColor: 'text-[#15355E]',
      icon: (
        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
          <path d="M9 3h6a2 2 0 0 1 2 2v1h3a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h3V5a2 2 0 0 1 2-2Zm0 3h6V5H9v1Z" />
        </svg>
      ),
    },
    {
      value: isLoading ? '...' : String(completed),
      label: 'Tour đã hoàn thành',
      bg: 'bg-[#F4FBF6]',
      iconBg: 'bg-[#2E9E52] text-white',
      valueColor: 'text-[#15355E]',
      icon: (
        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2Zm-1.2 14.2-4-4 1.4-1.4 2.6 2.58 5.6-5.58 1.4 1.4-7 7Z" />
        </svg>
      ),
    },
    {
      value: isLoading ? '...' : `Hạng ${membershipTier(completed)}`,
      label: 'Hạng thành viên',
      bg: 'bg-[#FFF9EE]',
      iconBg: 'bg-[#F6A609] text-white',
      valueColor: 'text-[#F97316]',
      icon: (
        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
          <path d="m12 2 2.9 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l7.1-1.01L12 2Z" />
        </svg>
      ),
    },
  ];

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <h3 className="flex items-center gap-2 text-sm font-bold text-[#15355E]">
        <svg className="h-4 w-4 text-[#1A73C7]" viewBox="0 0 24 24" fill="currentColor">
          <path d="M4 20h16v2H4v-2Zm2-4h3v3H6v-3Zm5-5h3v8h-3v-8Zm5-4h3v12h-3V7Z" />
        </svg>
        <span>Thống kê nhanh</span>
      </h3>

      <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
        {stats.map((item) => (
          <div
            key={item.label}
            className={`flex items-center gap-3 rounded-xl border border-slate-100 p-4 ${item.bg}`}
          >
            <span
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full shadow-xs ${item.iconBg}`}
            >
              {item.icon}
            </span>
            <div>
              <p className={`text-xl font-extrabold ${item.valueColor}`}>
                {item.value}
              </p>
              <p className="text-xs text-[#555555]">{item.label}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
