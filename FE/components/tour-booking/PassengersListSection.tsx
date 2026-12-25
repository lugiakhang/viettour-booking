import { PASSENGER_LABEL } from '@/lib/booking-rules';

export interface PassengerRow {
  id: string;
  fullName: string;
  dob: string;
  type: 'adult' | 'child' | 'infant';
}

interface PassengersListSectionProps {
  passengers: PassengerRow[];
  note: string;
  onUpdatePassenger: (id: string, field: 'fullName' | 'dob', value: string) => void;
  onAddPassenger: () => void;
  onRemovePassenger: (id: string) => void;
  onNoteChange: (note: string) => void;
}

export function PassengersListSection({
  passengers,
  note,
  onUpdatePassenger,
  onAddPassenger,
  onRemovePassenger,
  onNoteChange,
}: PassengersListSectionProps) {
  const adultCount = passengers.filter((p) => p.type === 'adult').length;

  return (
    <>
      <section>
        <h2 className="flex items-center gap-2 text-base font-bold text-[#15355E]">
          <span>👥</span>
          <span>Thông tin hành khách</span>
        </h2>

        <div className="mt-3 space-y-3">
          {passengers.map((passenger, idx) => (
            <div
              key={passenger.id}
              className="grid grid-cols-1 items-center gap-3 rounded-xl border border-slate-200 bg-[#F8FAFC] p-3.5 sm:grid-cols-[32px_1fr_1fr_32px]"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#1A73C7] text-xs font-bold text-white">
                {idx + 1}
              </span>

              <div>
                <span className="mb-1 inline-block rounded-full bg-[#EAF4FF] px-2 py-0.5 text-[10px] font-bold text-[#1A73C7]">
                  {PASSENGER_LABEL[passenger.type]}
                </span>
                <label className="block text-[11px] font-semibold text-[#15355E]">
                  Họ và tên <span className="text-[#D6372F]">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={passenger.fullName}
                  onChange={(e) =>
                    onUpdatePassenger(passenger.id, 'fullName', e.target.value)
                  }
                  placeholder="Nhập họ tên hành khách"
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-[#333333] outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[#15355E]">
                  Ngày sinh <span className="text-[#D6372F]">*</span>
                </label>
                <input
                  type="date"
                  required
                  value={passenger.dob}
                  onChange={(e) =>
                    onUpdatePassenger(passenger.id, 'dob', e.target.value)
                  }
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-[#333333] outline-none"
                />
              </div>

              <button
                type="button"
                onClick={() => onRemovePassenger(passenger.id)}
                // Đơn phải còn ít nhất 1 người lớn.
                disabled={passengers.length <= 1 || (passenger.type === 'adult' && adultCount <= 1)}
                aria-label="Xóa hành khách"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-sm text-[#D6372F] transition hover:bg-[#FDEAEA] disabled:opacity-30"
              >
                🗑️
              </button>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={onAddPassenger}
          className="mt-3 w-full rounded-xl border border-dashed border-[#1A73C7] bg-[#F8FBFF] py-2.5 text-xs font-semibold text-[#1A73C7] transition hover:bg-[#EAF4FF]"
        >
          + Thêm hành khách
        </button>
      </section>

      <section>
        <h2 className="flex items-center gap-2 text-base font-bold text-[#15355E]">
          <span>💬</span>
          <span>Ghi chú yêu cầu thêm</span>
          <span className="text-xs font-normal text-[#777777]">
            (không bắt buộc)
          </span>
        </h2>
        <textarea
          rows={3}
          value={note}
          onChange={(e) => onNoteChange(e.target.value)}
          placeholder="Ví dụ: Yêu cầu phòng gần nhau, ăn chay..."
          className="mt-2.5 w-full rounded-xl border border-slate-200 bg-[#F8FAFC] p-3 text-xs text-[#333333] outline-none focus:border-[#1A73C7]"
        />
      </section>
    </>
  );
}
