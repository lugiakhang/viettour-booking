'use client';

import Image from 'next/image';
import { useState } from 'react';
import { HERO_SLIDES } from '@/data/home-mock';
import { SearchBar } from './SearchBar';

export function HeroSection() {
  const [activeIndex, setActiveIndex] = useState(0);

  const handlePrev = () => {
    setActiveIndex((prev) => (prev === 0 ? HERO_SLIDES.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev === HERO_SLIDES.length - 1 ? 0 : prev + 1));
  };

  const currentSlide = HERO_SLIDES[activeIndex];

  return (
    <section className="relative flex min-h-[430px] items-center overflow-hidden bg-[#0E2A4A] py-12 sm:min-h-[480px]">
      <Image
        src={currentSlide.imageUrl}
        alt={currentSlide.alt}
        fill
        priority
        sizes="100vw"
        className="object-cover object-center transition-opacity duration-500"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-[#0E2A4A]/75 via-[#15355E]/45 to-[#0E2A4A]/30" />

      <button
        type="button"
        onClick={handlePrev}
        aria-label="Ảnh trước"
        className="absolute left-3 top-1/2 z-20 hidden h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/25 text-white backdrop-blur transition hover:bg-white/40 sm:flex"
      >
        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
          <path d="m15 18-6-6 6-6" />
        </svg>
      </button>

      <button
        type="button"
        onClick={handleNext}
        aria-label="Ảnh tiếp theo"
        className="absolute right-3 top-1/2 z-20 hidden h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/25 text-white backdrop-blur transition hover:bg-white/40 sm:flex"
      >
        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
          <path d="m9 18 6-6-6-6" />
        </svg>
      </button>

      <div className="relative z-10 mx-auto w-full max-w-[1440px] px-4 sm:px-8 lg:px-12">
        <div className="mx-auto max-w-6xl">
          <h1 className="text-3xl font-bold leading-tight text-white drop-shadow sm:text-5xl">
            Khám phá <span className="text-[#F6A609]">Việt Nam</span>
            <br />
            cùng chúng tôi
          </h1>
          <p className="mt-3 text-base font-medium text-white/95 drop-shadow sm:text-xl">
            Hành trình tuyệt vời – Kỷ niệm khó quên
          </p>

          <SearchBar />
        </div>
      </div>

      <div className="absolute bottom-4 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2">
        {HERO_SLIDES.map((slide, index) => (
          <button
            key={slide.id}
            type="button"
            aria-label={`Chọn slide ${index + 1}`}
            onClick={() => setActiveIndex(index)}
            className={`h-2 rounded-full transition-all ${
              index === activeIndex ? 'w-6 bg-[#F97316]' : 'w-2 bg-white/60 hover:bg-white'
            }`}
          />
        ))}
      </div>
    </section>
  );
}
