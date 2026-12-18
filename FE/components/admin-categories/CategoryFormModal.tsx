'use client';

import { useRef, useState, type FormEvent } from 'react';
import { ApiError } from '@/lib/api';
import type { AdminCategoryItem } from './AdminCategoriesTable';

interface CategoryFormModalProps {
  initialCategory: AdminCategoryItem | null;
  onClose: () => void;
  /** Ném ApiError khi BE từ chối (400/409) để modal hiện lỗi ngay dưới ô nhập. */
  onSave: (category: AdminCategoryItem) => Promise<void>;
}

const NAME_MAX_LENGTH = 100;

function validateName(raw: string): string | null {
  const name = raw.trim();
  if (!name) return 'Tên danh mục không được để trống';
  if (name.length > NAME_MAX_LENGTH) return `Tên danh mục không quá ${NAME_MAX_LENGTH} ký tự`;
  return null;
}

export function CategoryFormModal({ initialCategory, onClose, onSave }: CategoryFormModalProps) {
  const [name, setName] = useState(initialCategory?.name ?? '');
  const [region, setRegion] = useState<AdminCategoryItem['region']>(initialCategory?.region ?? 'mien_bac');

  const [nameError, setNameError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  // Khóa đồng bộ: hai lần bấm liên tiếp có thể đến trước khi React kịp vô hiệu hóa nút.
  const submittingRef = useRef(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submittingRef.current) return;
    const clientError = validateName(name);
    setNameError(clientError);
    setFormError(null);
    if (clientError) return;

    submittingRef.current = true;
    setIsSubmitting(true);
    try {
      await onSave({
        id: initialCategory?.id ?? `cat-${Date.now()}`,
        name: name.trim(),
        region,
        tourCount: initialCategory?.tourCount ?? 0,
      });
    } catch (err) {
      const message = err instanceof ApiError ? err.message : 'Lưu danh mục thất bại, vui lòng thử lại';
      if (err instanceof ApiError && (err.statusCode === 400 || err.statusCode === 409)) {
        setNameError(message);
      } else {
        setFormError(message);
      }
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-md rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <h3 className="text-base font-bold text-[#15355E]">
            {initialCategory ? 'Chỉnh sửa danh mục' : 'Thêm danh mục mới'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="rounded-lg p-1.5 text-[#777777] hover:bg-slate-100 hover:text-[#15355E]"
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4 p-6 text-xs">
          <div>
            <label className="block font-bold text-[#15355E]">
              Tên danh mục / điểm đến <span className="text-[#D6372F]">*</span>
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setNameError(null);
              }}
              aria-invalid={nameError ? true : undefined}
              placeholder="VD: Di Sản Miền Trung"
              className={`mt-1.5 w-full rounded-lg border px-3 py-2 text-xs text-[#333333] outline-none focus:border-[#1A73C7] ${
                nameError ? 'border-[#D6372F]' : 'border-slate-300'
              }`}
            />
            {nameError && (
              <p role="alert" className="mt-1 break-words text-[11px] font-semibold text-[#D6372F]">
                {nameError}
              </p>
            )}
          </div>

          <div>
            <label className="block font-bold text-[#15355E]">
              Khu vực <span className="text-[#D6372F]">*</span>
            </label>
            <select
              value={region}
              onChange={(e) => setRegion(e.target.value as AdminCategoryItem['region'])}
              className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs outline-none focus:border-[#1A73C7]"
            >
              <option value="mien_bac">Miền Bắc</option>
              <option value="mien_trung">Miền Trung</option>
              <option value="mien_nam">Miền Nam</option>
            </select>
          </div>

          {formError && (
            <p role="alert" className="break-words rounded-lg bg-[#FDEAEA] px-3 py-2 text-[11px] font-semibold text-[#D6372F]">
              {formError}
            </p>
          )}

          <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 bg-slate-100 px-4 py-2 text-xs font-semibold text-[#555555] hover:bg-slate-200"
            >
              Hủy bỏ
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-xl bg-[#F97316] px-5 py-2 text-xs font-bold text-white shadow hover:bg-[#ea660c] disabled:opacity-60"
            >
              {isSubmitting ? 'Đang lưu...' : 'Lưu danh mục'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
