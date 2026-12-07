import { AuthLayout } from '@/components/auth/AuthLayout';
import { ForgotPasswordForm } from '@/components/auth/ForgotPasswordForm';

export const metadata = {
  title: 'Quên mật khẩu | VietTour',
  description: 'Khôi phục mật khẩu tài khoản VietTour của bạn.',
};

export default function ForgotPasswordPage() {
  return (
    <AuthLayout title="Quên mật khẩu" subtitle="Đừng lo, chúng tôi sẽ giúp bạn lấy lại quyền truy cập.">
      <ForgotPasswordForm />
    </AuthLayout>
  );
}
