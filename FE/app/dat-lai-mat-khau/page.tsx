import { Suspense } from 'react';
import { AuthLayout } from '@/components/auth/AuthLayout';
import { ResetPasswordForm } from '@/components/auth/ResetPasswordForm';

export const metadata = {
  title: 'Đặt lại mật khẩu | VietTour',
  description: 'Đặt lại mật khẩu tài khoản VietTour của bạn.',
};

export default function ResetPasswordPage() {
  return (
    <AuthLayout title="Đặt lại mật khẩu" subtitle="Nhập mã xác nhận và mật khẩu mới để hoàn tất.">
      <Suspense fallback={null}>
        <ResetPasswordForm />
      </Suspense>
    </AuthLayout>
  );
}
