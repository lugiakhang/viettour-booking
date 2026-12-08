import Image from 'next/image';
import { ABOUT_HERO_IMAGE } from '@/data/about-mock';
import { SparkleIcon } from './icons';

export function AboutHero() {
  return (
    <section className="bg-white py-14">
      <div className="mx-auto grid mx-auto w-full max-w-[1440px] grid-cols-1 items-center gap-10 px-4 sm:px-8 lg:px-12 lg:grid-cols-2 lg:px-8">
        <div>
          <h1 className="flex items-center gap-2 text-4xl font-bold text-[#15355E] sm:text-5xl">
            <span>Về chúng tôi</span>
            <SparkleIcon className="h-8 w-8 text-[#F97316]" />
          </h1>
          <p className="mt-4 max-w-md text-base text-[#555555] sm:text-lg">
            Cùng VietTour khám phá Việt Nam và lan tỏa những hành trình tuyệt vời!
          </p>
        </div>

        <div className="relative h-64 overflow-hidden rounded-2xl shadow-md sm:h-80 lg:h-96">
          <Image
            src={ABOUT_HERO_IMAGE}
            alt="Du khách chèo thuyền khám phá vịnh Hạ Long"
            fill
            priority
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="object-cover"
          />
        </div>
      </div>
    </section>
  );
}
