'use client';

import { useEffect, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { AdminShell } from '@/components/admin-layout/AdminShell';

export default function AdminLayout({ children }: { children: ReactNode }) {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && (!user || (user.role !== 'admin' && user.role !== 'staff'))) {
      router.replace('/dang-nhap');
    }
  }, [isLoading, user, router]);

  if (isLoading || !user || (user.role !== 'admin' && user.role !== 'staff')) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F7F9FC] text-sm text-[#555555]">
        Đang kiểm tra quyền truy cập...
      </div>
    );
  }

  return <AdminShell>{children}</AdminShell>;
}
