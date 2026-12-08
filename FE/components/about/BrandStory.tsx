import Image from 'next/image';
import { BRAND_STORY_IMAGE } from '@/data/about-mock';
import { FlagIcon, HeartIcon } from './icons';

export function BrandStory() {
  return (
    <section className="mx-auto w-full max-w-[1440px] px-4 py-14 sm:px-8 lg:px-12">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1.1fr_1.4fr_0.9fr]">
        <div className="relative h-64 overflow-hidden rounded-xl lg:h-auto">
          <Image
            src={BRAND_STORY_IMAGE}
            alt="Đội ngũ VietTour tại văn phòng"
            fill
            sizes="(min-width: 1024px) 30vw, 100vw"
            className="object-cover"
          />
        </div>

        <div>
          <p className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-[#F97316]">
            <span className="h-px w-6 bg-[#F97316]" />
            Câu chuyện thương hiệu
          </p>
          <h2 className="mt-2 text-2xl font-bold text-[#15355E] sm:text-3xl">
            Hành trình bắt đầu từ đam mê khám phá Việt Nam
          </h2>
          <p className="mt-4 text-[15px] leading-relaxed text-[#555555]">
            VietTour được thành lập vào năm 2018 bởi đội ngũ những người trẻ đam mê du
            lịch, với mong muốn mang đến cho du khách những hành trình chất lượng, an
            toàn và đáng nhớ nhất.
          </p>
          <p className="mt-3 text-[15px] leading-relaxed text-[#555555]">
            Trải qua 8 năm phát triển, VietTour tự hào là người bạn đồng hành tin cậy
            của hơn 10.000+ khách hàng trong và ngoài nước, góp phần lan tỏa vẻ đẹp đất
            nước Việt Nam đến khắp mọi miền.
          </p>
        </div>

        <div className="flex flex-col gap-4">
          <div className="rounded-xl bg-[#EAF4FF] p-5">
            <FlagIcon className="h-6 w-6 text-[#F97316]" />
            <h3 className="mt-2 text-base font-bold text-[#15355E]">Tầm nhìn</h3>
            <p className="mt-1 text-sm text-[#555555]">
              Trở thành công ty du lịch hàng đầu Việt Nam, kết nối Việt Nam với thế
              giới.
            </p>
          </div>
          <div className="rounded-xl bg-[#EAF4FF] p-5">
            <HeartIcon className="h-6 w-6 text-[#D6372F]" />
            <h3 className="mt-2 text-base font-bold text-[#15355E]">Sứ mệnh</h3>
            <p className="mt-1 text-sm text-[#555555]">
              Mang đến những trải nghiệm du lịch tuyệt vời, góp phần lan tỏa giá trị
              văn hóa Việt.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
