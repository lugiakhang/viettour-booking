import { TourImage } from '@/components/tour-detail/TourImage';
import type { TourScheduleOption } from '@/types/tour';

interface ScheduleSummaryCardProps {
  tourName: string;
  thumbnailUrl: string;
  schedules: TourScheduleOption[];
  selectedScheduleId: string;
  onScheduleChange: (id: string) => void;
}

export function ScheduleSummaryCard({
  tourName,
  thumbnailUrl,
  schedules,
  selectedScheduleId,
  onScheduleChange,
}: ScheduleSummaryCardProps) {
  const activeSchedule =
    schedules.find((s) => s.id === selectedScheduleId) ?? schedules[0];

  return (
    <section>
      <h2 className="flex items-center gap-2 text-base font-bold text-[#15355E]">
        <span>📅</span>
        <span>Thông tin lịch khởi hành</span>
      </h2>

      <div className="mt-3 grid grid-cols-1 items-center gap-4 rounded-xl border border-slate-200 bg-[#F8FAFC] p-3.5 sm:grid-cols-[140px_1fr_1fr]">
        <div className="relative h-20 overflow-hidden rounded-lg bg-slate-200">
          <TourImage
            src={thumbnailUrl}
            alt={tourName}
            fill
            sizes="140px"
            className="object-cover"
          />
        </div>

        <div className="sm:border-r sm:border-slate-200 sm:pr-4">
          <p className="text-xs text-[#555555]">📅 Ngày khởi hành</p>
          <select
            value={selectedScheduleId}
            onChange={(e) => onScheduleChange(e.target.value)}
            className="mt-1 w-full bg-transparent text-sm font-bold text-[#1A73C7] outline-none"
          >
            {schedules.map((sch) => (
              <option key={sch.id} value={sch.id}>
                {sch.label}
              </option>
            ))}
          </select>
        </div>

        <div className="sm:pl-2">
          <p className="text-xs text-[#555555]">👥 Số chỗ còn lại</p>
          <span className="mt-1 inline-block rounded-full bg-[#E8F7EC] px-3 py-1 text-xs font-bold text-[#2E9E52]">
            Còn {activeSchedule?.availableSeats ?? 0} chỗ
          </span>
        </div>
      </div>
    </section>
  );
}
