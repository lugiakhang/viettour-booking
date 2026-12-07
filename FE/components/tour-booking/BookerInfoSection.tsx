export interface BookerInfo {
  fullName: string;
  phone: string;
  email: string;
}

interface BookerInfoSectionProps {
  value: BookerInfo;
  onChange: (next: BookerInfo) => void;
}

export function BookerInfoSection({ value, onChange }: BookerInfoSectionProps) {
  return (
    <section>
      <h2 className="flex items-center gap-2 text-base font-bold text-[#15355E]">
        <span>👤</span>
        <span>Thông tin người đặt</span>
      </h2>

      <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div>
          <label className="block text-xs font-semibold text-[#15355E]">
            Họ và tên <span className="text-[#D6372F]">*</span>
          </label>
          <div className="mt-1.5 flex items-center gap-2 rounded-lg border border-slate-200 bg-[#F8FAFC] px-3 py-2">
            <span className="text-xs text-[#777777]">👤</span>
            <input
              type="text"
              required
              value={value.fullName}
              onChange={(e) => onChange({ ...value, fullName: e.target.value })}
              placeholder="Nguyễn Văn Minh"
              className="w-full bg-transparent text-xs text-[#333333] outline-none"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#15355E]">
            Số điện thoại <span className="text-[#D6372F]">*</span>
          </label>
          <div className="mt-1.5 flex items-center gap-2 rounded-lg border border-slate-200 bg-[#F8FAFC] px-3 py-2">
            <span className="text-xs text-[#777777]">📞</span>
            <input
              type="tel"
              required
              value={value.phone}
              onChange={(e) => onChange({ ...value, phone: e.target.value })}
              placeholder="0912 345 678"
              className="w-full bg-transparent text-xs text-[#333333] outline-none"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#15355E]">
            Email <span className="text-[#D6372F]">*</span>
          </label>
          <div className="mt-1.5 flex items-center gap-2 rounded-lg border border-slate-200 bg-[#F8FAFC] px-3 py-2">
            <span className="text-xs text-[#777777]">✉️</span>
            <input
              type="email"
              required
              value={value.email}
              onChange={(e) => onChange({ ...value, email: e.target.value })}
              placeholder="minh.nguyen@gmail.com"
              className="w-full bg-transparent text-xs text-[#333333] outline-none"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
