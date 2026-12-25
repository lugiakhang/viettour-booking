'use client';

import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';

const DESTINATIONS = ['Đà Lạt', 'Phú Quốc', 'Sapa', 'Nha Trang', 'Hạ Long', 'Hội An'];

export function SearchBar() {
  const router = useRouter();
  const [destination, setDestination] = useState('');
  const [departureDate, setDepartureDate] = useState('');
  const [guests, setGuests] = useState('2');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (destination) params.set('search', destination);
    if (departureDate) params.set('date', departureDate);
    if (guests) params.set('guests', guests);
    const query = params.toString();
    router.push(query ? `/tours?${query}` : '/tours');
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="mx-auto mt-6 grid w-full max-w-6xl grid-cols-1 gap-3 rounded-2xl bg-white p-3 shadow-xl sm:grid-cols-2 lg:grid-cols-[1.2fr_1.2fr_1fr_auto] lg:items-center lg:gap-2"
    >
      <div className="flex items-center gap-2.5 rounded-xl border border-slate-200 px-3 py-2.5">
        <svg
          className="h-5 w-5 shrink-0 text-[#555555]"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path d="M12 21s-6-5.686-6-10a6 6 0 1 1 12 0c0 4.314-6 10-6 10Z" />
          <circle cx="12" cy="11" r="2.5" />
        </svg>
        <select
          value={destination}
          onChange={(e) => setDestination(e.target.value)}
          aria-label="Điểm đến"
          className="w-full bg-transparent text-sm text-[#333333] outline-none"
        >
          <option value="">Điểm đến</option>
          {DESTINATIONS.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </div>

      <div className="flex items-center gap-2.5 rounded-xl border border-slate-200 px-3 py-2.5">
        <svg
          className="h-5 w-5 shrink-0 text-[#555555]"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <rect x="3" y="4" width="18" height="18" rx="2" />
          <path d="M16 2v4M8 2v4M3 10h18" />
        </svg>
        <label className="w-full">
          <span className="block text-[11px] font-semibold text-[#777777]">Khởi hành từ ngày</span>
          <input
            type="date"
            value={departureDate}
            onChange={(e) => setDepartureDate(e.target.value)}
            className="w-full bg-transparent text-sm text-[#333333] outline-none"
          />
        </label>
      </div>

      <div className="flex items-center gap-2.5 rounded-xl border border-slate-200 px-3 py-2.5">
        <svg
          className="h-5 w-5 shrink-0 text-[#555555]"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
        </svg>
        <select
          value={guests}
          onChange={(e) => setGuests(e.target.value)}
          aria-label="Số người"
          className="w-full bg-transparent text-sm text-[#333333] outline-none"
        >
          <option value="1">1 người</option>
          <option value="2">2 người</option>
          <option value="4">4 người</option>
          <option value="6">6+ người</option>
        </select>
      </div>

      <button
        type="submit"
        className="flex items-center justify-center gap-2 rounded-xl bg-[#F97316] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#ea660c]"
      >
        <svg
          className="h-4 w-4"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
        >
          <circle cx="11" cy="11" r="8" />
          <path d="m21 21-4.3-4.3" />
        </svg>
        <span>Tìm tour</span>
      </button>
    </form>
  );
}
