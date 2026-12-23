'use client';

import { useRef, useState, type FormEvent } from 'react';
import { apiFetch, ApiError } from '@/lib/api';

const OTHER_SUBJECT = '__other__';
const PHONE_PATTERN = /^(0|\+84)\d{9}$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type FieldKey = 'fullName' | 'email' | 'phone' | 'subject' | 'message';
type FieldErrors = Partial<Record<FieldKey, string>>;

interface ContactValues {
  fullName: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
}

/** Luật trùng với BE (CreateContactMessageDto) để báo lỗi ngay dưới ô, trước khi gửi. */
function validateContact(v: ContactValues): FieldErrors {
  const errors: FieldErrors = {};
  const fullName = v.fullName.trim();
  if (!fullName) errors.fullName = 'Họ tên không được để trống';
  else if (fullName.length > 100) errors.fullName = 'Họ tên không quá 100 ký tự';

  const email = v.email.trim();
  if (!email || !EMAIL_PATTERN.test(email)) errors.email = 'Email không hợp lệ';

  const phone = v.phone.replace(/[\s\-.]/g, '');
  if (!PHONE_PATTERN.test(phone)) errors.phone = 'Số điện thoại không hợp lệ';

  const subject = v.subject.trim();
  if (!subject) errors.subject = 'Chủ đề không được để trống';
  else if (subject.length > 200) errors.subject = 'Chủ đề không quá 200 ký tự';

  const message = v.message.trim();
  if (!message) errors.message = 'Nội dung không được để trống';
  else if (message.length > 2000) errors.message = 'Nội dung không quá 2000 ký tự';
  return errors;
}

/** Ánh xạ lỗi BE (tiếng Việt) về đúng ô để hiện ngay dưới ô đó. */
function fieldOfServerMessage(message: string): FieldKey | null {
  if (message.startsWith('Họ tên')) return 'fullName';
  if (message.startsWith('Email')) return 'email';
  if (message.startsWith('Số điện thoại')) return 'phone';
  if (message.startsWith('Chủ đề')) return 'subject';
  if (message.startsWith('Nội dung')) return 'message';
  return null;
}

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p role="alert" className="mt-1 break-words text-[11px] font-semibold text-[#D6372F]">
      {message}
    </p>
  );
}

