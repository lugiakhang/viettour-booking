import Image from 'next/image';
import Link from 'next/link';

export function ContactHero() {
  return (
    <section className="relative overflow-hidden bg-[#0E2A4A] py-10 sm:py-14">
      <Image
        src="https://images.unsplash.com/photo-1528127269322-539801943592?auto=format&fit=crop&w=1600&q=80"
        alt="Liên hệ VietTour"
        fill
        priority
        sizes="100vw"
        className="object-cover object-center"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-white/90 via-white/70 to-[#0E2A4A]/25" />

      <div className="relative z-10 mx-auto w-full max-w-[1440px] px-4 sm:px-8 lg:px-12">
        <nav className="flex items-center gap-2 text-xs font-medium text-[#555555]">
          <Link href="/" className="flex items-center gap-1 hover:text-[#15355E]">
            <svg className="h-3.5 w-3.5 text-[#1A73C7]" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 3 2 12h3v8h6v-6h2v6h6v-8h3L12 3Z" />
            </svg>
            <span>Trang chủ</span>
          </Link>
          <span>/</span>
          <span className="font-semibold text-[#15355E]">Liên hệ</span>
        </nav>

        <h1 className="mt-4 text-3xl font-extrabold text-[#15355E] sm:text-4xl">
          Liên hệ với chúng tôi
        </h1>
        <p className="mt-2 max-w-xl text-sm font-medium text-[#333333] sm:text-base">
          Chúng tôi luôn sẵn sàng lắng nghe và hỗ trợ bạn!
        </p>
        <div className="mt-3 h-1 w-24 rounded-full bg-[#F6A609]" />
      </div>
    </section>
  );
}
