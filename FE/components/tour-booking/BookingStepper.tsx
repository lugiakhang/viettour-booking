interface BookingStepperProps {
  currentStep: 1 | 2 | 3;
}

const STEPS = [
  { step: 1, label: 'Thông tin khách hàng' },
  { step: 2, label: 'Xác nhận đơn' },
  { step: 3, label: 'Thanh toán' },
] as const;

export function BookingStepper({ currentStep }: BookingStepperProps) {
  return (
    <div className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
        {STEPS.map((item, idx) => {
          const isActive = item.step === currentStep;
          const isDone = item.step < currentStep;
          return (
            <div key={item.step} className="flex flex-1 items-center">
              <div
                className={`flex items-center gap-2 pb-1 ${
                  isActive ? 'border-b-2 border-[#F97316]' : ''
                }`}
              >
                <span
                  className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${
                    isActive
                      ? 'bg-[#F97316] text-white'
                      : isDone
                        ? 'bg-[#2E9E52] text-white'
                        : 'bg-slate-200 text-[#555555]'
                  }`}
                >
                  {isDone ? '✓' : item.step}
                </span>
                <span
                  className={`text-xs sm:text-sm ${
                    isActive
                      ? 'font-bold text-[#15355E]'
                      : 'font-medium text-[#777777]'
                  }`}
                >
                  {item.label}
                </span>
              </div>
              {idx < STEPS.length - 1 && (
                <div className="mx-3 hidden h-px flex-1 bg-slate-200 sm:block" />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
