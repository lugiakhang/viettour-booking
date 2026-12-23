'use client';

import { useEffect, type ReactNode } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { canAccessAdminPath } from '@/lib/admin-access';
import { AdminShell } from '@/components/admin-layout/AdminShell';
import { AdminAccessDenied } from '@/components/auth/AdminAccessDenied';

export default function AdminLayout({ children }: { children: ReactNode }) {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  const isStaffOrAdmin = !!user && (user.role === 'admin' || user.role === 'staff');

  useEffect(() => {
    if (!isLoading && !isStaffOrAdmin) {
      router.replace('/dang-nhap');
    }
  }, [isLoading, isStaffOrAdmin, router]);

  if (isLoading || !user || !isStaffOrAdmin) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F7F9FC] text-sm text-[#555555]">
        Đang kiểm tra quyền truy cập...
      </div>
    );
  }

  // Vai trò không được vào mục này: không dựng trang con (nên trang đó không gọi API nào) mà hiện thông báo.
  if (!canAccessAdminPath(user.role, pathname)) {
    return <AdminAccessDenied />;
  }

  return <AdminShell>{children}</AdminShell>;
}