export function ContactFormSection() {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subjectChoice, setSubjectChoice] = useState('Tư vấn tour');
  const [customSubject, setCustomSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submittingRef = useRef(false);

  const subject = subjectChoice === OTHER_SUBJECT ? customSubject : subjectChoice;

  const clearField = (key: FieldKey) => {
    setSubmitted(false);
    setFieldErrors((prev) => (prev[key] ? { ...prev, [key]: undefined } : prev));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submittingRef.current) return;
    setError(null);
    setSubmitted(false);

    const values: ContactValues = { fullName, email, phone, subject, message };
    const errors = validateContact(values);
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    submittingRef.current = true;
    setIsSubmitting(true);
    try {
      await apiFetch('/contact-messages', {
        method: 'POST',
        body: {
          fullName: fullName.trim(),
          email: email.trim(),
          phone: phone.trim(),
          subject: subject.trim(),
          message: message.trim(),
        },
        skipAuth: true,
      });
      setSubmitted(true);
      setFullName('');
      setEmail('');
      setPhone('');
      setCustomSubject('');
      setMessage('');
    } catch (err) {
      const text = err instanceof ApiError ? err.message : 'Gửi tin nhắn thất bại, vui lòng thử lại.';
      const field = err instanceof ApiError && err.statusCode === 400 ? fieldOfServerMessage(text) : null;
      if (field) {
        setFieldErrors({ [field]: text });
      } else {
        setError(text);
      }
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  const inputBase =
    'mt-1.5 w-full rounded-lg border bg-[#F8FAFC] px-3.5 py-2.5 text-xs text-[#333333] outline-none focus:border-[#1A73C7]';
  const borderFor = (key: FieldKey) => (fieldErrors[key] ? 'border-[#D6372F]' : 'border-slate-200');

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

      <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
        <div>
          <label className="flex items-center gap-1.5 text-xs font-bold text-[#15355E]">
            <svg className="h-3.5 w-3.5 text-[#1A73C7]" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 12a5 5 0 1 0-5-5 5 5 0 0 0 5 5Zm0 2c-4.42 0-8 2.24-8 5v1h16v-1c0-2.76-3.58-5-8-5Z" />
            </svg>
            <span>Họ và tên <span className="text-[#D6372F]">*</span></span>
          </label>
          <input
            type="text"
            value={fullName}
            onChange={(e) => {
              setFullName(e.target.value);
              clearField('fullName');
            }}
            aria-invalid={fieldErrors.fullName ? true : undefined}
            placeholder="Nhập họ và tên của bạn..."
            className={`${inputBase} ${borderFor('fullName')}`}
          />
          <FieldError message={fieldErrors.fullName} />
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
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                clearField('email');
              }}
              aria-invalid={fieldErrors.email ? true : undefined}
              placeholder="Nhập email của bạn..."
              className={`${inputBase} ${borderFor('email')}`}
            />
            <FieldError message={fieldErrors.email} />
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
              value={phone}
              onChange={(e) => {
                setPhone(e.target.value);
                clearField('phone');
              }}
              aria-invalid={fieldErrors.phone ? true : undefined}
              placeholder="VD: 0912345678 hoặc +84912345678"
              className={`${inputBase} ${borderFor('phone')}`}
            />
            <FieldError message={fieldErrors.phone} />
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
            value={subjectChoice}
            onChange={(e) => {
              setSubjectChoice(e.target.value);
              clearField('subject');
            }}
            className={`${inputBase} font-medium ${borderFor('subject')}`}
          >
            <option value="Tư vấn tour">Tư vấn tour</option>
            <option value="Hỗ trợ đặt tour & thanh toán">Hỗ trợ đặt tour & thanh toán</option>
            <option value="Đặt tour đoàn / Doanh nghiệp">Đặt tour đoàn / Doanh nghiệp</option>
            <option value="Góp ý dịch vụ">Góp ý dịch vụ</option>
            <option value={OTHER_SUBJECT}>Chủ đề khác (tự nhập)</option>
          </select>
          {subjectChoice === OTHER_SUBJECT && (
            <input
              type="text"
              value={customSubject}
              onChange={(e) => {
                setCustomSubject(e.target.value);
                clearField('subject');
              }}
              aria-invalid={fieldErrors.subject ? true : undefined}
              placeholder="Nhập chủ đề bạn muốn trao đổi..."
              className={`${inputBase} ${borderFor('subject')}`}
            />
          )}
          <FieldError message={fieldErrors.subject} />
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
            value={message}
            onChange={(e) => {
              setMessage(e.target.value);
              clearField('message');
            }}
            aria-invalid={fieldErrors.message ? true : undefined}
            placeholder="Nhập nội dung tin nhắn của bạn..."
            className={`mt-1.5 w-full rounded-lg border bg-[#F8FAFC] p-3.5 text-xs text-[#333333] outline-none focus:border-[#1A73C7] ${borderFor('message')}`}
          />
          <div className="mt-1 flex items-start justify-between gap-2">
            <FieldError message={fieldErrors.message} />
            <span className="ml-auto shrink-0 text-[11px] text-[#999999]">{message.length}/2000</span>
          </div>
        </div>

        {submitted && (
          <div role="status" className="rounded-lg bg-[#E8F7EC] px-4 py-2.5 text-xs font-semibold text-[#2E9E52]">
            Cảm ơn bạn đã liên hệ! VietTour sẽ phản hồi trong thời gian sớm nhất.
          </div>
        )}
        {error && (
          <div role="alert" className="break-words rounded-lg bg-[#FDEAEA] px-4 py-2.5 text-xs font-semibold text-[#D6372F]">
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
