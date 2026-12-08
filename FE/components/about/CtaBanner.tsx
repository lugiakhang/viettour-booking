import Image from 'next/image';
import Link from 'next/link';

export function CtaBanner() {
  return (
    <section className="relative mx-auto w-full max-w-[1440px] overflow-hidden px-4 sm:px-8 lg:px-12">
      <div className="relative flex min-h-[180px] items-center overflow-hidden rounded-2xl">
        <Image
          src="https://images.unsplash.com/photo-1528127269322-539801943592?auto=format&fit=crop&w=1600&q=80"
          alt="Vịnh Hạ Long"
          fill
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0E2A4A]/85 via-[#15355E]/60 to-[#0E2A4A]/20" />

        <div className="relative z-10 flex w-full flex-col items-start justify-between gap-4 px-6 py-8 sm:flex-row sm:items-center sm:px-10">
          <div>
            <h3 className="text-xl font-bold text-white sm:text-2xl">
              Sẵn sàng cho chuyến đi tiếp theo?
            </h3>
            <p className="mt-1 text-sm text-white/90 sm:text-base">
              Khám phá Việt Nam cùng VietTour ngay hôm nay!
            </p>
          </div>
          <Link
            href="/tours"
            className="flex shrink-0 items-center gap-2 rounded-full bg-[#F97316] px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#ea660c]"
          >
            Xem tour ngay
            <span aria-hidden>→</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
