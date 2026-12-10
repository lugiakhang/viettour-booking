'use client';

import { useState, type FormEvent } from 'react';
import type { AdminCategoryItem } from './AdminCategoriesTable';

interface CategoryFormModalProps {
  initialCategory: AdminCategoryItem | null;
  onClose: () => void;
  onSave: (category: AdminCategoryItem) => void;
}

export function CategoryFormModal({ initialCategory, onClose, onSave }: CategoryFormModalProps) {
  const [name, setName] = useState(initialCategory?.name ?? '');
  const [region, setRegion] = useState<AdminCategoryItem['region']>(initialCategory?.region ?? 'mien_bac');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSave({
      id: initialCategory?.id ?? `cat-${Date.now()}`,
      name,
      region,
      tourCount: initialCategory?.tourCount ?? 0,
    });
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

        <form onSubmit={handleSubmit} className="space-y-4 p-6 text-xs">
          <div>
            <label className="block font-bold text-[#15355E]">
              Tên danh mục / điểm đến <span className="text-[#D6372F]">*</span>
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="VD: Di Sản Miền Trung"
              className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-[#333333] outline-none focus:border-[#1A73C7]"
            />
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
              className="rounded-xl bg-[#F97316] px-5 py-2 text-xs font-bold text-white shadow hover:bg-[#ea660c]"
            >
              Lưu danh mục
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
