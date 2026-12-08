import Image from 'next/image';

export function ProfileBanner() {
  return (
    <section className="relative overflow-hidden bg-[#0E2A4A] py-8 sm:py-10">
      <Image
        src="https://images.unsplash.com/photo-1528127269322-539801943592?auto=format&fit=crop&w=1600&q=80"
        alt="Khám phá Việt Nam"
        fill
        priority
        sizes="100vw"
        className="object-cover object-center"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-[#0E2A4A]/70 via-[#15355E]/40 to-[#0E2A4A]/50" />
      <div className="relative z-10 mx-auto w-full max-w-[1440px] px-4 text-center text-white sm:px-8 lg:px-12">
        <h1 className="text-2xl font-bold drop-shadow sm:text-3xl">
          Khám phá Việt Nam
        </h1>
        <p className="mt-1 text-xs font-medium text-white/90 sm:text-sm">
          Hành trình của những trải nghiệm tuyệt vời
        </p>
      </div>
    </section>
  );
}
