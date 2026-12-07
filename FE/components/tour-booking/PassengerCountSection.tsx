interface PassengerCountSectionProps {
  adults: number;
  childrenCount: number;
  infants: number;
  onUpdateCount: (type: 'adult' | 'child' | 'infant', next: number) => void;
}

export function PassengerCountSection({
  adults,
  childrenCount,
  infants,
  onUpdateCount,
}: PassengerCountSectionProps) {
  const groups = [
    {
      type: 'adult' as const,
      icon: '👥',
      title: 'Người lớn',
      subtitle: '(>= 12 tuổi)',
      value: adults,
      min: 1,
    },
    {
      type: 'child' as const,
      icon: '🧒',
      title: 'Trẻ em',
      subtitle: '(2 – 11 tuổi)',
      value: childrenCount,
      min: 0,
    },
    {
      type: 'infant' as const,
      icon: '👶',
      title: 'Em bé',
      subtitle: '(< 2 tuổi)',
      value: infants,
      min: 0,
    },
  ];

  return (
    <section>
      <h2 className="flex items-center gap-2 text-base font-bold text-[#15355E]">
        <span>👥</span>
        <span>Số lượng khách</span>
      </h2>

      <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
        {groups.map((item) => (
          <div
            key={item.type}
            className="flex items-center justify-between rounded-xl border border-slate-200 bg-[#F8FAFC] px-3.5 py-3"
          >
            <div className="flex items-center gap-2">
              <span className="text-lg">{item.icon}</span>
              <div>
                <p className="text-xs font-bold text-[#15355E]">{item.title}</p>
                <p className="text-[11px] text-[#777777]">{item.subtitle}</p>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => onUpdateCount(item.type, Math.max(item.min, item.value - 1))}
                className="flex h-7 w-7 items-center justify-center rounded-full border border-slate-200 bg-white text-sm font-bold text-[#15355E] hover:bg-slate-50"
              >
                −
              </button>
              <span className="w-6 text-center text-sm font-bold text-[#15355E]">
                {item.value}
              </span>
              <button
                type="button"
                onClick={() => onUpdateCount(item.type, item.value + 1)}
                className="flex h-7 w-7 items-center justify-center rounded-full border border-slate-200 bg-white text-sm font-bold text-[#15355E] hover:bg-slate-50"
              >
                +
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
