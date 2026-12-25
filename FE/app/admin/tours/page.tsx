'use client';

import { useEffect, useMemo, useState } from 'react';
import { apiFetch, ApiError } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import { TourFiltersToolbar } from '@/components/admin-tours/TourFiltersToolbar';
import {
  AdminToursTable,
  type AdminTourItem,
} from '@/components/admin-tours/AdminToursTable';
import { TourFormModal } from '@/components/admin-tours/TourFormModal';

interface CategoryApiResponse {
  id: string;
  name: string;
  region: 'mien_bac' | 'mien_trung' | 'mien_nam';
}

interface TourApiResponse {
  id: string;
  name: string;
  description: string;
  price: string | number;
  status: 'active' | 'inactive';
  thumbnailUrl: string | null;
  subtitle: string | null;
  durationLabel: string | null;
  category: CategoryApiResponse;
  // GET /tours (danh sách) trả `scheduleCount` (số lịch) nhưng KHÔNG trả relation "schedules"
  // (chỉ GET /tours/:id chi tiết mới có) — nên field này optional, chỉ có khi mở modal sửa tour.
  scheduleCount?: number;
  itinerary?: { title: string; description: string }[] | null;
  schedules?: {
    id: string;
    departureDate: string;
    maxSeats: number;
    bookedSeats: number;
    priceOverride: string | number | null;
  }[];
}

export default function AdminToursPage() {
  const { user } = useAuth();
  const canManage = user?.role === 'admin';
  const [tours, setTours] = useState<AdminTourItem[]>([]);
  const [categories, setCategories] = useState<CategoryApiResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [status, setStatus] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingTour, setEditingTour] = useState<AdminTourItem | null>(null);

  // Tải (lại) danh sách: đổi reloadToken để effect bên dưới chạy lại. Không bật cờ "đang tải" khi tải lại sau
  // khi lưu/xóa — giữ bảng cũ rồi cập nhật, tránh nhấp nháy.
  const [reloadToken, setReloadToken] = useState(0);
  const loadData = () => setReloadToken((t) => t + 1);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [toursRes, categoriesRes] = await Promise.all([
          apiFetch<{ items: TourApiResponse[] }>('/tours?limit=100'),
          apiFetch<CategoryApiResponse[]>('/categories'),
        ]);
        if (cancelled) return;
        setError(null);
        setCategories(categoriesRes);
        setTours(
          toursRes.items.map((t) => ({
            id: t.id,
            name: t.name,
            category: t.category.name,
            categoryId: t.category.id,
            region: t.category.region,
            price: Number(t.price),
            status: t.status,
            thumbnailUrl:
              t.thumbnailUrl ??
              'https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?auto=format&fit=crop&w=400&q=80',
            description: t.description,
            subtitle: t.subtitle ?? '',
            durationLabel: t.durationLabel ?? '',
            scheduleCount: t.scheduleCount ?? 0,
            // Lịch trình và chi tiết lịch lấy đúng khi mở modal sửa (xem handleEdit bên dưới).
            itinerary: [],
            schedules: [],
          })),
        );
      } catch (err) {
        if (cancelled) return;
        setError(err instanceof ApiError ? err.message : 'Không tải được danh sách tour');
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [reloadToken]);

  const filteredTours = useMemo(() => {
    const q = search.trim().toLowerCase();
    return tours.filter((item) => {
      if (q && !item.name.toLowerCase().includes(q)) return false;
      if (categoryId && item.categoryId !== categoryId) return false;
      if (status && item.status !== status) return false;
      return true;
    });
  }, [tours, search, categoryId, status]);

  const handleDelete = async (id: string) => {
    if (!confirm('Xóa tour này? Chỉ xóa được nếu chưa có đơn đặt.')) return;
    try {
      await apiFetch(`/tours/${id}`, { method: 'DELETE' });
      loadData();
    } catch (err) {
      alert(err instanceof ApiError ? err.message : 'Xóa tour thất bại');
    }
  };

  const handleEdit = async (tour: AdminTourItem) => {
    try {
      const detail = await apiFetch<TourApiResponse>(`/tours/${tour.id}`);
      setEditingTour({
        ...tour,
        itinerary: detail.itinerary ?? [],
        scheduleCount: (detail.schedules ?? []).length,
        schedules: (detail.schedules ?? []).map((s) => ({
          id: s.id,
          departureDate: s.departureDate,
          maxSeats: s.maxSeats,
          bookedSeats: s.bookedSeats,
          // null = lịch theo giá tour (không ghi đè giá tour vào từng lịch).
          priceOverride: s.priceOverride !== null ? Number(s.priceOverride) : null,
        })),
      });
      setModalOpen(true);
    } catch (err) {
      alert(err instanceof ApiError ? err.message : 'Không tải được chi tiết tour');
    }
  };

  const [togglingId, setTogglingId] = useState<string | null>(null);

  const handleToggleStatus = async (id: string) => {
    const target = tours.find((t) => t.id === id);
    if (!target || togglingId) return;
    setTogglingId(id);
    const nextStatus = target.status === 'active' ? 'inactive' : 'active';
    try {
      await apiFetch(`/tours/${id}`, { method: 'PATCH', body: { status: nextStatus } });
      setTours((prev) => prev.map((t) => (t.id === id ? { ...t, status: nextStatus } : t)));
    } catch (err) {
      alert(err instanceof ApiError ? err.message : 'Cập nhật trạng thái tour thất bại');
    } finally {
      setTogglingId(null);
    }
  };

  return (
    <div className="space-y-5">
      {error && (
        <div className="rounded-xl border border-[#FDEAEA] bg-[#FFF5F5] px-4 py-3 text-xs font-semibold text-[#D6372F]">
          {error}
        </div>
      )}

      <TourFiltersToolbar
        search={search}
        categoryId={categoryId}
        status={status}
        categories={categories}
        onSearchChange={setSearch}
        onCategoryChange={setCategoryId}
        onStatusChange={setStatus}
        onAddNew={() => {
          setEditingTour(null);
          setModalOpen(true);
        }}
        canManage={canManage}
      />

      {isLoading ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-[#777777]">
          Đang tải danh sách tour...
        </div>
      ) : (
        <AdminToursTable
          tours={filteredTours}
          onEdit={handleEdit}
          onDelete={handleDelete}
          onToggleStatus={handleToggleStatus}
          canManage={canManage}
        />
      )}

      {modalOpen && (
        <TourFormModal
          initialTour={editingTour}
          readOnly={!canManage}
          onClose={() => {
            setModalOpen(false);
            setEditingTour(null);
          }}
          onSave={() => {
            setModalOpen(false);
            setEditingTour(null);
            loadData();
          }}
        />
      )}
    </div>
  );
}
