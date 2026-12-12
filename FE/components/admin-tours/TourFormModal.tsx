'use client';

import Image from 'next/image';
import { useEffect, useState, type FormEvent } from 'react';
import { apiFetch, ApiError, getAuthToken } from '@/lib/api';
import type { AdminTourItem } from './AdminToursTable';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000';

interface TourFormModalProps {
  initialTour: AdminTourItem | null;
  onClose: () => void;
  onSave: () => void;
  readOnly?: boolean;
}

interface CategoryOption {
  id: string;
  name: string;
  region: 'mien_bac' | 'mien_trung' | 'mien_nam';
}

interface ScheduleRow {
  id: string;
  departureDate: string;
  maxSeats: number;
  priceOverride: number;
  isNew: boolean;
}

const SAMPLE_IMAGES = [
  'https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?auto=format&fit=crop&w=400&q=80',
  'https://images.unsplash.com/photo-1583417319070-4a69db38a482?auto=format&fit=crop&w=400&q=80',
  'https://images.unsplash.com/photo-1528127269322-539801943592?auto=format&fit=crop&w=400&q=80',
];

export function TourFormModal({ initialTour, onClose, onSave, readOnly = false }: TourFormModalProps) {
  const [categories, setCategories] = useState<CategoryOption[]>([]);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [name, setName] = useState(initialTour?.name ?? '');
  const [description, setDescription] = useState(initialTour?.description ?? '');
  const [subtitle, setSubtitle] = useState(initialTour?.subtitle ?? '');
  const [durationLabel, setDurationLabel] = useState(initialTour?.durationLabel ?? '');
  const [price, setPrice] = useState(initialTour?.price ?? 0);
  const [categoryId, setCategoryId] = useState(initialTour?.categoryId ?? '');
  const [thumbnailUrl, setThumbnailUrl] = useState(initialTour?.thumbnailUrl ?? SAMPLE_IMAGES[0]);
  const [schedules, setSchedules] = useState<ScheduleRow[]>(
    initialTour?.schedules.map((s) => ({ ...s, isNew: false })) ?? [],
  );
  const [removedScheduleIds, setRemovedScheduleIds] = useState<string[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiFetch<CategoryOption[]>('/categories')
      .then((res) => {
        setCategories(res);
        if (!categoryId && res.length > 0) setCategoryId(res[0].id);
      })
      .catch(() => setError('Không tải được danh sách danh mục'));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleUploadImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setIsUploadingImage(true);
    setError(null);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const token = getAuthToken();
      const res = await fetch(`${API_BASE_URL}/tours/upload-image`, {
        method: 'POST',
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        body: formData,
      });
      if (!res.ok) throw new Error('Upload thất bại');
      const data: { url: string } = await res.json();
      setThumbnailUrl(`${API_BASE_URL}${data.url}`);
    } catch {
      setError('Tải ảnh lên thất bại, vui lòng thử lại.');
    } finally {
      setIsUploadingImage(false);
    }
  };

  const handleAddSchedule = () => {
    setSchedules((prev) => [
      ...prev,
      {
        id: `new-${Date.now()}`,
        departureDate: new Date().toISOString().slice(0, 10),
        maxSeats: 25,
        priceOverride: price,
        isNew: true,
      },
    ]);
  };

  const handleRemoveSchedule = (id: string) => {
    const target = schedules.find((s) => s.id === id);
    if (!target) return;
    if (!target.isNew) setRemovedScheduleIds((prev) => [...prev, id]);
    setSchedules((prev) => prev.filter((s) => s.id !== id));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!categoryId) {
      setError('Vui lòng chọn danh mục');
      return;
    }
    setIsSaving(true);
    setError(null);
    try {
      let tourId = initialTour?.id;
      if (initialTour) {
        await apiFetch(`/tours/${initialTour.id}`, {
          method: 'PATCH',
          body: { name, description, subtitle, durationLabel, price, categoryId, thumbnailUrl },
        });
      } else {
        const created = await apiFetch<{ id: string }>('/tours', {
          method: 'POST',
          body: { name, description, subtitle, durationLabel, price, categoryId, thumbnailUrl },
        });
        tourId = created.id;
      }

      for (const scheduleId of removedScheduleIds) {
        await apiFetch(`/tours/${tourId}/schedules/${scheduleId}`, { method: 'DELETE' }).catch(() => {
          // đơn đặt tour đã dùng lịch này thì backend sẽ từ chối xóa — bỏ qua, không chặn lưu tour
        });
      }
      for (const sch of schedules) {
        if (sch.isNew) {
          await apiFetch(`/tours/${tourId}/schedules`, {
            method: 'POST',
            body: {
              departureDate: sch.departureDate,
              maxSeats: sch.maxSeats,
              priceOverride: sch.priceOverride,
            },
          });
        } else {
          await apiFetch(`/tours/${tourId}/schedules/${sch.id}`, {
            method: 'PATCH',
            body: {
              departureDate: sch.departureDate,
              maxSeats: sch.maxSeats,
              priceOverride: sch.priceOverride,
            },
          });
        }
      }

      onSave();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Lưu tour thất bại');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#EAF4FF] text-[#1A73C7]">
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
                <path d="M9 3h6a2 2 0 0 1 2 2v1h3a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h3V5a2 2 0 0 1 2-2Z" />
              </svg>
            </span>
            <h3 className="text-base font-bold text-[#15355E]">
              {initialTour ? 'Chỉnh sửa tour' : 'Thêm tour mới'}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng modal"
            className="rounded-lg p-1 text-[#777777] hover:bg-slate-100 hover:text-[#15355E]"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6 text-xs">
          {error && (
            <div className="rounded-lg border border-[#FDEAEA] bg-[#FFF5F5] px-3 py-2 font-semibold text-[#D6372F]">
              {error}
            </div>
          )}

          <fieldset disabled={readOnly} className="space-y-4">
          <div>
            <label className="block font-bold text-[#15355E]">
              Tên tour <span className="text-[#D6372F]">*</span>
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-[#333333] outline-none focus:border-[#1A73C7]"
            />
          </div>

          <div>
            <label className="block font-bold text-[#15355E]">
              Mô tả tour <span className="text-[#D6372F]">*</span>
            </label>
            <textarea
              rows={3}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-300 p-3 text-xs text-[#333333] outline-none focus:border-[#1A73C7]"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="block font-bold text-[#15355E]">Mô tả ngắn</label>
              <input
                type="text"
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                placeholder="VD: Khám phá vịnh, ngắm hoàng hôn"
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-[#333333] outline-none focus:border-[#1A73C7]"
              />
            </div>
            <div>
              <label className="block font-bold text-[#15355E]">Thời lượng</label>
              <input
                type="text"
                value={durationLabel}
                onChange={(e) => setDurationLabel(e.target.value)}
                placeholder="VD: 3 ngày 2 đêm"
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-[#333333] outline-none focus:border-[#1A73C7]"
              />
            </div>
          </div>

          <div>
            <label className="block font-bold text-[#15355E]">Ảnh đại diện tour</label>
            <div className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="relative h-20 overflow-hidden rounded-lg border-2 border-[#1A73C7]">
                <Image src={thumbnailUrl} alt="Ảnh tour hiện tại" fill sizes="140px" className="object-cover" unoptimized />
              </div>
              {SAMPLE_IMAGES.map((img) => (
                <button
                  type="button"
                  key={img}
                  disabled={readOnly}
                  onClick={() => setThumbnailUrl(img)}
                  className={`relative h-20 overflow-hidden rounded-lg border-2 disabled:cursor-not-allowed disabled:opacity-60 ${
                    thumbnailUrl === img ? 'border-[#1A73C7]' : 'border-slate-200'
                  }`}
                >
                  <Image src={img} alt="Ảnh mẫu" fill sizes="140px" className="object-cover" />
                </button>
              ))}
            </div>
            {!readOnly && (
              <label className="mt-2 inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-dashed border-slate-300 px-3 py-2 text-xs font-semibold text-[#1A73C7] hover:bg-[#EAF4FF]">
                <input type="file" accept="image/*" className="hidden" onChange={handleUploadImage} disabled={isUploadingImage} />
                <span>{isUploadingImage ? 'Đang tải ảnh lên...' : '📤 Tải ảnh từ máy tính'}</span>
              </label>
            )}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="block font-bold text-[#15355E]">
                Giá tour (VNĐ) <span className="text-[#D6372F]">*</span>
              </label>
              <input
                type="number"
                required
                min={0}
                value={price}
                onChange={(e) => setPrice(Number(e.target.value))}
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs outline-none focus:border-[#1A73C7]"
              />
            </div>

            <div>
              <label className="block font-bold text-[#15355E]">
                Danh mục <span className="text-[#D6372F]">*</span>
              </label>
              <select
                required
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs outline-none focus:border-[#1A73C7]"
              >
                {categories.length === 0 && <option value="">Đang tải...</option>}
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="overflow-hidden rounded-xl border border-slate-200">
            <div className="bg-[#EAF4FF] px-4 py-2 font-bold text-[#15355E]">
              Lịch khởi hành
            </div>
            <div className="divide-y divide-slate-100 p-3">
              {schedules.map((sch, idx) => (
                <div
                  key={sch.id}
                  className="grid grid-cols-1 items-center gap-2 py-2 sm:grid-cols-[1fr_100px_130px_32px]"
                >
                  <input
                    type="date"
                    value={sch.departureDate}
                    onChange={(e) =>
                      setSchedules((prev) =>
                        prev.map((item, i) =>
                          i === idx ? { ...item, departureDate: e.target.value } : item,
                        ),
                      )
                    }
                    className="rounded-md border border-slate-200 px-2.5 py-1.5 text-xs outline-none"
                  />
                  <input
                    type="number"
                    min={1}
                    value={sch.maxSeats}
                    onChange={(e) =>
                      setSchedules((prev) =>
                        prev.map((item, i) =>
                          i === idx ? { ...item, maxSeats: Number(e.target.value) } : item,
                        ),
                      )
                    }
                    className="rounded-md border border-slate-200 px-2.5 py-1.5 text-xs outline-none"
                  />
                  <input
                    type="number"
                    min={0}
                    value={sch.priceOverride}
                    onChange={(e) =>
                      setSchedules((prev) =>
                        prev.map((item, i) =>
                          i === idx
                            ? { ...item, priceOverride: Number(e.target.value) }
                            : item,
                        ),
                      )
                    }
                    className="rounded-md border border-slate-200 px-2.5 py-1.5 text-xs outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => handleRemoveSchedule(sch.id)}
                    aria-label="Xóa lịch khởi hành"
                    className="flex h-7 w-7 items-center justify-center rounded-md text-[#D6372F] hover:bg-[#FDEAEA]"
                  >
                    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M3 6h18" />
                      <path d="M8 6V4h8v2" />
                      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
                    </svg>
                  </button>
                </div>
              ))}
              {!readOnly && (
                <button
                  type="button"
                  onClick={handleAddSchedule}
                  className="mt-2 w-full rounded-lg py-1.5 text-xs font-bold text-[#1A73C7] hover:bg-[#EAF4FF]"
                >
                  + Thêm lịch khởi hành
                </button>
              )}
            </div>
          </div>
          </fieldset>

          <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 bg-slate-100 px-4 py-2 text-xs font-semibold text-[#555555] hover:bg-slate-200"
            >
              {readOnly ? 'Đóng' : '✕ Hủy bỏ'}
            </button>
            {!readOnly && (
              <button
                type="submit"
                disabled={isSaving}
                className="rounded-xl bg-[#F97316] px-5 py-2 text-xs font-bold text-white shadow hover:bg-[#ea660c] disabled:opacity-60"
              >
                {isSaving ? 'Đang lưu...' : 'Lưu tour'}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
