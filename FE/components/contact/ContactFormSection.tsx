'use client';

import { useState, type FormEvent } from 'react';
import { apiFetch, ApiError } from '@/lib/api';

export function ContactFormSection() {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('Tư vấn tour');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);
    try {
      await apiFetch('/contact-messages', {
        method: 'POST',
        body: { fullName, email, phone, subject, message },
        skipAuth: true,
      });
      setSubmitted(true);
      setFullName('');
      setEmail('');
      setPhone('');
      setMessage('');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Gửi tin nhắn thất bại, vui lòng thử lại.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EAF4FF] text-[#1A73C7]">
          <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M22 2 11 13" />
            <path d="M22 2 15 22l-4-9-9-4 20-7Z" />
          </svg>
        </span>
        <div>
          <h2 className="text-lg font-bold text-[#15355E]">
            Gửi tin nhắn cho chúng tôi
          </h2>
          <p className="text-xs text-[#777777]">
            Hãy để lại thông tin, chúng tôi sẽ liên hệ lại sớm nhất!
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        <div>
          <label className="flex items-center gap-1.5 text-xs font-bold text-[#15355E]">
            <svg className="h-3.5 w-3.5 text-[#1A73C7]" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 12a5 5 0 1 0-5-5 5 5 0 0 0 5 5Zm0 2c-4.42 0-8 2.24-8 5v1h16v-1c0-2.76-3.58-5-8-5Z" />
            </svg>
            <span>Họ và tên <span className="text-[#D6372F]">*</span></span>
          </label>
          <input
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Nhập họ và tên của bạn..."
            className="mt-1.5 w-full rounded-lg border border-slate-200 bg-[#F8FAFC] px-3.5 py-2.5 text-xs text-[#333333] outline-none focus:border-[#1A73C7]"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="flex items-center gap-1.5 text-xs font-bold text-[#15355E]">
              <svg className="h-3.5 w-3.5 text-[#1A73C7]" viewBox="0 0 24 24" fill="currentColor">
                <path d="M20 4H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2Zm0 4-8 5-8-5V6l8 5 8-5v2Z" />
              </svg>
              <span>Email <span className="text-[#D6372F]">*</span></span>
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Nhập email của bạn..."
              className="mt-1.5 w-full rounded-lg border border-slate-200 bg-[#F8FAFC] px-3.5 py-2.5 text-xs text-[#333333] outline-none focus:border-[#1A73C7]"
            />
          </div>

          <div>
            <label className="flex items-center gap-1.5 text-xs font-bold text-[#15355E]">
              <svg className="h-3.5 w-3.5 text-[#1A73C7]" viewBox="0 0 24 24" fill="currentColor">
                <path d="M6.62 10.79a15.05 15.05 0 0 0 6.59 6.59l2.2-2.2a1 1 0 0 1 1.01-.24c1.12.37 2.33.57 3.58.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1C10.61 21 3 13.39 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.46.57 3.58a1 1 0 0 1-.25 1.01l-2.2 2.2Z" />
              </svg>
              <span>Số điện thoại <span className="text-[#D6372F]">*</span></span>
            </label>
            <input
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Nhập số điện thoại..."
              className="mt-1.5 w-full rounded-lg border border-slate-200 bg-[#F8FAFC] px-3.5 py-2.5 text-xs text-[#333333] outline-none focus:border-[#1A73C7]"
            />
          </div>
        </div>

        <div>
          <label className="flex items-center gap-1.5 text-xs font-bold text-[#15355E]">
            <svg className="h-3.5 w-3.5 text-[#1A73C7]" viewBox="0 0 24 24" fill="currentColor">
              <path d="M4 4h7v7H4V4Zm9 0h7v7h-7V4ZM4 13h7v7H4v-7Zm9 0h7v7h-7v-7Z" />
            </svg>
            <span>Chủ đề <span className="text-[#D6372F]">*</span></span>
          </label>
          <select
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-slate-200 bg-[#F8FAFC] px-3.5 py-2.5 text-xs font-medium text-[#333333] outline-none focus:border-[#1A73C7]"
          >
            <option value="Tư vấn tour">Tư vấn tour</option>
            <option value="Hỗ trợ đặt tour & thanh toán">Hỗ trợ đặt tour & thanh toán</option>
            <option value="Đặt tour đoàn / Doanh nghiệp">Đặt tour đoàn / Doanh nghiệp</option>
            <option value="Góp ý dịch vụ">Góp ý dịch vụ</option>
          </select>
        </div>

        <div>
          <label className="flex items-center gap-1.5 text-xs font-bold text-[#15355E]">
            <svg className="h-3.5 w-3.5 text-[#1A73C7]" viewBox="0 0 24 24" fill="currentColor">
              <path d="M20 2H4a2 2 0 0 0-2 2v18l4-4h14a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2Z" />
            </svg>
            <span>Nội dung tin nhắn <span className="text-[#D6372F]">*</span></span>
          </label>
          <textarea
            rows={4}
            required
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Nhập nội dung tin nhắn của bạn..."
            className="mt-1.5 w-full rounded-lg border border-slate-200 bg-[#F8FAFC] p-3.5 text-xs text-[#333333] outline-none focus:border-[#1A73C7]"
          />
        </div>

        {submitted && (
          <div className="rounded-lg bg-[#E8F7EC] px-4 py-2.5 text-xs font-semibold text-[#2E9E52]">
            Cảm ơn bạn đã liên hệ! VietTour sẽ phản hồi trong thời gian sớm nhất.
          </div>
        )}
        {error && (
          <div className="rounded-lg bg-[#FDEAEA] px-4 py-2.5 text-xs font-semibold text-[#D6372F]">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#F97316] py-3 text-sm font-bold text-white shadow transition-colors hover:bg-[#ea660c] disabled:opacity-60"
        >
          <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M22 2 11 13" />
            <path d="M22 2 15 22l-4-9-9-4 20-7Z" />
          </svg>
          <span>{isSubmitting ? 'Đang gửi...' : 'Gửi tin nhắn →'}</span>
        </button>
      </form>
    </div>
  );
}
