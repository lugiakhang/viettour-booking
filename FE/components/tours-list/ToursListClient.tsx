'use client';

import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { useSearchParams } from 'next/navigation';
import { apiFetch, ApiError } from '@/lib/api';
import { mapApiTourToTourDetail, type ApiTourDetail } from '@/lib/tour-adapter';
import type { TourDetail } from '@/types/tour';
import { ToursHeroBanner } from './ToursHeroBanner';
import { TourFilterSidebar, type TourFilterState } from './TourFilterSidebar';
import { TourListGrid, type SortOption } from './TourListGrid';

const DEFAULT_FILTERS: TourFilterState = {
  maxPrice: 50000000,
  durations: [],
  regions: [],
  styles: [],
  minRating: null,
};

const PAGE_SIZE = 9;

export function ToursListClient() {
  const searchParams = useSearchParams();
  const initialSearch = searchParams.get('search') ?? '';
  const initialRegion = searchParams.get('region');

  const [search, setSearch] = useState(initialSearch);
  const [departureDate, setDepartureDate] = useState(searchParams.get('date') ?? '');
  const [guests, setGuests] = useState(searchParams.get('guests') ?? '1');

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

  const [tours, setTours] = useState<TourDetail[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    setLoadError(null);

    const params = new URLSearchParams({ limit: '100' });
    if (search.trim()) params.set('search', search.trim());
    if (appliedFilters.regions.length === 1 && appliedFilters.regions[0] !== 'tay_nguyen') {
      params.set('region', appliedFilters.regions[0]);
    }

    apiFetch<{ items: ApiTourDetail[] }>(`/tours?${params.toString()}`)
      .then((res) => {
        if (cancelled) return;
        setTours(res.items.map(mapApiTourToTourDetail));
      })
      .catch((err) => {
        if (cancelled) return;
        setLoadError(err instanceof ApiError ? err.message : 'Không tải được danh sách tour');
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [search, appliedFilters.regions]);

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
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
    setCurrentPage(1);
  };

  const filteredTours = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    const matched = tours.filter((tour) => {
      if (keyword) {
        const haystack = `${tour.name} ${tour.subtitle} ${tour.location}`.toLowerCase();
        if (!haystack.includes(keyword)) return false;
      }
      if (tour.price > appliedFilters.maxPrice) return false;
      if (appliedFilters.durations.length > 0) {
        const matchDuration = appliedFilters.durations.some((d) => {
          if (d === '5N+') return tour.durationDays >= 5;
          if (d === '1N') return tour.durationDays === 1;
          return tour.duration === d;
        });
        if (!matchDuration) return false;
      }
      if (appliedFilters.regions.length > 0) {
        const matchRegion = appliedFilters.regions.some((r) => {
          if (r === 'tay_nguyen') return tour.category.name === 'Tây Nguyên';
          return tour.category.region === r;
        });
        if (!matchRegion) return false;
      }
      if (appliedFilters.styles.length > 0 && !appliedFilters.styles.includes(tour.style)) {
        return false;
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
        onSearchChange={setSearch}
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
            />
          )}
        </div>
      </section>
    </>
  );
}
