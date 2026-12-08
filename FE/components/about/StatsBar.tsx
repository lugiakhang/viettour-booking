import { STATS } from '@/data/about-mock';
import { ACCENT_BG, ACCENT_TEXT } from './accent-colors';
import { ICON_MAP } from './icon-map';

export function StatsBar() {
  return (
    <section className="bg-[#F7F9FC] py-10">
      <div className="mx-auto grid mx-auto w-full max-w-[1440px] grid-cols-2 gap-6 px-4 sm:px-8 lg:px-12 lg:grid-cols-4 lg:px-8">
        {STATS.map((stat) => {
          const Icon = ICON_MAP[stat.icon];
          return (
            <div key={stat.id} className="flex items-center gap-3">
              <span
                className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-full ${ACCENT_BG[stat.color]} ${ACCENT_TEXT[stat.color]}`}
              >
                <Icon className="h-6 w-6" />
              </span>
              <div>
                <p className="text-xl font-bold text-[#15355E] sm:text-2xl">{stat.value}</p>
                <p className="text-sm text-[#555555]">{stat.label}</p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
