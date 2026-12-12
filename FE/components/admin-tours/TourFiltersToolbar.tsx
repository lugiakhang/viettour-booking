'use client';

interface CategoryOption {
  id: string;
  name: string;
}

interface TourFiltersToolbarProps {
  search: string;
  categoryId: string;
  status: string;
  categories: CategoryOption[];
  onSearchChange: (val: string) => void;
  onCategoryChange: (val: string) => void;
  onStatusChange: (val: string) => void;
  onAddNew: () => void;
  canManage?: boolean;
}

export function TourFiltersToolbar({
  search,
  categoryId,
  status,
  categories,
  onSearchChange,
  onCategoryChange,
  onStatusChange,
  onAddNew,
  canManage = true,
}: TourFiltersToolbarProps) {
  return (
    <div className="space-y-4">
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EAF4FF] text-[#1A73C7]">
          <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
            <path d="M9 3h6a2 2 0 0 1 2 2v1h3a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h3V5a2 2 0 0 1 2-2Zm0 3h6V5H9v1Z" />
          </svg>
        </span>
        <div>
          <h2 className="text-xl font-bold text-[#15355E]">Quản lý tour</h2>
          <p className="text-xs text-[#777777]">
            Quản lý danh sách tour du lịch của công ty
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs lg:flex-row lg:items-center">
        <div className="flex flex-1 items-center gap-2 rounded-xl border border-slate-200 bg-[#F8FAFC] px-3 py-2">
          <svg className="h-4 w-4 shrink-0 text-[#777777]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.3-4.3" />
          </svg>
          <input
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Tìm kiếm tour theo tên..."
            className="w-full bg-transparent text-xs text-[#333333] outline-none"
          />
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:flex lg:items-center">
          <select
            value={categoryId}
            onChange={(e) => onCategoryChange(e.target.value)}
            className="rounded-xl border border-slate-200 bg-[#F8FAFC] px-3 py-2 text-xs font-medium text-[#333333] outline-none"
          >
            <option value="">Tất cả danh mục</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          <select
            value={status}
            onChange={(e) => onStatusChange(e.target.value)}
            className="rounded-xl border border-slate-200 bg-[#F8FAFC] px-3 py-2 text-xs font-medium text-[#333333] outline-none"
          >
            <option value="">Tất cả trạng thái</option>
            <option value="active">Đang bán</option>
            <option value="inactive">Ngừng bán</option>
          </select>
        </div>

        {canManage && (
          <button
            type="button"
            onClick={onAddNew}
            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#F97316] px-4 py-2.5 text-xs font-bold text-white shadow-xs transition-colors hover:bg-[#ea660c]"
          >
            <span>+</span>
            <span>Thêm tour mới</span>
          </button>
        )}
      </div>
    </div>
  );
}
