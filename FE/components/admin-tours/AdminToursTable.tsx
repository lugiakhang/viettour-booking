'use client';

import { TourImage } from '@/components/tour-detail/TourImage';

export interface AdminTourItem {
  id: string;
  name: string;
  category: string;
  categoryId: string;
  region: 'mien_bac' | 'mien_trung' | 'mien_nam';
  price: number;
  status: 'active' | 'inactive';
  thumbnailUrl: string;
  description: string;
  subtitle: string;
  durationLabel: string;
  /** Lịch trình từng ngày — chỉ có khi mở modal sửa (GET /tours/:id). */
  itinerary: { title: string; description: string }[];
  /** Tổng số lịch khởi hành (từ `scheduleCount` của GET /tours). */
  scheduleCount: number;
  /** Chi tiết lịch — chỉ có khi mở modal sửa (GET /tours/:id). */
  schedules: {
    id: string;
    departureDate: string;
    maxSeats: number;
    bookedSeats: number;
    /** null = theo giá tour. */
    priceOverride: number | null;
  }[];
}

const REGION_LABEL: Record<AdminTourItem['region'], string> = {
  mien_bac: 'Miền Bắc',
  mien_trung: 'Miền Trung',
  mien_nam: 'Miền Nam',
};

interface AdminToursTableProps {
  tours: AdminTourItem[];
  onEdit: (tour: AdminTourItem) => void;
  onDelete: (id: string) => void;
  onToggleStatus: (id: string) => void;
  canManage?: boolean;
}

const formatPrice = (price: number) => `${price.toLocaleString('vi-VN')}đ`;

export function AdminToursTable({
  tours,
  onEdit,
  onDelete,
  onToggleStatus,
  canManage = true,
}: AdminToursTableProps) {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[780px] table-fixed text-left text-xs">
          <colgroup>
            <col className="w-[88px]" />
            <col />
            <col className="w-[150px]" />
            <col className="w-[100px]" />
            <col className="w-[120px]" />
            <col className="w-[110px]" />
            <col className="w-[130px]" />
          </colgroup>
          <thead className="border-b border-slate-200 bg-[#F8FAFC] font-bold text-[#555555]">
            <tr>
              <th className="px-4 py-3.5">Ảnh</th>
              <th className="px-4 py-3.5">Tên tour</th>
              <th className="px-4 py-3.5">Danh mục</th>
              <th className="px-4 py-3.5">Điểm đến</th>
              <th className="px-4 py-3.5">Giá tour</th>
              <th className="px-4 py-3.5">Trạng thái</th>
              <th className="px-4 py-3.5 text-right">Hành động</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {tours.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-[#777777]">
                  Không có tour nào khớp với điều kiện tìm kiếm.
                </td>
              </tr>
            ) : (
              tours.map((tour) => (
                <tr key={tour.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3">
                    <div className="relative h-12 w-16 overflow-hidden rounded-lg bg-slate-100">
                      <TourImage
                        src={tour.thumbnailUrl}
                        alt={tour.name}
                        fill
                        sizes="64px"
                        className="object-cover"
                      />
                    </div>
                  </td>
                  <td className="max-w-[340px] px-4 py-3">
                    <p className="font-bold text-[#15355E] [overflow-wrap:anywhere]">{tour.name}</p>
                    <p className="mt-0.5 text-[11px] text-[#777777]">
                      {tour.scheduleCount} lịch khởi hành
                    </p>
                  </td>
                  <td className="max-w-[180px] px-4 py-3 text-[#555555] [overflow-wrap:anywhere]">{tour.category}</td>
                  <td className="px-4 py-3 text-[#555555]">{REGION_LABEL[tour.region]}</td>
                  <td className="px-4 py-3 font-bold text-[#F97316]">
                    {formatPrice(tour.price)}
                  </td>
                  <td className="px-4 py-3">
                    {canManage ? (
                      <button
                        type="button"
                        onClick={() => onToggleStatus(tour.id)}
                        className={`whitespace-nowrap rounded-full px-3 py-1 font-semibold transition ${
                          tour.status === 'active'
                            ? 'bg-[#E8F7EC] text-[#2E9E52] hover:bg-[#d5f0dd]'
                            : 'bg-slate-100 text-[#555555] hover:bg-slate-200'
                        }`}
                      >
                        {tour.status === 'active' ? 'Đang bán' : 'Ngừng bán'}
                      </button>
                    ) : (
                      <span
                        className={`whitespace-nowrap rounded-full px-3 py-1 font-semibold ${
                          tour.status === 'active'
                            ? 'bg-[#E8F7EC] text-[#2E9E52]'
                            : 'bg-slate-100 text-[#555555]'
                        }`}
                      >
                        {tour.status === 'active' ? 'Đang bán' : 'Ngừng bán'}
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    {canManage ? (
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => onEdit(tour)}
                          aria-label="Chỉnh sửa tour"
                          className="rounded-lg p-1.5 text-[#1A73C7] hover:bg-[#EAF4FF]"
                        >
                          <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M12 20h9" />
                            <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
                          </svg>
                        </button>
                        <button
                          type="button"
                          onClick={() => onDelete(tour.id)}
                          aria-label="Xóa tour"
                          className="rounded-lg p-1.5 text-[#D6372F] hover:bg-[#FDEAEA]"
                        >
                          <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M3 6h18" />
                            <path d="M8 6V4h8v2" />
                            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
                          </svg>
                        </button>
                        <button
                          type="button"
                          onClick={() => onEdit(tour)}
                          aria-label="Lịch khởi hành"
                          className="rounded-lg p-1.5 text-[#15355E] hover:bg-slate-100"
                        >
                          <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <rect x="3" y="4" width="18" height="18" rx="2" />
                            <path d="M16 2v4M8 2v4M3 10h18" />
                          </svg>
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center justify-end">
                        <button
                          type="button"
                          onClick={() => onEdit(tour)}
                          aria-label="Xem chi tiết tour"
                          className="rounded-lg p-1.5 text-[#555555] hover:bg-slate-100"
                        >
                          <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7Z" />
                            <circle cx="12" cy="12" r="3" />
                          </svg>
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
