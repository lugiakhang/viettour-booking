import { Suspense } from 'react';
import { AuthLayout } from '@/components/auth/AuthLayout';
import { LoginForm } from '@/components/auth/LoginForm';

export const metadata = {
  title: 'Đăng nhập | VietTour',
  description: 'Đăng nhập tài khoản VietTour để đặt tour và quản lý đơn hàng của bạn.',
};

export default function LoginPage() {
  return (
    <AuthLayout title="Đăng nhập" subtitle="Chào mừng bạn quay lại VietTour!">
      <Suspense>
        <LoginForm />
      </Suspense>
    </AuthLayout>
  );
}
