'use client';

import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { useSearchParams } from 'next/navigation';
import { apiFetch, ApiError } from '@/lib/api';
import { formatVnDate, mapApiTourToTourDetail, type ApiTourDetail } from '@/lib/tour-adapter';
import type { TourDetail } from '@/types/tour';
import { ToursHeroBanner } from './ToursHeroBanner';
import { TourFilterSidebar, type TourFilterState } from './TourFilterSidebar';
import { TourListGrid, type SortOption } from './TourListGrid';

const DEFAULT_FILTERS: TourFilterState = {
  maxPrice: 50000000,
  durations: [],
  regions: [],
  minRating: null,
};

const PAGE_SIZE = 9;

/** Bỏ dấu tiếng Việt và đưa về chữ thường để gõ "ha long" vẫn ra "Hạ Long". */
const foldVietnamese = (text: string) =>
  text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/đ/g, 'd');
const EMPTY_TOURS: TourDetail[] = [];

export function ToursListClient() {
  const searchParams = useSearchParams();
  // Next giữ lại trang đã rời đi: tìm lại từ trang chủ với điều kiện khác thì phải dựng lại từ URL mới.
  return <ToursList key={searchParams.toString()} />;
}

function ToursList() {
  const searchParams = useSearchParams();
  const initialSearch = searchParams.get('search') ?? '';
  const initialRegion = searchParams.get('region');

  const [search, setSearch] = useState(initialSearch);
  const [departureDate, setDepartureDate] = useState(searchParams.get('date') ?? '');
  const [guests, setGuests] = useState(searchParams.get('guests') ?? '1');
  // Ngày chỉ áp dụng khi bấm Tìm kiếm (đang gõ dở năm thì ô ngày cho giá trị tạm).
  const [appliedDate, setAppliedDate] = useState(departureDate);

  const [draftFilters, setDraftFilters] = useState<TourFilterState>(() => ({
    ...DEFAULT_FILTERS,
    regions:
      initialRegion === 'mien_bac' ||
      initialRegion === 'mien_trung' ||
      initialRegion === 'mien_nam'
        ? [initialRegion]
        : [],
  }));
  const [appliedFilters, setAppliedFilters] = useState<TourFilterState>(draftFilters);
  const [sortBy, setSortBy] = useState<SortOption>('popular');
  const [currentPage, setCurrentPage] = useState(1);

  // Kết quả theo khóa truy vấn (ngày + vùng): khóa đổi mà chưa có kết quả mới thì đang tải.
  const region = appliedFilters.regions.length === 1 && appliedFilters.regions[0] !== 'tay_nguyen'
    ? appliedFilters.regions[0]
    : '';
  const requestKey = `${appliedDate}|${region}`;
  const [result, setResult] = useState<{ key: string; tours: TourDetail[]; error: string | null } | null>(null);
  const isLoading = result?.key !== requestKey;
  const tours = result?.key === requestKey ? result.tours : EMPTY_TOURS;
  const loadError = result?.key === requestKey ? result.error : null;

  useEffect(() => {
    let cancelled = false;
    const [departureFrom, regionKey] = requestKey.split('|');

    // Trang công khai chỉ hiện tour đang bán (admin vẫn xem được tất cả ở /admin/tours).
    const params = new URLSearchParams({ limit: '100', status: 'active' });
    if (departureFrom) params.set('departureFrom', departureFrom);
    if (regionKey) params.set('region', regionKey);

    apiFetch<{ items: ApiTourDetail[] }>(`/tours?${params.toString()}`)
      .then((res) => {
        if (cancelled) return;
        setResult({ key: requestKey, tours: res.items.map(mapApiTourToTourDetail), error: null });
      })
      .catch((err) => {
        if (cancelled) return;
        setResult({
          key: requestKey,
          tours: [],
          error: err instanceof ApiError ? err.message : 'Không tải được danh sách tour',
        });
      });

    return () => {
      cancelled = true;
    };
  }, [requestKey]);

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    setAppliedDate(departureDate);
    setCurrentPage(1);
  };

  const handleApplyFilters = () => {
    setAppliedFilters(draftFilters);
    setCurrentPage(1);
  };

  const handleResetFilters = () => {
    setDraftFilters(DEFAULT_FILTERS);
    setAppliedFilters(DEFAULT_FILTERS);
    setSearch('');
    setDepartureDate('');
    setAppliedDate('');
    setCurrentPage(1);
  };

  const filteredTours = useMemo(() => {
    const keyword = foldVietnamese(search.trim());

    const matched = tours.filter((tour) => {
      if (keyword) {
        const haystack = foldVietnamese(`${tour.name} ${tour.subtitle} ${tour.location}`);
        if (!haystack.includes(keyword)) return false;
      }
      if (tour.price > appliedFilters.maxPrice) return false;
      if (appliedFilters.durations.length > 0) {
        const matchDuration = appliedFilters.durations.some((d) => tour.durationCode === d);
        if (!matchDuration) return false;
      }
      if (appliedFilters.regions.length > 0) {
        const matchRegion = appliedFilters.regions.some((r) => {
          if (r === 'tay_nguyen') return tour.category.name === 'Tây Nguyên';
          return tour.category.region === r;
        });
        if (!matchRegion) return false;
      }
      if (appliedFilters.minRating !== null && tour.rating < appliedFilters.minRating) {
        return false;
      }
      return true;
    });

    const sorted = [...matched];
    if (sortBy === 'price_asc') sorted.sort((a, b) => a.price - b.price);
    else if (sortBy === 'price_desc') sorted.sort((a, b) => b.price - a.price);
    else if (sortBy === 'rating_desc') sorted.sort((a, b) => b.rating - a.rating);
    else sorted.sort((a, b) => b.reviewCount - a.reviewCount);

    return sorted;
  }, [tours, search, appliedFilters, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredTours.length / PAGE_SIZE));
  const paginatedTours = filteredTours.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  return (
    <>
      <ToursHeroBanner
        search={search}
        departureDate={departureDate}
        guests={guests}
        onSearchChange={(value) => {
          setSearch(value);
          setCurrentPage(1);
        }}
        onDateChange={setDepartureDate}
        onGuestsChange={setGuests}
        onSubmit={handleSearchSubmit}
      />

      <section className="mx-auto w-full max-w-[1440px] px-4 py-8 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[260px_1fr] lg:items-start">
          <TourFilterSidebar
            filters={draftFilters}
            onChange={setDraftFilters}
            onApply={handleApplyFilters}
            onReset={handleResetFilters}
          />
          {isLoading ? (
            <div className="rounded-xl border border-slate-100 bg-white py-16 text-center text-sm text-[#555555]">
              Đang tải danh sách tour...
            </div>
          ) : loadError ? (
            <div className="rounded-xl border border-[#FDEAEA] bg-[#FDEAEA] py-16 text-center text-sm text-[#D6372F]">
              {loadError}
            </div>
          ) : (
            <TourListGrid
              tours={paginatedTours}
              sortBy={sortBy}
              onSortChange={setSortBy}
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={setCurrentPage}
              emptyMessage={
                appliedDate && tours.length === 0
                  ? `Không có lịch khởi hành còn chỗ từ ngày ${formatVnDate(appliedDate)}.`
                  : undefined
              }
            />
          )}
        </div>
      </section>
    </>
  );
}
