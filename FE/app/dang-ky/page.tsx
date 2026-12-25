import { Suspense } from 'react';
import { AuthLayout } from '@/components/auth/AuthLayout';
import { RegisterForm } from '@/components/auth/RegisterForm';

export const metadata = {
  title: 'Đăng ký | VietTour',
  description: 'Tạo tài khoản VietTour miễn phí để bắt đầu đặt tour du lịch trong nước.',
};

export default function RegisterPage() {
  return (
    <AuthLayout title="Tạo tài khoản" subtitle="Đăng ký miễn phí để khám phá Việt Nam cùng VietTour.">
      <Suspense>
        <RegisterForm />
      </Suspense>
    </AuthLayout>
  );
}
