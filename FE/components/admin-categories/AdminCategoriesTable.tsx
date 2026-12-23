'use client';

export interface AdminCategoryItem {
  id: string;
  name: string;
  region: 'mien_bac' | 'mien_trung' | 'mien_nam';
  tourCount: number;
}

interface AdminCategoriesTableProps {
  categories: AdminCategoryItem[];
  onEdit: (category: AdminCategoryItem) => void;
  onDelete: (id: string) => void;
  canManage?: boolean;
}

const REGION_LABEL: Record<AdminCategoryItem['region'], string> = {
  mien_bac: 'Miền Bắc',
  mien_trung: 'Miền Trung',
  mien_nam: 'Miền Nam',
};

const REGION_STYLE: Record<AdminCategoryItem['region'], string> = {
  mien_bac: 'bg-[#EAF4FF] text-[#1A73C7]',
  mien_trung: 'bg-[#FFF3E0] text-[#F6A609]',
  mien_nam: 'bg-[#E8F7EC] text-[#2E9E52]',
};

export function AdminCategoriesTable({ categories, onEdit, onDelete, canManage = true }: AdminCategoriesTableProps) {
  if (categories.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-[#777777]">
        Chưa có danh mục nào.
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[560px] text-left text-xs">
          <thead className="bg-[#F8FAFC] text-[11px] uppercase tracking-wide text-[#777777]">
            <tr>
              <th className="px-5 py-3 font-bold">Tên danh mục</th>
              <th className="px-5 py-3 font-bold">Khu vực</th>
              <th className="px-5 py-3 font-bold">Số tour</th>
              <th className="px-5 py-3 font-bold">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {categories.map((cat) => (
              <tr key={cat.id} className="hover:bg-[#F8FBFF]">
                <td className="px-5 py-3 font-bold text-[#15355E]">
                  <div className="min-w-0 max-w-md break-words [overflow-wrap:anywhere]">{cat.name}</div>
                </td>
                <td className="px-5 py-3">
                  <span className={`whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-bold ${REGION_STYLE[cat.region]}`}>
                    {REGION_LABEL[cat.region]}
                  </span>
                </td>
                <td className="px-5 py-3 text-[#555555]">{cat.tourCount}</td>
                <td className="px-5 py-3">
                  {canManage ? (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onEdit(cat)}
                        aria-label="Sửa danh mục"
                        className="rounded-lg p-1.5 text-[#1A73C7] hover:bg-[#EAF4FF]"
                      >
                        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25ZM20.71 7.04a1 1 0 0 0 0-1.41l-2.34-2.34a1 1 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83Z" />
                        </svg>
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(cat.id)}
                        aria-label="Xóa danh mục"
                        className="rounded-lg p-1.5 text-[#D6372F] hover:bg-[#FDEAEA]"
                      >
                        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M3 6h18" />
                          <path d="M8 6V4h8v2" />
                          <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
                        </svg>
                      </button>
                    </div>
                  ) : (
                    <span className="text-[11px] text-[#999999]">Chỉ xem</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
