'use client';

import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import { apiFetch, ApiError } from '@/lib/api';
import { MailIcon, CheckCircleIcon } from './icons';

export function ForgotPasswordForm() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email.trim()) {
      setError('Vui lòng nhập email đã đăng ký tài khoản.');
      return;
    }
    setLoading(true);
    try {
      await apiFetch('/auth/forgot-password', {
        method: 'POST',
        body: { email: email.trim() },
        skipAuth: true,
      });
      setSent(true);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Không thể kết nối tới máy chủ. Vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  };

  if (sent) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#EAF4FF] text-[#1A73C7]">
          <CheckCircleIcon className="h-7 w-7" />
        </div>
        <h3 className="mt-3 text-base font-bold text-[#15355E]">Đã tạo yêu cầu đặt lại mật khẩu</h3>
        <p className="mt-1.5 text-sm text-[#555555]">
          Mã đặt lại cho <span className="font-semibold text-[#15355E]">{email}</span> đã được gửi (giả lập). Đồ án
          chưa gửi email thật nên mã được ghi ở cửa sổ đang chạy backend, dòng &quot;[GIẢ LẬP EMAIL]&quot;. Mã có hiệu
          lực 15 phút.
        </p>
        <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/dat-lai-mat-khau"
            className="inline-block rounded-xl bg-[#F97316] px-6 py-2.5 text-sm font-bold text-white shadow hover:bg-[#ea660c]"
          >
            Nhập mã đặt lại
          </Link>
          <Link
            href="/dang-nhap"
            className="inline-block rounded-xl border border-[#15355E] px-6 py-2.5 text-sm font-bold text-[#15355E] hover:bg-slate-50"
          >
            Quay lại đăng nhập
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <p className="rounded-lg bg-[#EAF4FF] px-4 py-3 text-xs text-[#1A73C7]">
        Nhập email đã đăng ký, chúng tôi sẽ gửi hướng dẫn đặt lại mật khẩu cho bạn.
      </p>

      <div>
        <label className="flex items-center gap-1.5 text-xs font-bold text-[#15355E]">
          <MailIcon className="h-3.5 w-3.5 text-[#1A73C7]" />
          <span>Email</span>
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
        {loading ? 'Đang gửi...' : 'Gửi yêu cầu'}
      </button>

      <p className="text-center text-xs text-[#555555]">
        Nhớ ra mật khẩu rồi?{' '}
        <Link href="/dang-nhap" className="font-bold text-[#F97316] hover:underline">
          Đăng nhập
        </Link>
      </p>
    </form>
  );
}
