'use client';

import { useEffect, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';

/**
 * Chặn nội dung cần đăng nhập: chưa đăng nhập (hoặc phiên đã bị khóa/hết hạn) thì tự chuyển về
 * /dang-nhap, không để trang kẹt ở "Đang tải..." với dữ liệu rỗng.
 */
export function RequireAuth({ children }: { children: ReactNode }) {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && !user) {
      router.replace('/dang-nhap');
    }
  }, [isLoading, user, router]);

  if (isLoading || !user) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center text-sm text-[#555555]" role="status">
        Đang kiểm tra phiên đăng nhập...
      </div>
    );
  }

  return <>{children}</>;
}
