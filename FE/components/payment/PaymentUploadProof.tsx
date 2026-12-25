'use client';

import Image from 'next/image';
import { useRef, useState } from 'react';
import { getAuthToken } from '@/lib/api';
import { checkImageFile, toUploadError, UploadError } from '@/lib/upload';
import { UploadIcon, CheckCircleIcon, ImageIcon } from '../auth/icons';

type UploadState = 'idle' | 'uploading' | 'done' | 'error';

interface PaymentUploadProofProps {
  bookingId: string;
  /** Tình trạng biên lai đã gửi trước đó (null = chưa gửi). */
  proofStatus: 'pending' | 'approved' | 'rejected' | null;
  onUploaded: () => void;
}

export function PaymentUploadProof({ bookingId, proofStatus, onUploaded }: PaymentUploadProofProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [fileName, setFileName] = useState('');
  const [state, setState] = useState<UploadState>('idle');
  const [errorMessage, setErrorMessage] = useState('');

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    const invalid = checkImageFile(file);
    if (invalid) {
      setPreview(null);
      setErrorMessage(invalid);
      setState('error');
      return;
    }
    setFileName(file.name);
    setPreview(URL.createObjectURL(file));
    setState('uploading');

    try {
      const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000';
      const token = getAuthToken();
      const formData = new FormData();
      formData.append('file', file);

      const res = await fetch(`${apiBaseUrl}/bookings/${bookingId}/payment-proof`, {
        method: 'POST',
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        body: formData,
      });

      if (!res.ok) {
        throw await toUploadError(res, 'Tải ảnh biên lai thất bại, vui lòng thử lại.');
      }

      setState('done');
      onUploaded();
    } catch (err) {
      setErrorMessage(err instanceof UploadError ? err.message : 'Tải ảnh biên lai thất bại, vui lòng thử lại.');
      setState('error');
    }
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center gap-2">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#E8F7EC] text-[#2E9E52]">
          <UploadIcon className="h-5 w-5" />
        </span>
        <div>
          <h2 className="text-base font-bold text-[#15355E]">Tải lên ảnh biên lai chuyển khoản</h2>
          <p className="text-xs text-[#777777]">Nhân viên sẽ duyệt đơn sau khi nhận được ảnh biên lai</p>
        </div>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          void handleFile(e.target.files?.[0]);
          e.target.value = '';
        }}
      />

      {state === 'idle' && proofStatus === 'pending' && (
        <div data-testid="proof-notice" className="mt-4 rounded-lg bg-[#EAF4FF] px-4 py-2.5 text-xs font-semibold text-[#1A73C7]">
          Bạn đã gửi biên lai, đang chờ nhân viên kiểm tra. Có thể chọn ảnh khác nếu muốn thay.
        </div>
      )}
      {state === 'idle' && proofStatus === 'rejected' && (
        <div data-testid="proof-notice" className="mt-4 rounded-lg bg-[#FDEAEA] px-4 py-2.5 text-xs font-semibold text-[#D6372F]">
          Biên lai đã gửi không hợp lệ, vui lòng tải lại ảnh biên lai khác.
        </div>
      )}
      {state === 'error' && !preview && (
        <div role="alert" className="mt-4 rounded-lg bg-[#FDEAEA] px-4 py-2.5 text-xs font-semibold text-[#D6372F]">
          {errorMessage}
        </div>
      )}

      {!preview ? (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="mt-4 flex w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-300 bg-[#F8FAFC] px-4 py-10 text-center transition hover:border-[#1A73C7] hover:bg-[#EAF4FF]"
        >
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-[#1A73C7] shadow-sm">
            <ImageIcon className="h-5 w-5" />
          </span>
          <span className="text-sm font-semibold text-[#15355E]">Nhấn để chọn ảnh biên lai</span>
          <span className="text-xs text-[#777777]">Hỗ trợ JPG, PNG — tối đa 5MB</span>
        </button>
      ) : (
        <div className="mt-4 space-y-3">
          <div className="relative h-56 w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
            <Image src={preview} alt="Ảnh biên lai chuyển khoản" fill unoptimized className="object-contain" />
          </div>
          <div className="flex items-center justify-between text-xs">
            <span className="truncate text-[#555555]">{fileName}</span>
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="font-semibold text-[#1A73C7] hover:underline"
            >
              Chọn ảnh khác
            </button>
          </div>

          {state === 'uploading' && (
            <div className="rounded-lg bg-[#EAF4FF] px-4 py-2.5 text-xs font-semibold text-[#1A73C7]">
              Đang tải ảnh lên...
            </div>
          )}
          {state === 'done' && (
            <div className="flex items-center gap-2 rounded-lg bg-[#E8F7EC] px-4 py-2.5 text-xs font-semibold text-[#2E9E52]">
              <CheckCircleIcon className="h-4 w-4" />
              Đã gửi biên lai thành công. Đơn của bạn đang chờ nhân viên duyệt.
            </div>
          )}
          {state === 'error' && (
            <div className="rounded-lg bg-[#FDEAEA] px-4 py-2.5 text-xs font-semibold text-[#D6372F]">
              {errorMessage}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
