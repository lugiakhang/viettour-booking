import Link from 'next/link';

export function PromoBanner() {
  return (
    <section className="mx-auto w-full max-w-[1440px] px-4 pt-12 sm:px-8 lg:px-12">
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#15355E] via-[#1A73C7] to-[#38BDF8] px-6 py-7 text-white shadow-md sm:px-10">
        <div className="flex flex-col items-center justify-between gap-5 text-center md:flex-row md:text-left">
          <div>
            <p className="text-2xl font-extrabold uppercase tracking-wide sm:text-3xl">
              GIÁ RIÊNG CHO TRẺ EM
            </p>
            <p className="mt-1 text-base font-medium sm:text-xl">
              Trẻ em 2 – 11 tuổi chỉ tính{' '}
              <span className="font-extrabold text-[#F6A609]">70%</span> giá người lớn, em bé dưới 2 tuổi miễn phí
            </p>
          </div>

          <Link
            href="/tours"
            className="inline-flex items-center gap-2 rounded-full bg-[#F6A609] px-6 py-3 text-sm font-bold text-[#15355E] shadow transition hover:bg-[#f5b72f]"
          >
            <span>Xem tour</span>
            <span>→</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
