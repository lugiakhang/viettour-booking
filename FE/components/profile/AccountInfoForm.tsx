'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { apiFetch, ApiError } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';

export function AccountInfoForm() {
  const { user, refreshMe } = useAuth();
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [dob, setDob] = useState('');
  const [gender, setGender] = useState<'nam' | 'nu' | 'khac'>('nam');
  const [address, setAddress] = useState('');

  const GENDER_TO_API = { nam: 'male', nu: 'female', khac: 'other' } as const;
  const GENDER_FROM_API: Record<string, 'nam' | 'nu' | 'khac'> = {
    male: 'nam',
    female: 'nu',
    other: 'khac',
  };
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (user) {
      setFullName(user.fullName);
      setPhone(user.phone ?? '');
      setDob(user.dateOfBirth ?? '');
      if (user.gender) setGender(GENDER_FROM_API[user.gender]);
      setAddress(user.address ?? '');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaved(false);
    setError(null);
    setIsSaving(true);
    try {
      await apiFetch('/users/me', {
        method: 'PATCH',
        body: {
          fullName,
          phone,
          dateOfBirth: dob || undefined,
          gender: GENDER_TO_API[gender],
          address,
        },
      });
      await refreshMe();
      setSaved(true);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Không lưu được thông tin, vui lòng thử lại');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EAF4FF] text-[#1A73C7]">
          <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 12a5 5 0 1 0-5-5 5 5 0 0 0 5 5Zm0 2c-4.42 0-8 2.24-8 5v1h16v-1c0-2.76-3.58-5-8-5Z" />
          </svg>
        </span>
        <div>
          <h2 className="text-lg font-bold text-[#15355E]">
            Thông tin tài khoản
          </h2>
          <p className="text-xs text-[#777777]">
            Cập nhật thông tin cá nhân của bạn để trải nghiệm tốt hơn
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="mt-5 space-y-4 text-xs">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block font-bold text-[#15355E]">
              Họ và tên <span className="text-[#D6372F]">*</span>
            </label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-xs font-medium text-[#15355E] outline-none focus:border-[#1A73C7]"
            />
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label className="block font-bold text-[#15355E]">Email</label>
              <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-[#555555]">
                Không thể thay đổi
              </span>
            </div>
            <input
              type="email"
              value={user?.email ?? ""}
              disabled
              className="mt-1.5 w-full cursor-not-allowed rounded-lg border border-slate-200 bg-slate-100 px-3.5 py-2.5 text-xs text-[#555555]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block font-bold text-[#15355E]">
              Số điện thoại <span className="text-[#D6372F]">*</span>
            </label>
            <input
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-xs font-medium text-[#15355E] outline-none focus:border-[#1A73C7]"
            />
          </div>

          <div>
            <label className="block font-bold text-[#15355E]">
              Ngày sinh <span className="text-[#D6372F]">*</span>
            </label>
            <input
              type="date"
              required
              value={dob}
              onChange={(e) => setDob(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-xs font-medium text-[#15355E] outline-none focus:border-[#1A73C7]"
            />
          </div>
        </div>

        <div>
          <label className="block font-bold text-[#15355E]">
            Giới tính <span className="text-[#D6372F]">*</span>
          </label>
          <div className="mt-2 flex items-center gap-6">
            {[
              { value: 'nam' as const, label: 'Nam' },
              { value: 'nu' as const, label: 'Nữ' },
              { value: 'khac' as const, label: 'Khác' },
            ].map((opt) => (
              <label
                key={opt.value}
                className="flex cursor-pointer items-center gap-2 text-xs font-medium text-[#333333]"
              >
                <input
                  type="radio"
                  name="gender"
                  checked={gender === opt.value}
                  onChange={() => setGender(opt.value)}
                  className="h-4 w-4 accent-[#1A73C7]"
                />
                <span>{opt.label}</span>
              </label>
            ))}
          </div>
        </div>

        <div>
          <label className="block font-bold text-[#15355E]">
            Địa chỉ <span className="text-[#D6372F]">*</span>
          </label>
          <input
            type="text"
            required
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-xs font-medium text-[#15355E] outline-none focus:border-[#1A73C7]"
          />
        </div>

        {saved && (
          <div className="rounded-lg bg-[#E8F7EC] px-4 py-2.5 text-xs font-semibold text-[#2E9E52]">
            Đã lưu thay đổi thông tin tài khoản!
          </div>
        )}
        {error && (
          <div className="rounded-lg bg-[#FDEAEA] px-4 py-2.5 text-xs font-semibold text-[#D6372F]">{error}</div>
        )}

        <button
          type="submit"
          disabled={isSaving}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#F97316] py-3 text-sm font-bold text-white shadow transition-colors hover:bg-[#ea660c] disabled:cursor-not-allowed disabled:opacity-60"
        >
          <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
            <path d="M17 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V7l-4-4Zm-5 16a3 3 0 1 1 0-6 3 3 0 0 1 0 6Zm3-10H5V5h10v4Z" />
          </svg>
          <span>{isSaving ? 'Đang lưu...' : 'Lưu thay đổi →'}</span>
        </button>
      </form>
    </div>
  );
}
