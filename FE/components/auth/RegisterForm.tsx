'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { useAuth, ApiError } from '@/lib/auth-context';
import { safeRedirect } from '@/lib/redirect';
import { MailIcon, LockIcon, UserIcon, PhoneIcon, EyeIcon, EyeOffIcon } from './icons';

export function RegisterForm() {
  const { register } = useAuth();
  const redirect = safeRedirect(useSearchParams().get('redirect'));
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [agree, setAgree] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    if (!fullName.trim() || !email.trim() || !phone.trim() || !password.trim()) {
      setError('Vui lòng điền đầy đủ thông tin bắt buộc.');
      return;
    }
    if (password.length < 6) {
      setError('Mật khẩu phải có ít nhất 6 ký tự.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Mật khẩu xác nhận không khớp.');
      return;
    }
    if (!agree) {
      setError('Bạn cần đồng ý với Điều khoản sử dụng để tiếp tục.');
      return;
    }

    setLoading(true);
    try {
      await register(fullName.trim(), email.trim(), password, phone.trim());
      setSuccess(true);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Không thể kết nối tới máy chủ. Vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#E8F7EC] text-[#2E9E52]">
          <svg className="h-7 w-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="9" />
            <path d="m8.5 12.3 2.4 2.4 4.6-5.2" />
          </svg>
        </div>
        <h3 className="mt-3 text-base font-bold text-[#15355E]">Đăng ký thành công!</h3>
        <p className="mt-1.5 text-sm text-[#555555]">
          Tài khoản của bạn đã được tạo và đăng nhập tự động.
        </p>
        <Link
          href={redirect}
          className="mt-4 inline-block rounded-xl bg-[#F97316] px-6 py-2.5 text-sm font-bold text-white hover:bg-[#ea660c]"
        >
          {redirect === '/' ? 'Về trang chủ' : 'Tiếp tục'}
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3.5">
      <div>
        <label className="flex items-center gap-1.5 text-xs font-bold text-[#15355E]">
          <UserIcon className="h-3.5 w-3.5 text-[#1A73C7]" />
          <span>Họ và tên <span className="text-[#D6372F]">*</span></span>
        </label>
        <input
          type="text"
          required
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          placeholder="Nguyễn Văn A"
          className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-[#333333] outline-none focus:border-[#1A73C7]"
        />
      </div>

      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
        <div>
          <label className="flex items-center gap-1.5 text-xs font-bold text-[#15355E]">
            <MailIcon className="h-3.5 w-3.5 text-[#1A73C7]" />
            <span>Email <span className="text-[#D6372F]">*</span></span>
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="ban@email.com"
            className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-[#333333] outline-none focus:border-[#1A73C7]"
          />
        </div>
        <div>
          <label className="flex items-center gap-1.5 text-xs font-bold text-[#15355E]">
            <PhoneIcon className="h-3.5 w-3.5 text-[#1A73C7]" />
            <span>Số điện thoại <span className="text-[#D6372F]">*</span></span>
          </label>
          <input
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="0912 345 678"
            className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-[#333333] outline-none focus:border-[#1A73C7]"
          />
        </div>
      </div>

      <div>
        <label className="flex items-center gap-1.5 text-xs font-bold text-[#15355E]">
          <LockIcon className="h-3.5 w-3.5 text-[#1A73C7]" />
          <span>Mật khẩu <span className="text-[#D6372F]">*</span></span>
        </label>
        <div className="mt-1.5 flex items-center rounded-lg border border-slate-200 bg-white px-3.5 focus-within:border-[#1A73C7]">
          <input
            type={showPassword ? 'text' : 'password'}
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Tối thiểu 6 ký tự"
            className="w-full py-2.5 text-sm text-[#333333] outline-none"
          />
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
            className="text-[#777777] hover:text-[#15355E]"
          >
            {showPassword ? <EyeOffIcon className="h-4 w-4" /> : <EyeIcon className="h-4 w-4" />}
          </button>
        </div>
      </div>

      <div>
        <label className="flex items-center gap-1.5 text-xs font-bold text-[#15355E]">
          <LockIcon className="h-3.5 w-3.5 text-[#1A73C7]" />
          <span>Xác nhận mật khẩu <span className="text-[#D6372F]">*</span></span>
        </label>
        <input
          type={showPassword ? 'text' : 'password'}
          required
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          placeholder="Nhập lại mật khẩu"
          className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-[#333333] outline-none focus:border-[#1A73C7]"
        />
      </div>

      <label className="flex items-start gap-2 text-xs text-[#555555]">
        <input
          type="checkbox"
          checked={agree}
          onChange={(e) => setAgree(e.target.checked)}
          className="mt-0.5 h-4 w-4 rounded border-slate-300 accent-[#F97316]"
        />
        <span>
          Tôi đồng ý với{' '}
          <Link href="/dieu-khoan-su-dung" target="_blank" className="font-semibold text-[#1A73C7] hover:underline">
            Điều khoản sử dụng
          </Link>{' '}
          và{' '}
          <Link href="/chinh-sach-bao-mat" target="_blank" className="font-semibold text-[#1A73C7] hover:underline">
            Chính sách bảo mật
          </Link>{' '}
          của VietTour.
        </span>
      </label>

      {error && (
        <div className="rounded-lg bg-[#FDEAEA] px-4 py-2.5 text-xs font-semibold text-[#D6372F]">
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={loading}
        className="w-full rounded-xl bg-[#F97316] py-3 text-sm font-bold text-white shadow transition-colors hover:bg-[#ea660c] disabled:opacity-60"
      >
        {loading ? 'Đang xử lý...' : 'Đăng ký'}
      </button>

      <p className="text-center text-xs text-[#555555]">
        Đã có tài khoản?{' '}
        <Link
          href={redirect === '/' ? '/dang-nhap' : `/dang-nhap?redirect=${encodeURIComponent(redirect)}`}
          className="font-bold text-[#F97316] hover:underline">
          Đăng nhập
        </Link>
      </p>
    </form>
  );
}
