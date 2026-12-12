'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { apiFetch, ApiError } from '@/lib/api';
import { LockIcon, CheckCircleIcon } from './icons';

export function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const [token, setToken] = useState(searchParams.get('token') ?? '');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (!token.trim()) {
      setError('Vui lòng nhập mã đặt lại mật khẩu.');
      return;
    }
    if (newPassword.length < 6) {
      setError('Mật khẩu mới phải có ít nhất 6 ký tự.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Mật khẩu xác nhận không khớp.');
      return;
    }
    setLoading(true);
    try {
      await apiFetch('/auth/reset-password', {
        method: 'POST',
        body: { token: token.trim(), newPassword },
        skipAuth: true,
      });
      setDone(true);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Mã đặt lại mật khẩu không hợp lệ hoặc đã hết hạn.',
      );
    } finally {
      setLoading(false);
    }
  };

  if (done) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#E8F7EC] text-[#2E9E52]">
          <CheckCircleIcon className="h-7 w-7" />
        </div>
        <h3 className="mt-3 text-base font-bold text-[#15355E]">Đổi mật khẩu thành công</h3>
        <p className="mt-1.5 text-sm text-[#555555]">
          Mật khẩu của bạn đã được cập nhật. Hãy đăng nhập lại bằng mật khẩu mới.
        </p>
        <Link
          href="/dang-nhap"
          className="mt-4 inline-block rounded-xl bg-[#F97316] px-6 py-2.5 text-sm font-bold text-white shadow hover:bg-[#ea660c]"
        >
          Đăng nhập ngay
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <p className="rounded-lg bg-[#EAF4FF] px-4 py-3 text-xs text-[#1A73C7]">
        Nhập mã đặt lại mật khẩu bạn nhận được ở bước trước và mật khẩu mới của bạn.
      </p>

      <div>
        <label className="flex items-center gap-1.5 text-xs font-bold text-[#15355E]">
          <span>Mã đặt lại mật khẩu</span>
        </label>
        <input
          type="text"
          required
          value={token}
          onChange={(e) => setToken(e.target.value)}
          placeholder="Dán mã được cấp ở bước trước"
          className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 font-mono text-xs text-[#333333] outline-none focus:border-[#1A73C7]"
        />
      </div>

      <div>
        <label className="flex items-center gap-1.5 text-xs font-bold text-[#15355E]">
          <LockIcon className="h-3.5 w-3.5 text-[#1A73C7]" />
          <span>Mật khẩu mới</span>
        </label>
        <input
          type="password"
          required
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          placeholder="Tối thiểu 6 ký tự"
          className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-[#333333] outline-none focus:border-[#1A73C7]"
        />
      </div>

      <div>
        <label className="flex items-center gap-1.5 text-xs font-bold text-[#15355E]">
          <LockIcon className="h-3.5 w-3.5 text-[#1A73C7]" />
          <span>Xác nhận mật khẩu mới</span>
        </label>
        <input
          type="password"
          required
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          placeholder="Nhập lại mật khẩu mới"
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
        {loading ? 'Đang xử lý...' : 'Đặt lại mật khẩu'}
      </button>

      <p className="text-center text-xs text-[#555555]">
        <Link href="/dang-nhap" className="font-bold text-[#F97316] hover:underline">
          Quay lại đăng nhập
        </Link>
      </p>
    </form>
  );
}
