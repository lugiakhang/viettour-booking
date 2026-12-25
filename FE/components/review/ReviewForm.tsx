'use client';

import Image from 'next/image';
import { useRef, useState, type FormEvent } from 'react';
import type { BookingSummary } from '@/types/booking';
import { apiFetch, ApiError, getAuthToken } from '@/lib/api';
import { checkImageFile, toUploadError, UploadError } from '@/lib/upload';
import { StarFilledIcon, StarOutlineIcon, UploadIcon, CheckCircleIcon } from '../auth/icons';

const RATING_LABELS = ['Rất tệ', 'Tệ', 'Bình thường', 'Hài lòng', 'Tuyệt vời'];
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000';

interface ReviewFormProps {
  booking: BookingSummary;
  bookingId: string;
}

interface PendingPhoto {
  file: File;
  previewUrl: string;
}

export function ReviewForm({ booking, bookingId }: ReviewFormProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState('');
  const [photos, setPhotos] = useState<PendingPhoto[]>([]);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleAddPhotos = (files: FileList | null) => {
    if (!files) return;
    const selected = Array.from(files);
    setError(selected.map(checkImageFile).find(Boolean) ?? '');
    const added = selected
      .filter((file) => !checkImageFile(file))
      .slice(0, 4 - photos.length)
      .map((file) => ({ file, previewUrl: URL.createObjectURL(file) }));
    setPhotos((prev) => [...prev, ...added]);
  };

  const uploadPhoto = async (file: File): Promise<string> => {
    const formData = new FormData();
    formData.append('file', file);
    const token = getAuthToken();
    const res = await fetch(`${API_BASE_URL}/reviews/upload-image`, {
      method: 'POST',
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      body: formData,
    });
    if (!res.ok) throw await toUploadError(res, 'Tải ảnh lên thất bại, vui lòng thử lại.');
    const data: { url: string } = await res.json();
    return data.url;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (comment.trim().length < 10) {
      setError('Vui lòng chia sẻ cảm nhận của bạn (ít nhất 10 ký tự).');
      return;
    }
    setLoading(true);
    try {
      const images = photos.length > 0 ? await Promise.all(photos.map((p) => uploadPhoto(p.file))) : [];
      await apiFetch('/reviews', {
        method: 'POST',
        body: { bookingId, rating, comment, images },
      });
      setSubmitted(true);
    } catch (err) {
      setError(
        err instanceof ApiError || err instanceof UploadError
          ? err.message
          : 'Gửi đánh giá thất bại, vui lòng thử lại',
      );
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#E8F7EC] text-[#2E9E52]">
          <CheckCircleIcon className="h-7 w-7" />
        </div>
        <h3 className="mt-3 text-lg font-bold text-[#15355E]">Cảm ơn bạn đã đánh giá!</h3>
        <p className="mt-1.5 text-sm text-[#555555]">
          Đánh giá của bạn cho <span className="font-semibold text-[#15355E]">{booking.tourName}</span> đã được ghi
          nhận và sẽ hiển thị công khai trên trang chi tiết tour.
        </p>
      </div>
    );
  }

  const activeRating = hoverRating || rating;

  return (
    <form onSubmit={handleSubmit} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex gap-3 border-b border-slate-100 pb-5">
        <div className="relative h-16 w-24 shrink-0 overflow-hidden rounded-xl bg-slate-100">
          <Image src={booking.thumbnailUrl} alt={booking.tourName} fill unoptimized sizes="96px" className="object-cover" />
        </div>
        <div>
          <h2 className="text-base font-bold text-[#15355E]">{booking.tourName}</h2>
          <p className="mt-1 text-xs text-[#777777]">
            Mã đơn: <span className="font-semibold text-[#15355E]">{booking.bookingCode}</span> · Khởi hành{' '}
            {booking.departureDate}
          </p>
        </div>
      </div>

      <div className="mt-5">
        <p className="text-sm font-bold text-[#15355E]">Bạn đánh giá chuyến đi này thế nào?</p>
        <div className="mt-2 flex items-center gap-1.5">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              aria-label={`${star} sao`}
              onClick={() => setRating(star)}
              onMouseEnter={() => setHoverRating(star)}
              onMouseLeave={() => setHoverRating(0)}
              className="text-[#F6A609] transition-transform hover:scale-110"
            >
              {star <= activeRating ? (
                <StarFilledIcon className="h-8 w-8" />
              ) : (
                <StarOutlineIcon className="h-8 w-8 text-slate-300" />
              )}
            </button>
          ))}
          <span className="ml-2 text-sm font-semibold text-[#15355E]">{RATING_LABELS[activeRating - 1]}</span>
        </div>
      </div>

      <div className="mt-5">
        <label className="text-sm font-bold text-[#15355E]">
          Chia sẻ cảm nhận của bạn <span className="text-[#D6372F]">*</span>
        </label>
        <textarea
          rows={5}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Hướng dẫn viên nhiệt tình, lịch trình hợp lý, đồ ăn ngon..."
          className="mt-1.5 w-full rounded-lg border border-slate-200 bg-[#F8FAFC] p-3.5 text-sm text-[#333333] outline-none focus:border-[#1A73C7]"
        />
      </div>

      <div className="mt-5">
        <label className="text-sm font-bold text-[#15355E]">Thêm hình ảnh chuyến đi (không bắt buộc)</label>
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={(e) => {
            handleAddPhotos(e.target.files);
            e.target.value = '';
          }}
        />
        <div className="mt-2 flex flex-wrap gap-3">
          {photos.map((photo, idx) => (
            <div key={idx} className="relative h-20 w-20 overflow-hidden rounded-lg border border-slate-200">
              <Image src={photo.previewUrl} alt={`Ảnh đánh giá ${idx + 1}`} fill unoptimized className="object-cover" />
            </div>
          ))}
          {photos.length < 4 && (
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="flex h-20 w-20 flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed border-slate-300 text-[#777777] hover:border-[#1A73C7] hover:text-[#1A73C7]"
            >
              <UploadIcon className="h-5 w-5" />
              <span className="text-[10px] font-semibold">Thêm ảnh</span>
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="mt-4 rounded-lg bg-[#FDEAEA] px-4 py-2.5 text-xs font-semibold text-[#D6372F]">{error}</div>
      )}

      <button
        type="submit"
        disabled={loading}
        className="mt-6 w-full rounded-xl bg-[#F97316] py-3 text-sm font-bold text-white shadow transition-colors hover:bg-[#ea660c] disabled:opacity-60"
      >
        {loading ? 'Đang gửi...' : 'Gửi đánh giá'}
      </button>
    </form>
  );
}
