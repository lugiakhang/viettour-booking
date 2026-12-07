interface TourMapSectionProps {
  departureFrom: string;
  destination: string;
  travelTimeLabel: string;
}

export function TourMapSection({
  departureFrom,
  destination,
  travelTimeLabel,
}: TourMapSectionProps) {
  return (
    <section
      id="map"
      className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
    >
      <h2 className="flex items-center gap-2 text-lg font-bold text-[#15355E]">
        <span>🗺️</span>
        <span>Bản đồ hành trình</span>
      </h2>

      <div className="mt-4 relative overflow-hidden rounded-xl border border-slate-200 bg-gradient-to-r from-[#EAF4FF] via-[#F2F9EE] to-[#EAF4FF] px-6 py-8">
        <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
          <div className="flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 shadow-sm">
            <span className="text-lg text-[#1A73C7]">📍</span>
            <span className="text-sm font-bold text-[#15355E]">
              {departureFrom}
            </span>
          </div>

          <div className="flex flex-1 items-center justify-center gap-2 px-2">
            <span className="hidden h-0.5 flex-1 border-t-2 border-dashed border-[#1A73C7] sm:block" />
            <span className="rounded-full bg-white px-4 py-1.5 text-xs font-semibold text-[#15355E] shadow-sm">
              🚌 {travelTimeLabel}
            </span>
            <span className="hidden h-0.5 flex-1 border-t-2 border-dashed border-[#1A73C7] sm:block" />
          </div>

          <div className="flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 shadow-sm">
            <span className="text-lg text-[#D6372F]">📍</span>
            <span className="text-sm font-bold text-[#15355E]">
              {destination}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
