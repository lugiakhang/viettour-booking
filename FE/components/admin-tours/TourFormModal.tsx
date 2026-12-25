'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { apiFetch, ApiError, getAuthToken } from '@/lib/api';
import { formatVnDate, todayVn } from '@/lib/tour-adapter';
import { TourImage } from '@/components/tour-detail/TourImage';
import type { AdminTourItem } from './AdminToursTable';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000';

const MAX_NAME_LENGTH = 200;
const MAX_PRICE = 1_000_000_000;
const MAX_ITINERARY_DAYS = 30;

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
  /** Khóa React; với lịch đã có thì trùng id thật. */
  key: string;
  /** Có = lịch đã lưu trong DB (sửa); không có = lịch mới (thêm). */
  id?: string;
  departureDate: string;
  /** Ngày lịch lúc mở form — để biết lịch quá khứ cũ (không đổi ngày) vẫn được lưu số chỗ/giá. */
  originalDate?: string;
  maxSeats: string;
  /** Giá riêng của lịch; chuỗi rỗng = theo giá tour. */
  priceOverride: string;
  bookedSeats: number;
}

interface ItineraryRow {
  key: string;
  title: string;
  description: string;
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
  const [price, setPrice] = useState(String(initialTour?.price ?? 0));
  const [categoryId, setCategoryId] = useState(initialTour?.categoryId ?? '');
  const [thumbnailUrl, setThumbnailUrl] = useState(initialTour?.thumbnailUrl ?? SAMPLE_IMAGES[0]);
  const [itinerary, setItinerary] = useState<ItineraryRow[]>(
    () => initialTour?.itinerary.map((item, i) => ({ key: `day-${i}`, ...item })) ?? [],
  );
  const [schedules, setSchedules] = useState<ScheduleRow[]>(
    () =>
      initialTour?.schedules.map((s) => ({
        key: s.id,
        id: s.id,
        departureDate: s.departureDate.slice(0, 10),
        originalDate: s.departureDate.slice(0, 10),
        maxSeats: String(s.maxSeats),
        priceOverride: s.priceOverride === null ? '' : String(s.priceOverride),
        bookedSeats: s.bookedSeats,
      })) ?? [],
  );
  const [removedScheduleIds, setRemovedScheduleIds] = useState<string[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Chặn bấm đúp ở cùng một nhịp render (state isSaving chỉ cập nhật sau lần render kế tiếp).
  const savingRef = useRef(false);
  const today = todayVn();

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
      if (!res.ok) {
        if (res.status === 413) throw new Error('Ảnh quá lớn, vui lòng chọn ảnh tối đa 5MB.');
        const body = (await res.json().catch(() => null)) as { message?: unknown } | null;
        throw new Error(
          typeof body?.message === 'string' && /[à-ỹ]/i.test(body.message)
            ? body.message
            : 'Tải ảnh lên thất bại, vui lòng thử lại.',
        );
      }
      const data: { url: string } = await res.json();
      // Lưu đường dẫn tương đối để đổi cổng/máy/tên miền ảnh vẫn hiện.
      setThumbnailUrl(data.url);
    } catch (err) {
      setError(err instanceof Error && err.message ? err.message : 'Tải ảnh lên thất bại, vui lòng thử lại.');
    } finally {
      setIsUploadingImage(false);
    }
  };

  const handleAddDay = () =>
    setItinerary((prev) => [
      ...prev,
      { key: `new-${Date.now()}-${prev.length}`, title: '', description: '' },
    ]);

  const updateDay = (key: string, patch: Partial<ItineraryRow>) =>
    setItinerary((prev) => prev.map((row) => (row.key === key ? { ...row, ...patch } : row)));

  const handleAddSchedule = () => {
    setSchedules((prev) => [
      ...prev,
      {
        key: `new-${Date.now()}-${prev.length}`,
        departureDate: today,
        maxSeats: '25',
        // Để trống = lịch tự theo giá tour (đổi giá tour thì giá lịch đổi theo).
        priceOverride: '',
        bookedSeats: 0,
      },
    ]);
  };

  const handleRemoveSchedule = (key: string) => {
    const target = schedules.find((s) => s.key === key);
    if (!target) return;
    if (target.id) setRemovedScheduleIds((prev) => [...prev, target.id as string]);
    setSchedules((prev) => prev.filter((s) => s.key !== key));
  };

  const updateSchedule = (key: string, patch: Partial<ScheduleRow>) =>
    setSchedules((prev) => prev.map((row) => (row.key === key ? { ...row, ...patch } : row)));

  /** Kiểm tra phía trình duyệt bằng tiếng Việt; BE vẫn là nơi kiểm tra cuối cùng. Trả về lỗi đầu tiên. */
  const validate = (): string | null => {
    const trimmedName = name.trim();
    if (!trimmedName) return 'Tên tour không được để trống';
    if (trimmedName.length > MAX_NAME_LENGTH) {
      return `Tên tour không quá ${MAX_NAME_LENGTH} ký tự (hiện ${trimmedName.length} ký tự)`;
    }
    if (!description.trim()) return 'Mô tả tour không được để trống';
    const priceNumber = Number(price);
    if (price.trim() === '' || !Number.isFinite(priceNumber)) return 'Giá tour phải là số';
    if (priceNumber < 0) return 'Giá tour không được âm';
    if (priceNumber > MAX_PRICE) return 'Giá tour không quá 1.000.000.000đ';
    if (!categoryId) return 'Vui lòng chọn danh mục';
    const blankDay = itinerary.findIndex((row) => !row.title.trim());
    if (blankDay >= 0) return `Lịch trình ngày ${blankDay + 1}: vui lòng nhập tiêu đề`;
    for (let i = 0; i < schedules.length; i += 1) {
      const row = schedules[i];
      const label = `Lịch khởi hành thứ ${i + 1}`;
      if (!row.departureDate) return `${label}: vui lòng chọn ngày khởi hành`;
      const seats = Number(row.maxSeats);
      if (row.maxSeats.trim() === '' || !Number.isInteger(seats) || seats < 1) {
        return `${label}: số chỗ tối đa phải là số nguyên từ 1 trở lên`;
      }
      if (row.priceOverride.trim() !== '') {
        const override = Number(row.priceOverride);
        if (!Number.isFinite(override) || override < 0) return `${label}: giá riêng không hợp lệ`;
      }
    }
    return null;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (readOnly || savingRef.current) return;
    const problem = validate();
    if (problem) {
      setError(problem);
      return;
    }
    savingRef.current = true;
    setIsSaving(true);
    setError(null);
    try {
      const body = {
        name: name.trim(),
        description: description.trim(),
        subtitle: subtitle.trim(),
        durationLabel: durationLabel.trim(),
        price: Number(price),
        categoryId,
        thumbnailUrl,
        itinerary: itinerary.map((row) => ({
          title: row.title.trim(),
          description: row.description.trim(),
        })),
      };
      // Tour + lịch + xóa lịch đi trong MỘT request (BE lưu trong một giao dịch): lỗi ở bất kỳ
      // lịch nào thì không có gì được lưu, bấm Lưu lại không sinh tour trùng.
      if (initialTour) {
        await apiFetch(`/tours/${initialTour.id}`, {
          method: 'PATCH',
          body: {
            ...body,
            schedules: schedules.map((s) => ({
              id: s.id,
              departureDate: s.departureDate,
              maxSeats: Number(s.maxSeats),
              priceOverride: s.priceOverride.trim() === '' ? null : Number(s.priceOverride),
            })),
            removedScheduleIds,
          },
        });
      } else {
        await apiFetch('/tours', {
          method: 'POST',
          body: {
            ...body,
            schedules: schedules.map((s) => ({
              departureDate: s.departureDate,
              maxSeats: Number(s.maxSeats),
              ...(s.priceOverride.trim() === '' ? {} : { priceOverride: Number(s.priceOverride) }),
            })),
          },
        });
      }
      onSave();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Lưu tour thất bại, vui lòng thử lại');
    } finally {
      savingRef.current = false;
      setIsSaving(false);
    }
  };

  const modalTitle = readOnly ? 'Chi tiết tour' : initialTour ? 'Chỉnh sửa tour' : 'Thêm tour mới';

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
            <h3 className="text-base font-bold text-[#15355E]">{modalTitle}</h3>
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

        {/* noValidate: lỗi nhập hiển thị bằng tiếng Việt của form (không dùng bong bóng tiếng Anh của trình duyệt). */}
        <form onSubmit={handleSubmit} noValidate className="text-xs">
          <fieldset disabled={readOnly} className="min-w-0 space-y-4 p-6">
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
              <p className="mt-1 text-[11px] text-[#777777]">
                {name.trim().length}/{MAX_NAME_LENGTH} ký tự
              </p>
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
                  <TourImage src={thumbnailUrl} alt="Ảnh tour hiện tại" fill sizes="140px" className="object-cover" />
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
                    <TourImage src={img} alt="Ảnh mẫu" fill sizes="140px" className="object-cover" />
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
                  max={MAX_PRICE}
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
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
              <div className="bg-[#EAF4FF] px-4 py-2 font-bold text-[#15355E]">Lịch trình từng ngày</div>
              <div className="divide-y divide-slate-100 p-3">
                {itinerary.length === 0 && (
                  <p className="py-2 text-[#777777]">Chưa có lịch trình.</p>
                )}
                {itinerary.map((row, i) => (
                  <div key={row.key} className="grid grid-cols-[1fr_32px] items-start gap-2 py-2">
                    <div className="space-y-2">
                      <p className="font-semibold text-[#1A73C7]">Ngày {i + 1}</p>
                      <input
                        type="text"
                        aria-label={`Tiêu đề ngày ${i + 1}`}
                        maxLength={200}
                        value={row.title}
                        placeholder="VD: Hà Nội - Hạ Long"
                        onChange={(e) => updateDay(row.key, { title: e.target.value })}
                        className="w-full rounded-md border border-slate-200 px-2.5 py-1.5 text-xs outline-none focus:border-[#1A73C7]"
                      />
                      <textarea
                        rows={2}
                        aria-label={`Nội dung ngày ${i + 1}`}
                        maxLength={2000}
                        value={row.description}
                        placeholder="Các hoạt động trong ngày"
                        onChange={(e) => updateDay(row.key, { description: e.target.value })}
                        className="w-full rounded-md border border-slate-200 px-2.5 py-1.5 text-xs outline-none focus:border-[#1A73C7]"
                      />
                    </div>
                    {!readOnly && (
                      <button
                        type="button"
                        onClick={() => setItinerary((prev) => prev.filter((r) => r.key !== row.key))}
                        aria-label={`Xóa ngày ${i + 1}`}
                        className="flex h-7 w-7 items-center justify-center rounded-md font-bold text-[#D6372F] hover:bg-[#FDEAEA]"
                      >
                        ✕
                      </button>
                    )}
                  </div>
                ))}
                {!readOnly && itinerary.length < MAX_ITINERARY_DAYS && (
                  <button
                    type="button"
                    onClick={handleAddDay}
                    className="mt-2 w-full rounded-lg py-1.5 text-xs font-bold text-[#1A73C7] hover:bg-[#EAF4FF]"
                  >
                    + Thêm ngày
                  </button>
                )}
              </div>
            </div>

            <div className="overflow-hidden rounded-xl border border-slate-200">
              <div className="bg-[#EAF4FF] px-4 py-2 font-bold text-[#15355E]">Lịch khởi hành</div>
              <div className="divide-y divide-slate-100 p-3">
                {schedules.length > 0 && (
                  <div className="hidden grid-cols-[1fr_100px_150px_32px] gap-2 pb-1 text-[11px] font-semibold text-[#777777] sm:grid">
                    <span>Ngày khởi hành</span>
                    <span>Số chỗ tối đa</span>
                    <span>Giá riêng (VNĐ)</span>
                    <span />
                  </div>
                )}
                {schedules.length === 0 && (
                  <p className="py-2 text-[#777777]">Chưa có lịch khởi hành.</p>
                )}
                {schedules.map((sch) => {
                  const isLegacyPast = !!sch.originalDate && sch.originalDate < today;
                  return (
                    <div
                      key={sch.key}
                      className="grid grid-cols-1 items-center gap-2 py-2 sm:grid-cols-[1fr_100px_150px_32px]"
                    >
                      <input
                        type="date"
                        aria-label="Ngày khởi hành"
                        value={sch.departureDate}
                        // Lịch mới / đổi ngày: chỉ chọn từ hôm nay. Lịch cũ đã qua giữ nguyên ngày thì không áp min.
                        min={isLegacyPast ? undefined : today}
                        onChange={(e) => updateSchedule(sch.key, { departureDate: e.target.value })}
                        className="rounded-md border border-slate-200 px-2.5 py-1.5 text-xs outline-none"
                      />
                      <input
                        type="number"
                        aria-label="Số chỗ tối đa"
                        min={1}
                        value={sch.maxSeats}
                        onChange={(e) => updateSchedule(sch.key, { maxSeats: e.target.value })}
                        className="rounded-md border border-slate-200 px-2.5 py-1.5 text-xs outline-none"
                      />
                      <input
                        type="number"
                        aria-label="Giá riêng của lịch"
                        min={0}
                        value={sch.priceOverride}
                        placeholder="Theo giá tour"
                        onChange={(e) => updateSchedule(sch.key, { priceOverride: e.target.value })}
                        className="rounded-md border border-slate-200 px-2.5 py-1.5 text-xs outline-none"
                      />
                      {!readOnly ? (
                        <button
                          type="button"
                          onClick={() => handleRemoveSchedule(sch.key)}
                          aria-label="Xóa lịch khởi hành"
                          className="flex h-7 w-7 items-center justify-center rounded-md text-[#D6372F] hover:bg-[#FDEAEA]"
                        >
                          <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M3 6h18" />
                            <path d="M8 6V4h8v2" />
                            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
                          </svg>
                        </button>
                      ) : (
                        <span />
                      )}
                      {(sch.bookedSeats > 0 || isLegacyPast) && (
                        <p className="text-[11px] text-[#777777] sm:col-span-4">
                          {sch.bookedSeats > 0 && <>Đã có {sch.bookedSeats} chỗ được đặt. </>}
                          {isLegacyPast && <>Lịch đã qua ({formatVnDate(sch.originalDate)}).</>}
                        </p>
                      )}
                    </div>
                  );
                })}
                {!readOnly && (
                  <button
                    type="button"
                    onClick={handleAddSchedule}
                    className="mt-2 w-full rounded-lg py-1.5 text-xs font-bold text-[#1A73C7] hover:bg-[#EAF4FF]"
                  >
                    + Thêm lịch khởi hành
                  </button>
                )}
                <p className="pt-2 text-[11px] text-[#777777]">
                  Để trống giá riêng = giá lịch theo giá tour (đổi giá tour thì giá lịch đổi theo).
                </p>
              </div>
            </div>
          </fieldset>

          {/* Thanh dưới luôn hiện trong tầm nhìn: lỗi lưu hiện ngay cạnh nút Lưu, không phải cuộn lên đầu modal. */}
          <div className="sticky bottom-0 space-y-3 border-t border-slate-100 bg-white px-6 py-4">
            {error && (
              <div
                role="alert"
                className="rounded-lg border border-[#FDEAEA] bg-[#FFF5F5] px-3 py-2 font-semibold text-[#D6372F] [overflow-wrap:anywhere]"
              >
                {error}
              </div>
            )}
            <div className="flex items-center justify-end gap-3">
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
                  disabled={isSaving || isUploadingImage}
                  className="rounded-xl bg-[#F97316] px-5 py-2 text-xs font-bold text-white shadow hover:bg-[#ea660c] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isSaving ? 'Đang lưu...' : 'Lưu tour'}
                </button>
              )}
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
