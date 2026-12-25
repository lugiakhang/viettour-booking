'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState, useSyncExternalStore, type FormEvent } from 'react';
import { useAuth, ApiError } from '@/lib/auth-context';
import { clearAuthNotice, peekAuthNotice } from '@/lib/api';
import { safeRedirect } from '@/lib/redirect';
import { MailIcon, LockIcon, EyeIcon, EyeOffIcon } from './icons';

const subscribeNever = () => () => {};

export function LoginForm() {
  const router = useRouter();
  const redirect = safeRedirect(useSearchParams().get('redirect'));
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  // Thông báo khi bị đưa về đây do phiên hết hạn / tài khoản bị khóa (lưu ở sessionStorage bởi apiFetch).
  const storedNotice = useSyncExternalStore(subscribeNever, peekAuthNotice, () => null);
  const [noticeDismissed, setNoticeDismissed] = useState(false);
  const notice = noticeDismissed ? '' : (storedNotice ?? '');
  // Số giây còn phải chờ khi bị giới hạn tần suất (429).
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [cooldown]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (cooldown > 0) return;
    setError('');
    setNoticeDismissed(true);
    clearAuthNotice();
    if (!email.trim() || !password.trim()) {
      setError('Vui lòng nhập đầy đủ email và mật khẩu.');
      return;
    }
    setLoading(true);
    try {
      await login(email.trim(), password);
      router.push(redirect);
    } catch (err) {
      if (err instanceof ApiError && err.statusCode === 429) {
        setCooldown(err.retryAfterSeconds ?? 60);
      }
      setError(err instanceof ApiError ? err.message : 'Không thể kết nối tới máy chủ. Vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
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

      <div>
        <div className="flex items-center justify-between">
          <label className="flex items-center gap-1.5 text-xs font-bold text-[#15355E]">
            <LockIcon className="h-3.5 w-3.5 text-[#1A73C7]" />
            <span>Mật khẩu</span>
          </label>
          <Link href="/quen-mat-khau" className="text-xs font-semibold text-[#F97316] hover:underline">
            Quên mật khẩu?
          </Link>
        </div>
        <div className="mt-1.5 flex items-center rounded-lg border border-slate-200 bg-white px-3.5 focus-within:border-[#1A73C7]">
          <input
            type={showPassword ? 'text' : 'password'}
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Nhập mật khẩu"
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

      <label className="flex items-center gap-2 text-xs text-[#555555]">
        <input
          type="checkbox"
          checked={remember}
          onChange={(e) => setRemember(e.target.checked)}
          className="h-4 w-4 rounded border-slate-300 accent-[#F97316]"
        />
        Ghi nhớ đăng nhập
      </label>

      {notice && !error && (
        <div role="status" className="rounded-lg bg-[#FFF3E0] px-4 py-2.5 text-xs font-semibold text-[#B7791F]">
          {notice}
        </div>
      )}

      {error && (
        <div role="alert" className="rounded-lg bg-[#FDEAEA] px-4 py-2.5 text-xs font-semibold text-[#D6372F]">
          {error}
          {cooldown > 0 && <span className="mt-1 block font-normal">Bạn có thể thử lại sau {cooldown} giây.</span>}
        </div>
      )}

      <button
        type="submit"
        disabled={loading || cooldown > 0}
        className="w-full rounded-xl bg-[#F97316] py-3 text-sm font-bold text-white shadow transition-colors hover:bg-[#ea660c] disabled:opacity-60"
      >
        {loading ? 'Đang đăng nhập...' : cooldown > 0 ? `Vui lòng chờ ${cooldown} giây` : 'Đăng nhập'}
      </button>

      <p className="text-center text-xs text-[#555555]">
        Chưa có tài khoản?{' '}
        <Link
          href={redirect === '/' ? '/dang-ky' : `/dang-ky?redirect=${encodeURIComponent(redirect)}`}
          className="font-bold text-[#F97316] hover:underline">
          Đăng ký ngay
        </Link>
      </p>
    </form>
  );
}
