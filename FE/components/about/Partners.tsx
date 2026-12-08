import { PARTNERS } from '@/data/about-mock';
import { SectionHeading } from './SectionHeading';
import { ICON_MAP } from './icon-map';

export function Partners() {
  return (
    <section className="mx-auto w-full max-w-[1440px] px-4 py-14 sm:px-8 lg:px-12">
      <SectionHeading eyebrow="Đối tác & chứng nhận" title="Chúng tôi tự hào được đồng hành cùng" />

      <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
        {PARTNERS.map((partner) => {
          const Icon = ICON_MAP[partner.icon];
          return (
            <div
              key={partner.id}
              className="flex h-16 min-w-[170px] items-center justify-center gap-2 rounded-xl border border-slate-100 bg-white px-6 shadow-sm transition hover:shadow-md"
            >
              <Icon className={`h-5 w-5 ${partner.textColor}`} />
              <span className={`text-base font-bold ${partner.textColor}`}>{partner.name}</span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
