'use client';

import { useEffect, useState } from 'react';
import { apiFetch, ApiError } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import {
  AdminCategoriesTable,
  type AdminCategoryItem,
} from '@/components/admin-categories/AdminCategoriesTable';
import { CategoryFormModal } from '@/components/admin-categories/CategoryFormModal';

interface CategoryApiResponse {
  id: string;
  name: string;
  region: 'mien_bac' | 'mien_trung' | 'mien_nam';
}

interface TourApiResponse {
  category: { id: string };
}

export default function AdminCategoriesPage() {
  const { user } = useAuth();
  const canManage = user?.role === 'admin';
  const [categories, setCategories] = useState<AdminCategoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<AdminCategoryItem | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const loadCategories = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [categoriesRes, toursRes] = await Promise.all([
        apiFetch<CategoryApiResponse[]>('/categories'),
        apiFetch<{ items: TourApiResponse[] }>('/tours?limit=100'),
      ]);
      const countByCategory = new Map<string, number>();
      for (const tour of toursRes.items) {
        const id = tour.category?.id;
        if (!id) continue;
        countByCategory.set(id, (countByCategory.get(id) ?? 0) + 1);
      }
      setCategories(
        categoriesRes.map((c) => ({
          id: c.id,
          name: c.name,
          region: c.region,
          tourCount: countByCategory.get(c.id) ?? 0,
        })),
      );
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Không tải được danh sách danh mục');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  // Lỗi BE (400/409) được ném tiếp để modal hiện ngay dưới ô nhập; modal chỉ đóng khi lưu thành công.
  const handleSave = async (saved: AdminCategoryItem) => {
    if (editing) {
      await apiFetch(`/categories/${saved.id}`, {
        method: 'PATCH',
        body: { name: saved.name, region: saved.region },
      });
    } else {
      await apiFetch('/categories', {
        method: 'POST',
        body: { name: saved.name, region: saved.region },
      });
    }
    setModalOpen(false);
    setEditing(null);
    await loadCategories();
  };

  const handleDelete = async (id: string) => {
    if (deletingId) return;
    if (!confirm('Xóa danh mục này? Chỉ xóa được nếu chưa có tour nào dùng.')) return;
    setDeletingId(id);
    setError(null);
    try {
      await apiFetch(`/categories/${id}`, { method: 'DELETE' });
      await loadCategories();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Xóa danh mục thất bại');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-5">
      {canManage && (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => {
              setEditing(null);
              setModalOpen(true);
            }}
            className="flex items-center gap-1.5 rounded-xl bg-[#F97316] px-4 py-2.5 text-xs font-bold text-white shadow hover:bg-[#ea660c]"
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
              <path d="M11 5h2v6h6v2h-6v6h-2v-6H5v-2h6V5Z" />
            </svg>
            Thêm danh mục
          </button>
        </div>
      )}

      {error && (
        <div role="alert" className="break-words rounded-xl border border-[#FDEAEA] bg-[#FFF5F5] px-4 py-3 text-xs font-semibold text-[#D6372F]">
          {error}
        </div>
      )}

      {isLoading ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-[#777777]">
          Đang tải danh mục...
        </div>
      ) : (
        <AdminCategoriesTable
          categories={categories}
          canManage={canManage}
          onEdit={(cat) => {
            setEditing(cat);
            setModalOpen(true);
          }}
          onDelete={handleDelete}
        />
      )}

      {canManage && modalOpen && (
        <CategoryFormModal
          initialCategory={editing}
          onClose={() => {
            setModalOpen(false);
            setEditing(null);
          }}
          onSave={handleSave}
        />
      )}
    </div>
  );
}
