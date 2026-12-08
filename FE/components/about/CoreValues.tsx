import { CORE_VALUES } from '@/data/about-mock';
import { SectionHeading } from './SectionHeading';
import { ACCENT_BG, ACCENT_TEXT } from './accent-colors';
import { ICON_MAP } from './icon-map';

export function CoreValues() {
  return (
    <section className="bg-[#F7F9FC] py-14">
      <div className="mx-auto w-full max-w-[1440px] px-4 sm:px-8 lg:px-12">
        <SectionHeading eyebrow="Giá trị cốt lõi" title="VietTour – Hơn cả một chuyến đi" />

        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {CORE_VALUES.map((value) => {
            const Icon = ICON_MAP[value.icon];
            return (
              <div
                key={value.id}
                className="rounded-xl bg-white p-6 text-center shadow-sm transition hover:shadow-md"
              >
                <span
                  className={`mx-auto flex h-12 w-12 items-center justify-center rounded-full ${ACCENT_BG[value.color]} ${ACCENT_TEXT[value.color]}`}
                >
                  <Icon className="h-6 w-6" />
                </span>
                <h3 className="mt-4 text-base font-bold text-[#15355E]">{value.title}</h3>
                <p className="mt-1 text-sm text-[#555555]">{value.description}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
